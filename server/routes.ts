import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import bcrypt from "bcryptjs";
import { storage } from "./storage";
import { insertUserSchema, insertOrgProfileSchema, insertOpportunitySchema, type User } from "@shared/schema";
import { z } from "zod";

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
    
    res.json({ user: userWithoutPassword, orgProfile });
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
      res.json(opportunity);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create opportunity" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
