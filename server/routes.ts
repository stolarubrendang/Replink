import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import bcrypt from "bcryptjs";
import multer from "multer";
import { storage } from "./storage";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { insertUserSchema, insertOrgProfileSchema, insertOpportunitySchema, type User } from "@shared/schema";
import { z } from "zod";

const upload = multer({ storage: multer.memoryStorage() });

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

      // Hash password
      const passwordHash = await bcrypt.hash(data.password, 10);

      // Create user
      const user = await storage.createUser({
        username: data.username,
        passwordHash,
        role: data.role,
        displayName: data.displayName,
      });

      // Create org profile if role is org
      if (data.role === "org" && data.companyName) {
        await storage.createOrgProfile({
          userId: user.id,
          companyName: data.companyName,
          logo: data.logo || null,
          accentColor: data.accentColor || "#28D1B4",
        });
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
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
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
      const repProfile = await storage.updateRepProfile(user.id, req.body);
      res.json(repProfile);
    } catch (error) {
      res.status(500).json({ message: "Failed to update rep profile" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
