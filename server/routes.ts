import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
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

  const httpServer = createServer(app);

  return httpServer;
}
