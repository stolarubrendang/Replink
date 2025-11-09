import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import bcrypt from "bcryptjs";
import multer from "multer";
import busboy from "busboy";
import { storage } from "./storage";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { sendApplicationNotification, sendStatusChangeNotification } from "./services/emailService";
import { insertUserSchema, insertOrgProfileSchema, insertOpportunitySchema, type User, type Opportunity } from "@shared/schema";
import { z } from "zod";
import { wsManager } from "./websocket";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB hard limit
  }
});

// Middleware to check if user is authenticated
function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  next();
}

// Middleware to check if user is an organization
function requireOrg(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  const user = req.user as User;
  if (user.role !== "org") {
    return res.status(403).json({ message: "Organization access required" });
  }
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/auth/register", async (req, res) => {
    try {
      const registerSchema = z.object({
        username: z.string().min(3),
        password: z.string().min(6),
        email: z.string().email(),
        displayName: z.string().min(1),
        role: z.enum(["rep", "org"]),
        companyName: z.string().optional(),
        logo: z.string().optional(),
        accentColor: z.string().optional(),
      });

      const data = registerSchema.parse(req.body);

      // Check if username exists
      const existingUser = await storage.getUserByUsername(data.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      // Check if email exists
      const existingEmail = await storage.getUserByEmail(data.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }

      // Hash password
      const passwordHash = await bcrypt.hash(data.password, 10);

      // Create user
      const user = await storage.createUser({
        username: data.username,
        passwordHash,
        email: data.email,
        role: data.role,
        displayName: data.displayName,
      });

      // Create org profile if role is org
      if (data.role === "org") {
        // Check if profile already exists (in case of retry)
        const existingProfile = await storage.getOrgProfile(user.id);
        if (!existingProfile) {
          await storage.createOrgProfile({
            userId: user.id,
            companyName: data.companyName || data.displayName, // Use displayName as fallback
            logo: data.logo || null,
            accentColor: data.accentColor || "#28D1B4",
          });
        }
      } else if (data.role === "rep") {
        // Check if profile already exists (in case of retry)
        const existingProfile = await storage.getRepProfile(user.id);
        if (!existingProfile) {
          // Create basic rep profile for new reps
          await storage.createRepProfile({
            userId: user.id,
            onboardingCompleted: 0,
            isPublic: 1,
            awardsCount: 0,
          });
        }
      }

      // Log in the user
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ message: "Failed to log in after registration" });
        }
        const { passwordHash: _, ...userWithoutPassword } = user;
        res.json({ user: userWithoutPassword });
      });
    } catch (error) {
      console.error("Registration error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      
      // Handle database unique constraint violations
      if (error instanceof Error && error.message.includes("users_email_unique")) {
        return res.status(400).json({ message: "Email already exists" });
      }
      if (error instanceof Error && error.message.includes("users_username_unique")) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      res.status(500).json({ message: "Registration failed" });
    }
  });

  app.post("/auth/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: User | false, info: any) => {
      if (err) {
        return res.status(500).json({ message: "Login failed" });
      }
      if (!user) {
        return res.status(401).json({ message: info?.message || "Invalid credentials" });
      }
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ message: "Login failed" });
        }
        const { passwordHash: _, ...userWithoutPassword } = user;
        res.json({ user: userWithoutPassword });
      });
    })(req, res, next);
  });

  app.post("/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/auth/session", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.json({ user: null });
    }
    const user = req.user as User;
    const { passwordHash: _, ...userWithoutPassword } = user;
    
    // Get org profile if user is an org
    let orgProfile = null;
    if (user.role === "org") {
      orgProfile = await storage.getOrgProfile(user.id);
    }
    
    // Get rep profile if user is a rep
    let repProfile = null;
    if (user.role === "rep") {
      repProfile = await storage.getRepProfile(user.id);
    }
    
    res.json({ user: userWithoutPassword, orgProfile, repProfile });
  });

  // Get current authenticated user
  app.get("/api/user", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const user = req.user as User;
    const { passwordHash: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  // Get user by ID
  app.get("/api/user/:userId", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const { passwordHash: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Hero slides endpoint
  app.get("/api/hero-slides", async (req, res) => {
    try {
      const slides = await storage.getHeroSlides();
      res.json(slides);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch hero slides" });
    }
  });

  // Opportunities endpoint
  app.get("/api/opportunities", async (req, res) => {
    try {
      const opportunities = await storage.getOpportunities();
      res.json(opportunities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch opportunities" });
    }
  });

  // Helper function to calculate match score between rep preferences and opportunity
  function calculateMatchScore(
    repPreferences: {
      preferredStates: string[] | null;
      preferredIndustries: string[] | null;
      compensationTypes: string[] | null;
      minWeeklyEarnings: number | null;
      travelWillingness: string | null;
    },
    opportunity: Opportunity
  ): number {
    let totalWeight = 0;
    let matchedWeight = 0;

    // State matching (weight: 30)
    if (repPreferences.preferredStates && repPreferences.preferredStates.length > 0) {
      totalWeight += 30;
      if (opportunity.location && repPreferences.preferredStates.includes(opportunity.location.state)) {
        matchedWeight += 30;
      }
    }

    // Industry matching (weight: 30)
    if (repPreferences.preferredIndustries && repPreferences.preferredIndustries.length > 0) {
      totalWeight += 30;
      if (opportunity.industry && repPreferences.preferredIndustries.includes(opportunity.industry)) {
        matchedWeight += 30;
      }
    }

    // Compensation type matching (weight: 20)
    if (repPreferences.compensationTypes && repPreferences.compensationTypes.length > 0) {
      totalWeight += 20;
      if (opportunity.compPlan && repPreferences.compensationTypes.includes(opportunity.compPlan)) {
        matchedWeight += 20;
      }
    }

    // Minimum weekly earnings (weight: 20)
    if (repPreferences.minWeeklyEarnings) {
      totalWeight += 20;
      // Parse avgEarnings from opportunity (e.g., "$1,200-$1,500/wk" -> 1200)
      const earningsMatch = opportunity.avgEarnings.match(/\$?([\d,]+)/);
      if (earningsMatch) {
        const opportunityEarnings = parseInt(earningsMatch[1].replace(/,/g, ""));
        if (opportunityEarnings >= repPreferences.minWeeklyEarnings) {
          matchedWeight += 20;
        }
      }
    }

    // If no preferences are set, it's a 100% match (show all opportunities)
    if (totalWeight === 0) {
      return 100;
    }

    return Math.round((matchedWeight / totalWeight) * 100);
  }

  // Matched opportunities endpoint for reps
  app.get("/api/opportunities/matches", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      
      // Only reps can get matched opportunities
      if (user.role !== "rep") {
        return res.status(403).json({ message: "Only reps can access matched opportunities" });
      }

      // Get rep profile with preferences
      const repProfile = await storage.getRepProfile(user.id);
      if (!repProfile) {
        return res.status(404).json({ message: "Rep profile not found" });
      }

      // Get all opportunities
      const allOpportunities = await storage.getOpportunities();

      // Calculate match score for each opportunity
      const opportunitiesWithScores = allOpportunities.map((opp) => ({
        ...opp,
        matchScore: calculateMatchScore({
          preferredStates: repProfile.preferredStates,
          preferredIndustries: repProfile.preferredIndustries,
          compensationTypes: repProfile.compensationTypes,
          minWeeklyEarnings: repProfile.minWeeklyEarnings,
          travelWillingness: repProfile.travelWillingness,
        }, opp)
      }));

      // Sort by match score (highest first)
      opportunitiesWithScores.sort((a, b) => b.matchScore - a.matchScore);

      res.json(opportunitiesWithScores);
    } catch (error) {
      console.error("Error getting matched opportunities:", error);
      res.status(500).json({ message: "Failed to fetch matched opportunities" });
    }
  });

  // Recognitions endpoint
  app.get("/api/recognitions", async (req, res) => {
    try {
      const recognitions = await storage.getRecognitions();
      res.json(recognitions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch recognitions" });
    }
  });

  // Org highlights endpoint
  app.get("/api/org-highlights", async (req, res) => {
    try {
      const orgHighlights = await storage.getOrgHighlights();
      res.json(orgHighlights);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch org highlights" });
    }
  });

  // Protected routes - Organizations only
  app.get("/api/opportunities/mine", requireOrg, async (req, res) => {
    try {
      const user = req.user as User;
      const opportunities = await storage.getOpportunitiesByOrg(user.id);
      res.json(opportunities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch your opportunities" });
    }
  });

  // File upload endpoint
  app.post("/api/upload", requireAuth, upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const folder = req.body.folder || "uploads";
      const objectStorage = new ObjectStorageService();
      const fileUrl = await objectStorage.uploadFile(req.file, folder);
      
      res.json({ url: fileUrl });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ message: "Failed to upload file" });
    }
  });

  // Video upload endpoint with streaming (no memory buffering)
  app.post("/api/upload/video", requireAuth, async (req, res) => {
    try {
      const bb = busboy({ 
        headers: req.headers,
        limits: {
          fileSize: 500 * 1024 * 1024, // 500MB limit
          files: 1
        }
      });

      let uploadHandle: { promise: Promise<string>; abort: () => void } | null = null;
      let hasFile = false;
      let responseSent = false;
      let fileTruncated = false;

      bb.on("file", (fieldname, file, info) => {
        const { filename, mimeType } = info;
        hasFile = true;

        // Validate file type
        const allowedMimeTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
        if (!allowedMimeTypes.includes(mimeType)) {
          file.resume(); // Drain the stream
          if (!responseSent) {
            responseSent = true;
            res.status(400).json({ message: "Invalid video format. Allowed: MP4, WebM, OGG, MOV" });
          }
          return;
        }

        // Stream directly to object storage - get handle with abort capability
        const objectStorage = new ObjectStorageService();
        uploadHandle = objectStorage.uploadStream(file, filename, mimeType, "videos");

        // Check if file exceeds size limit - abort upload if so
        file.on("limit", () => {
          fileTruncated = true;
          
          // Abort the GCS upload to prevent partial file storage
          if (uploadHandle) {
            uploadHandle.abort();
          }
          
          if (!responseSent) {
            responseSent = true;
            res.status(413).json({ message: "Video file too large. Maximum size: 500MB" });
          }
        });
      });

      bb.on("error", (error) => {
        console.error("Busboy error:", error);
        if (!responseSent) {
          responseSent = true;
          res.status(500).json({ message: "Upload failed" });
        }
      });

      bb.on("finish", async () => {
        // Skip if response already sent (error case)
        if (responseSent) {
          return;
        }

        try {
          if (!hasFile) {
            responseSent = true;
            return res.status(400).json({ message: "No video file uploaded" });
          }

          if (fileTruncated) {
            responseSent = true;
            return res.status(413).json({ message: "Video file too large. Maximum size: 500MB" });
          }

          if (!uploadHandle) {
            responseSent = true;
            return res.status(400).json({ message: "Upload failed to start" });
          }

          const fileUrl = await uploadHandle.promise;
          responseSent = true;
          res.json({ url: fileUrl });
        } catch (error) {
          console.error("Video upload error:", error);
          if (!responseSent) {
            responseSent = true;
            res.status(500).json({ message: "Failed to upload video" });
          }
        }
      });

      req.pipe(bb);
    } catch (error) {
      console.error("Video upload error:", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Failed to upload video" });
      }
    }
  });

  // File serving endpoint
  app.get("/objects/:objectPath(*)", async (req, res) => {
    const objectStorage = new ObjectStorageService();
    try {
      const objectFile = await objectStorage.getObjectEntityFile(req.path);
      objectStorage.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error downloading object:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.post("/api/opportunities", requireOrg, async (req, res) => {
    try {
      const user = req.user as User;
      const orgProfile = await storage.getOrgProfile(user.id);

      if (!orgProfile) {
        return res.status(400).json({ message: "Organization profile not found" });
      }

      const opportunityData = insertOpportunitySchema.parse({
        ...req.body,
        orgUserId: user.id,
        orgName: orgProfile.companyName,
        orgLogo: orgProfile.logo || orgProfile.companyName.substring(0, 1),
        accentColor: orgProfile.accentColor,
      });

      const opportunity = await storage.createOpportunity(opportunityData);
      
      // Send verification email if verification files were uploaded
      if (opportunityData.verificationFiles && opportunityData.verificationFiles.length > 0) {
        // Email will be sent here once integration is set up
        console.log("Verification files submitted for opportunity:", opportunity.id);
      }
      
      res.json(opportunity);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create opportunity" });
    }
  });

  // Rep profile routes
  app.get("/api/rep-profile/:userId", async (req, res) => {
    try {
      const repProfile = await storage.getRepProfile(req.params.userId);
      res.json(repProfile || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch rep profile" });
    }
  });

  app.get("/api/rep-profile", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const repProfile = await storage.getRepProfile(user.id);
      res.json(repProfile || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch rep profile" });
    }
  });

  app.post("/api/rep-profile", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      
      // Check if profile already exists
      const existingProfile = await storage.getRepProfile(user.id);
      if (existingProfile) {
        return res.status(400).json({ message: "Rep profile already exists. Use PUT to update." });
      }

      const profileData = { ...req.body, userId: user.id };
      const repProfile = await storage.createRepProfile(profileData);
      res.json(repProfile);
    } catch (error) {
      res.status(500).json({ message: "Failed to create rep profile" });
    }
  });

  app.put("/api/rep-profile", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      console.log("Updating rep profile for user:", user.id);
      console.log("Request body:", JSON.stringify(req.body, null, 2));
      const repProfile = await storage.updateRepProfile(user.id, req.body);
      res.json(repProfile);
    } catch (error) {
      console.error("Error updating rep profile:", error);
      res.status(500).json({ message: "Failed to update rep profile" });
    }
  });

  // Industry achievements routes
  app.get("/api/industry-achievements/:repProfileId", async (req, res) => {
    try {
      const achievements = await storage.getIndustryAchievementsByRepProfileId(req.params.repProfileId);
      res.json(achievements);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch industry achievements" });
    }
  });

  app.post("/api/industry-achievements", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const repProfile = await storage.getRepProfile(user.id);
      if (!repProfile) {
        return res.status(400).json({ message: "Rep profile not found" });
      }

      const achievement = await storage.createIndustryAchievement({
        ...req.body,
        repProfileId: repProfile.id
      });
      res.json(achievement);
    } catch (error) {
      res.status(500).json({ message: "Failed to create industry achievement" });
    }
  });

  app.patch("/api/industry-achievements/:id", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const repProfile = await storage.getRepProfile(user.id);
      if (!repProfile) {
        return res.status(403).json({ message: "Not authorized" });
      }

      // Get existing achievement and verify ownership
      const existing = await storage.getIndustryAchievementsByRepProfileId(repProfile.id);
      const achievement = existing.find(a => a.id === req.params.id);
      if (!achievement) {
        return res.status(404).json({ message: "Not found or unauthorized" });
      }

      const updated = await storage.updateIndustryAchievement(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Failed to update industry achievement" });
    }
  });

  app.delete("/api/industry-achievements/:id", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const repProfile = await storage.getRepProfile(user.id);
      if (!repProfile) {
        return res.status(403).json({ message: "Not authorized" });
      }

      // Get existing achievement and verify ownership
      const existing = await storage.getIndustryAchievementsByRepProfileId(repProfile.id);
      const achievement = existing.find(a => a.id === req.params.id);
      if (!achievement) {
        return res.status(404).json({ message: "Not found or unauthorized" });
      }

      await storage.deleteIndustryAchievement(req.params.id);
      res.json({ message: "Industry achievement deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete industry achievement" });
    }
  });

  // Rep awards routes
  app.get("/api/rep-awards/:repProfileId", async (req, res) => {
    try {
      const awards = await storage.getRepAwardsByRepProfileId(req.params.repProfileId);
      res.json(awards);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch rep awards" });
    }
  });

  app.post("/api/rep-awards", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const repProfile = await storage.getRepProfile(user.id);
      if (!repProfile) {
        return res.status(400).json({ message: "Rep profile not found" });
      }

      const award = await storage.createRepAward({
        ...req.body,
        repProfileId: repProfile.id
      });
      res.json(award);
    } catch (error) {
      res.status(500).json({ message: "Failed to create rep award" });
    }
  });

  app.patch("/api/rep-awards/:id", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const repProfile = await storage.getRepProfile(user.id);
      if (!repProfile) {
        return res.status(403).json({ message: "Not authorized" });
      }

      // Get existing award and verify ownership
      const existing = await storage.getRepAwardsByRepProfileId(repProfile.id);
      const award = existing.find(a => a.id === req.params.id);
      if (!award) {
        return res.status(404).json({ message: "Not found or unauthorized" });
      }

      const updated = await storage.updateRepAward(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Failed to update rep award" });
    }
  });

  app.delete("/api/rep-awards/:id", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const repProfile = await storage.getRepProfile(user.id);
      if (!repProfile) {
        return res.status(403).json({ message: "Not authorized" });
      }

      // Get existing award and verify ownership
      const existing = await storage.getRepAwardsByRepProfileId(repProfile.id);
      const award = existing.find(a => a.id === req.params.id);
      if (!award) {
        return res.status(404).json({ message: "Not found or unauthorized" });
      }

      await storage.deleteRepAward(req.params.id);
      res.json({ message: "Rep award deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete rep award" });
    }
  });

  // Field gallery routes
  app.get("/api/field-gallery/:repProfileId", async (req, res) => {
    try {
      const photos = await storage.getFieldGalleryByRepProfileId(req.params.repProfileId);
      res.json(photos);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch field gallery" });
    }
  });

  app.post("/api/field-gallery", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const repProfile = await storage.getRepProfile(user.id);
      if (!repProfile) {
        return res.status(400).json({ message: "Rep profile not found" });
      }

      const photo = await storage.createFieldGallery({
        ...req.body,
        repProfileId: repProfile.id
      });
      res.json(photo);
    } catch (error) {
      res.status(500).json({ message: "Failed to create field gallery photo" });
    }
  });

  app.delete("/api/field-gallery/:id", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const repProfile = await storage.getRepProfile(user.id);
      if (!repProfile) {
        return res.status(403).json({ message: "Not authorized" });
      }

      // Get existing gallery items and verify ownership
      const existing = await storage.getFieldGalleryByRepProfileId(repProfile.id);
      const photo = existing.find(p => p.id === req.params.id);
      if (!photo) {
        return res.status(404).json({ message: "Not found or unauthorized" });
      }

      await storage.deleteFieldGallery(req.params.id);
      res.json({ message: "Field gallery photo deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete field gallery photo" });
    }
  });

  // Org profile routes
  app.get("/api/org-profile/:userId", async (req, res) => {
    try {
      const orgProfile = await storage.getOrgProfile(req.params.userId);
      res.json(orgProfile || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch org profile" });
    }
  });

  app.post("/api/org-profile", requireOrg, async (req, res) => {
    try {
      const user = req.user as User;
      const validatedData = insertOrgProfileSchema.parse(req.body);
      const orgProfile = await storage.createOrgProfile(validatedData);
      res.json(orgProfile);
    } catch (error: any) {
      console.error("Failed to create org profile:", error);
      if (error.errors) {
        console.error("Validation errors:", JSON.stringify(error.errors, null, 2));
      }
      res.status(400).json({ message: error.message || "Failed to create org profile" });
    }
  });

  app.put("/api/org-profile", requireOrg, async (req, res) => {
    try {
      const user = req.user as User;
      const orgProfile = await storage.updateOrgProfile(user.id, req.body);
      res.json(orgProfile);
    } catch (error: any) {
      console.error("Failed to update org profile:", error);
      res.status(500).json({ message: error.message || "Failed to update org profile" });
    }
  });

  app.patch("/api/org-profile", requireOrg, async (req, res) => {
    try {
      const user = req.user as User;
      const orgProfile = await storage.updateOrgProfile(user.id, req.body);
      res.json(orgProfile);
    } catch (error: any) {
      console.error("Failed to update org profile:", error);
      res.status(500).json({ message: error.message || "Failed to update org profile" });
    }
  });

  // Partner companies routes
  app.get("/api/partner-companies/:userId", async (req, res) => {
    try {
      const orgProfile = await storage.getOrgProfile(req.params.userId);
      if (!orgProfile) {
        return res.status(404).json({ message: "Org profile not found" });
      }
      const partners = await storage.getPartnerCompaniesByOrgProfileId(orgProfile.id);
      res.json(partners);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch partner companies" });
    }
  });

  app.post("/api/partner-companies", requireOrg, async (req, res) => {
    try {
      const user = req.user as User;
      const orgProfile = await storage.getOrgProfile(user.id);
      if (!orgProfile) {
        return res.status(400).json({ message: "Organization profile not found" });
      }

      const partner = await storage.createPartnerCompany({
        ...req.body,
        orgProfileId: orgProfile.id
      });
      res.json(partner);
    } catch (error) {
      res.status(500).json({ message: "Failed to create partner company" });
    }
  });

  app.patch("/api/partner-companies/:id", requireOrg, async (req, res) => {
    try {
      const user = req.user as User;
      const orgProfile = await storage.getOrgProfile(user.id);
      if (!orgProfile) {
        return res.status(403).json({ message: "Not authorized" });
      }

      // Get existing partner companies and verify ownership
      const existing = await storage.getPartnerCompaniesByOrgProfileId(orgProfile.id);
      const partner = existing.find(p => p.id === req.params.id);
      if (!partner) {
        return res.status(404).json({ message: "Not found or unauthorized" });
      }

      const updated = await storage.updatePartnerCompany(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Failed to update partner company" });
    }
  });

  app.delete("/api/partner-companies/:id", requireOrg, async (req, res) => {
    try {
      const user = req.user as User;
      const orgProfile = await storage.getOrgProfile(user.id);
      if (!orgProfile) {
        return res.status(403).json({ message: "Not authorized" });
      }

      // Get existing partner companies and verify ownership
      const existing = await storage.getPartnerCompaniesByOrgProfileId(orgProfile.id);
      const partner = existing.find(p => p.id === req.params.id);
      if (!partner) {
        return res.status(404).json({ message: "Not found or unauthorized" });
      }

      await storage.deletePartnerCompany(req.params.id);
      res.json({ message: "Partner company deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete partner company" });
    }
  });

  // Org records routes
  app.get("/api/org-records/:userId", async (req, res) => {
    try {
      const orgProfile = await storage.getOrgProfile(req.params.userId);
      if (!orgProfile) {
        return res.status(404).json({ message: "Org profile not found" });
      }
      const records = await storage.getOrgRecordsByOrgProfileId(orgProfile.id);
      res.json(records);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch org records" });
    }
  });

  app.post("/api/org-records", requireOrg, async (req, res) => {
    try {
      const user = req.user as User;
      const orgProfile = await storage.getOrgProfile(user.id);
      if (!orgProfile) {
        return res.status(400).json({ message: "Organization profile not found" });
      }

      const record = await storage.createOrgRecord({
        ...req.body,
        orgProfileId: orgProfile.id
      });
      res.json(record);
    } catch (error) {
      res.status(500).json({ message: "Failed to create org record" });
    }
  });

  app.patch("/api/org-records/:id", requireOrg, async (req, res) => {
    try {
      const user = req.user as User;
      const orgProfile = await storage.getOrgProfile(user.id);
      if (!orgProfile) {
        return res.status(403).json({ message: "Not authorized" });
      }

      // Get existing org records and verify ownership
      const existing = await storage.getOrgRecordsByOrgProfileId(orgProfile.id);
      const record = existing.find(r => r.id === req.params.id);
      if (!record) {
        return res.status(404).json({ message: "Not found or unauthorized" });
      }

      const updated = await storage.updateOrgRecord(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Failed to update org record" });
    }
  });

  app.delete("/api/org-records/:id", requireOrg, async (req, res) => {
    try {
      const user = req.user as User;
      const orgProfile = await storage.getOrgProfile(user.id);
      if (!orgProfile) {
        return res.status(403).json({ message: "Not authorized" });
      }

      // Get existing org records and verify ownership
      const existing = await storage.getOrgRecordsByOrgProfileId(orgProfile.id);
      const record = existing.find(r => r.id === req.params.id);
      if (!record) {
        return res.status(404).json({ message: "Not found or unauthorized" });
      }

      await storage.deleteOrgRecord(req.params.id);
      res.json({ message: "Org record deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete org record" });
    }
  });

  // Application routes
  app.post("/api/applications", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      if (user.role !== "rep") {
        return res.status(403).json({ message: "Only reps can submit applications" });
      }

      const { opportunityId, coverMessage, includeVideo, availableStartDate } = req.body;

      // Get opportunity to verify it exists and get org info
      const opportunity = await storage.getOpportunityById(opportunityId);
      if (!opportunity) {
        return res.status(404).json({ message: "Opportunity not found" });
      }

      console.log("Full opportunity object:", JSON.stringify(opportunity, null, 2));

      // Verify opportunity has orgUserId
      if (!opportunity.orgUserId) {
        console.error("Opportunity missing orgUserId:", opportunity.id);
        return res.status(500).json({ message: "Opportunity data is incomplete" });
      }

      // Check application limit (max 3 per opportunity)
      const existingApplications = await storage.getApplicationsByRepAndOpportunity(user.id, opportunityId);
      if (existingApplications.length >= 3) {
        return res.status(400).json({ message: "Maximum 3 applications per opportunity reached" });
      }

      // Create application
      const appData = {
        repId: user.id,
        opportunityId,
        orgId: opportunity.orgUserId,
        status: "pending",
        coverMessage: coverMessage || null,
        includeVideo: includeVideo ? 1 : 0,
        availableStartDate: availableStartDate || null,
      };
      console.log("Creating application with data:", JSON.stringify(appData, null, 2));
      const application = await storage.createApplication(appData);
      console.log("Application created:", { id: application.id, repId: application.repId, orgId: application.orgId });

      // Create notification for org
      console.log("Creating notification for org userId:", opportunity.orgUserId);
      const notification = await storage.createNotification({
        userId: opportunity.orgUserId,
        type: "application_received",
        title: "New Application Received",
        message: `${user.displayName} applied to ${opportunity.role} position`,
        read: 0,
        relatedId: application.id,
      });
      console.log("Notification created successfully:", { id: notification.id, userId: notification.userId, type: notification.type });

      // Create or get conversation for this application
      try {
        let conversation = await storage.getConversationByParticipants(user.id, opportunity.orgUserId, opportunityId);
        if (!conversation) {
          conversation = await storage.createConversation({
            repId: user.id,
            orgId: opportunity.orgUserId,
            opportunityId,
          });
          console.log("Conversation created for application:", { conversationId: conversation.id });
        } else {
          console.log("Conversation already exists:", { conversationId: conversation.id });
        }
      } catch (conversationError) {
        console.error("Failed to create conversation:", conversationError);
        // Don't fail the request if conversation creation fails
      }

      // Send email notification to org
      try {
        const orgUser = await storage.getUser(opportunity.orgUserId);
        
        if (orgUser) {
          await sendApplicationNotification({
            orgEmail: orgUser.email,
            orgName: orgUser.displayName,
            repName: user.displayName,
            opportunityTitle: opportunity.role,
            coverMessage: coverMessage || "",
            matchScore: 85, // TODO: Calculate actual match score
          });
          console.log(`Sent application email to ${orgUser.email}`);
        }
      } catch (emailError) {
        console.error("Failed to send application email:", emailError);
        // Don't fail the request if email fails
      }
      
      res.json(application);
    } catch (error) {
      console.error("Application creation error:", error);
      res.status(500).json({ message: "Failed to create application" });
    }
  });

  app.get("/api/applications", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      console.log("Fetching applications for user:", { id: user.id, role: user.role, username: user.username });
      
      if (user.role === "rep") {
        // Get applications submitted by this rep
        const applications = await storage.getApplicationsByRep(user.id);
        console.log("Found", applications.length, "applications for rep");
        res.json(applications);
      } else {
        // Get applications received by this org
        console.log("Querying applications with orgId =", user.id);
        const applications = await storage.getApplicationsByOrg(user.id);
        console.log("Found", applications.length, "applications for org");
        if (applications.length > 0) {
          console.log("Sample application:", applications[0]);
        }
        res.json(applications);
      }
    } catch (error) {
      console.error("Failed to get applications:", error);
      res.status(500).json({ message: "Failed to get applications" });
    }
  });

  app.get("/api/applications/count/:opportunityId", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      if (user.role !== "rep") {
        return res.json({ count: 0 });
      }

      const applications = await storage.getApplicationsByRepAndOpportunity(user.id, req.params.opportunityId);
      res.json({ count: applications.length });
    } catch (error) {
      res.status(500).json({ message: "Failed to get application count" });
    }
  });

  app.patch("/api/applications/:id/status", requireOrg, async (req, res) => {
    try {
      const user = req.user as User;
      const { status } = req.body;

      if (!["pending", "under_review", "interview_requested", "accepted", "declined"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      // Get application and verify ownership
      const application = await storage.getApplicationById(req.params.id);
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }

      if (application.orgId !== user.id) {
        return res.status(403).json({ message: "Not authorized" });
      }

      // Update status
      const updated = await storage.updateApplicationStatus(req.params.id, status);

      // Create notification for rep
      await storage.createNotification({
        userId: application.repId,
        type: "status_update",
        title: "Application Status Updated",
        message: `Your application status changed to: ${status.replace("_", " ")}`,
        read: 0,
        relatedId: application.id,
      });

      // Send email notification to rep for accepted/declined statuses
      if (status === "accepted" || status === "declined") {
        try {
          const repUser = await storage.getUser(application.repId);
          const orgUser = await storage.getUser(user.id);
          const opportunity = await storage.getOpportunityById(application.opportunityId);
          
          if (repUser && orgUser && opportunity) {
            await sendStatusChangeNotification({
              repEmail: repUser.email,
              repName: repUser.displayName,
              opportunityTitle: opportunity.role,
              orgName: orgUser.displayName,
              status: status as 'accepted' | 'declined',
            });
            console.log(`Sent ${status} email to ${repUser.email}`);
          }
        } catch (emailError) {
          console.error("Failed to send status change email:", emailError);
          // Don't fail the request if email fails
        }
      }

      res.json(updated);
    } catch (error) {
      console.error("Failed to update application status:", error);
      res.status(500).json({ message: "Failed to update application status" });
    }
  });

  // Notification routes
  app.get("/api/notifications", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      console.log("Fetching notifications for userId:", user.id, "username:", user.username);
      const notifications = await storage.getNotificationsByUser(user.id);
      console.log("Found", notifications.length, "notifications");
      if (notifications.length > 0) {
        console.log("Sample notification:", notifications[0]);
      }
      res.json(notifications);
    } catch (error) {
      console.error("Failed to get notifications:", error);
      res.status(500).json({ message: "Failed to get notifications" });
    }
  });

  app.get("/api/notifications/unread-count", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const count = await storage.getUnreadNotificationCount(user.id);
      res.json({ count });
    } catch (error) {
      res.status(500).json({ message: "Failed to get unread count" });
    }
  });

  app.patch("/api/notifications/:id/read", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      
      // Get notification and verify ownership
      const notification = await storage.getNotificationById(req.params.id);
      if (!notification) {
        return res.status(404).json({ message: "Notification not found" });
      }

      if (notification.userId !== user.id) {
        return res.status(403).json({ message: "Not authorized" });
      }

      const updated = await storage.markNotificationAsRead(req.params.id);
      res.json(updated);
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  app.patch("/api/notifications/mark-all-read", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      await storage.markAllNotificationsAsRead(user.id);
      res.json({ message: "All notifications marked as read" });
    } catch (error) {
      console.error("Failed to mark all as read:", error);
      res.status(500).json({ message: "Failed to mark all as read" });
    }
  });

  // Messaging routes
  app.post("/api/conversations", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const { repId, orgId, opportunityId } = req.body;

      // Validate that user is participant
      if (user.id !== repId && user.id !== orgId) {
        return res.status(403).json({ message: "Not authorized" });
      }

      // Check if conversation already exists
      const existing = await storage.getConversationByParticipants(repId, orgId, opportunityId);
      if (existing) {
        return res.json(existing);
      }

      // Create new conversation
      const conversation = await storage.createConversation({
        repId,
        orgId,
        opportunityId,
      });

      // Create participant records for both participants
      await storage.createParticipant({
        conversationId: conversation.id,
        userId: repId,
      });

      await storage.createParticipant({
        conversationId: conversation.id,
        userId: orgId,
      });

      res.json(conversation);
    } catch (error) {
      console.error("Failed to create conversation:", error);
      res.status(500).json({ message: "Failed to create conversation" });
    }
  });

  app.get("/api/conversations", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const conversations = await storage.getConversationsByUser(user.id);
      
      // Enrich conversations with participant data and last message
      const enriched = await Promise.all(conversations.map(async (conv: any) => {
        // Get last message for this conversation (optimized to fetch only last message)
        const lastMessage = await storage.getLastMessageByConversation(conv.id);
        
        // Get unread count for current user
        const unreadCount = await storage.getUnreadMessageCount(conv.id, user.id);
        
        // Extract avatar URL from profile (photoUrl for reps, logoUrl for orgs)
        const avatarUrl = conv.otherProfile?.photoUrl || conv.otherProfile?.logoUrl || null;
        
        return {
          id: conv.id,
          repId: conv.repId,
          orgId: conv.orgId,
          opportunityId: conv.opportunityId,
          otherUser: conv.otherUser,
          avatarUrl,
          lastMessageContent: lastMessage?.content || "",
          lastMessageAt: conv.lastMessageAt,
          unreadCount
        };
      }));
      
      res.json(enriched);
    } catch (error) {
      console.error("Failed to get conversations:", error);
      res.status(500).json({ message: "Failed to get conversations" });
    }
  });

  app.get("/api/conversations/:id/messages", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      
      // Verify user is participant
      const conversation = await storage.getConversationById(req.params.id);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      if (conversation.repId !== user.id && conversation.orgId !== user.id) {
        return res.status(403).json({ message: "Not authorized" });
      }

      const messages = await storage.getMessagesByConversation(req.params.id);
      
      // Fetch attachments and reactions for all messages in one batch
      const messagesWithData = await Promise.all(
        messages.map(async (message) => {
          const [attachments, reactions] = await Promise.all([
            storage.getAttachmentsByMessage(message.id),
            storage.getReactionsByMessage(message.id)
          ]);
          return { ...message, attachments, reactions };
        })
      );
      
      res.json(messagesWithData);
    } catch (error) {
      console.error("Failed to get messages:", error);
      res.status(500).json({ message: "Failed to get messages" });
    }
  });

  app.post("/api/conversations/:id/messages", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const { content } = req.body;

      if (!content || !content.trim()) {
        return res.status(400).json({ message: "Message content is required" });
      }

      // Verify user is participant
      const conversation = await storage.getConversationById(req.params.id);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      if (conversation.repId !== user.id && conversation.orgId !== user.id) {
        return res.status(403).json({ message: "Not authorized" });
      }

      // Create message
      const message = await storage.createMessage({
        conversationId: req.params.id,
        senderId: user.id,
        content: content.trim(),
        read: 0,
      });

      // Update conversation's lastMessageAt
      await storage.updateConversationLastMessage(req.params.id);

      // Create notification for the other participant (1:1 only for now)
      const recipientId = user.id === conversation.repId ? conversation.orgId : conversation.repId;
      if (recipientId) {
        await storage.createNotification({
          userId: recipientId,
          type: "new_message",
          title: "New Message",
          message: `${user.displayName} sent you a message`,
          relatedId: conversation.id,
          read: 0,
        });
      }

      // Broadcast message via WebSocket (don't await to avoid blocking response)
      wsManager.broadcastNewMessage(req.params.id, message).catch(err => {
        console.error("Failed to broadcast message:", err);
      });

      res.json(message);
    } catch (error) {
      console.error("Failed to send message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // Get attachments for a message
  app.get("/api/messages/:messageId/attachments", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      
      // Get the message to find its conversation
      const message = await storage.getMessageById(req.params.messageId);
      if (!message) {
        return res.status(404).json({ message: "Message not found" });
      }
      
      // Verify user is participant in the conversation
      const conversation = await storage.getConversationById(message.conversationId);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }
      
      if (conversation.repId !== user.id && conversation.orgId !== user.id) {
        return res.status(403).json({ message: "Not authorized" });
      }
      
      const attachments = await storage.getAttachmentsByMessage(req.params.messageId);
      res.json(attachments);
    } catch (error) {
      console.error("Failed to get attachments:", error);
      res.status(500).json({ message: "Failed to get attachments" });
    }
  });

  // Add a reaction to a message
  app.post("/api/messages/:messageId/reactions", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const { emoji } = req.body;

      if (!emoji) {
        return res.status(400).json({ message: "Emoji is required" });
      }

      // Get the message to find its conversation
      const message = await storage.getMessageById(req.params.messageId);
      if (!message) {
        return res.status(404).json({ message: "Message not found" });
      }

      // Verify user is participant in the conversation
      const conversation = await storage.getConversationById(message.conversationId);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      if (conversation.repId !== user.id && conversation.orgId !== user.id) {
        return res.status(403).json({ message: "Not authorized" });
      }

      // Add the reaction (will fail if duplicate due to unique constraint)
      const reaction = await storage.addReaction({
        messageId: req.params.messageId,
        userId: user.id,
        emoji,
      });

      // Broadcast reaction to conversation participants
      wsManager.broadcastReaction(message.conversationId, req.params.messageId, reaction, "add").catch(err => {
        console.error("Failed to broadcast reaction:", err);
      });

      res.json(reaction);
    } catch (error: any) {
      // Handle duplicate reaction error
      if (error.message?.includes("unique") || error.code === "23505") {
        return res.status(400).json({ message: "You already reacted with this emoji" });
      }
      console.error("Failed to add reaction:", error);
      res.status(500).json({ message: "Failed to add reaction" });
    }
  });

  // Remove a reaction from a message
  app.delete("/api/messages/:messageId/reactions", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const { emoji } = req.body;

      if (!emoji) {
        return res.status(400).json({ message: "Emoji is required" });
      }

      // Get the message to find its conversation
      const message = await storage.getMessageById(req.params.messageId);
      if (!message) {
        return res.status(404).json({ message: "Message not found" });
      }

      // Verify user is participant in the conversation
      const conversation = await storage.getConversationById(message.conversationId);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      if (conversation.repId !== user.id && conversation.orgId !== user.id) {
        return res.status(403).json({ message: "Not authorized" });
      }

      await storage.removeReaction(req.params.messageId, user.id, emoji);
      
      // Broadcast reaction removal to conversation participants
      wsManager.broadcastReaction(message.conversationId, req.params.messageId, { userId: user.id, emoji }, "remove").catch(err => {
        console.error("Failed to broadcast reaction removal:", err);
      });

      res.json({ message: "Reaction removed" });
    } catch (error) {
      console.error("Failed to remove reaction:", error);
      res.status(500).json({ message: "Failed to remove reaction" });
    }
  });

  // Get reactions for a message
  app.get("/api/messages/:messageId/reactions", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;

      // Get the message to find its conversation
      const message = await storage.getMessageById(req.params.messageId);
      if (!message) {
        return res.status(404).json({ message: "Message not found" });
      }

      // Verify user is participant in the conversation
      const conversation = await storage.getConversationById(message.conversationId);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      if (conversation.repId !== user.id && conversation.orgId !== user.id) {
        return res.status(403).json({ message: "Not authorized" });
      }

      const reactions = await storage.getReactionsByMessage(req.params.messageId);
      res.json(reactions);
    } catch (error) {
      console.error("Failed to get reactions:", error);
      res.status(500).json({ message: "Failed to get reactions" });
    }
  });

  // Upload attachment and create message
  app.post("/api/conversations/:id/messages/upload", requireAuth, upload.single("file"), async (req, res) => {
    try {
      const user = req.user as User;
      const { caption } = req.body;

      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Verify user is participant
      const conversation = await storage.getConversationById(req.params.id);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      if (conversation.repId !== user.id && conversation.orgId !== user.id) {
        return res.status(403).json({ message: "Not authorized" });
      }

      // File size limit: 10MB for images, 50MB for documents
      const isImage = req.file.mimetype.startsWith("image/");
      const maxSize = isImage ? 10 * 1024 * 1024 : 50 * 1024 * 1024;
      
      if (req.file.size > maxSize) {
        return res.status(400).json({ 
          message: `File too large. Maximum size: ${isImage ? '10MB' : '50MB'}` 
        });
      }

      // Validate MIME type
      const allowedTypes = [
        "image/jpeg", "image/png", "image/gif", "image/webp",
        "application/pdf", 
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      ];

      if (!allowedTypes.includes(req.file.mimetype)) {
        return res.status(400).json({ 
          message: "Unsupported file type. Allowed: images, PDFs, Word, Excel" 
        });
      }

      // Upload file to object storage
      const objectStorage = new ObjectStorageService();
      const fileUrl = await objectStorage.uploadFile(req.file, "message-attachments");

      // Determine attachment kind
      let kind = "doc";
      if (req.file.mimetype.startsWith("image/")) kind = "image";
      else if (req.file.mimetype === "application/pdf") kind = "pdf";

      // Create message with attachment type
      const message = await storage.createMessage({
        conversationId: req.params.id,
        senderId: user.id,
        content: caption || null,
        type: isImage ? "image" : "attachment",
        read: 0,
      });

      // Create attachment record
      const attachment = await storage.createAttachment({
        messageId: message.id,
        filename: req.file.originalname,
        url: fileUrl,
        mime: req.file.mimetype,
        sizeBytes: req.file.size,
        kind,
      });

      // Update conversation's lastMessageAt
      await storage.updateConversationLastMessage(req.params.id);

      // Create notification for the other participant
      const recipientId = user.id === conversation.repId ? conversation.orgId : conversation.repId;
      if (recipientId) {
        await storage.createNotification({
          userId: recipientId,
          type: "new_message",
          title: "New Message",
          message: `${user.displayName} sent you a ${isImage ? 'photo' : 'document'}`,
          relatedId: conversation.id,
          read: 0,
        });
      }

      res.json({ message, attachment });
    } catch (error) {
      console.error("Failed to upload attachment:", error);
      res.status(500).json({ message: "Failed to upload attachment" });
    }
  });

  // Mark conversation as read
  app.post("/api/conversations/:id/read", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      const { messageId } = req.body;

      // Verify user is participant
      const conversation = await storage.getConversationById(req.params.id);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      if (conversation.repId !== user.id && conversation.orgId !== user.id) {
        return res.status(403).json({ message: "Not authorized" });
      }

      // If no messageId provided, use the latest message
      let lastMessageId = messageId;
      if (!lastMessageId) {
        const lastMessage = await storage.getLastMessageByConversation(req.params.id);
        lastMessageId = lastMessage?.id;
      }

      if (!lastMessageId) {
        return res.json({ message: "No messages to mark as read" });
      }

      // Ensure participant record exists (handles legacy conversations)
      let participant = await storage.getParticipantByConversationAndUser(req.params.id, user.id);
      if (!participant) {
        participant = await storage.createParticipant({
          conversationId: req.params.id,
          userId: user.id,
        });
      }

      // Update participant's last read message
      await storage.updateLastReadMessage(req.params.id, user.id, lastMessageId);

      res.json({ message: "Conversation marked as read" });
    } catch (error) {
      console.error("Failed to mark conversation as read:", error);
      res.status(500).json({ message: "Failed to mark conversation as read" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
