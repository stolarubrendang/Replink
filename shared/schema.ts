import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const heroSlides = pgTable("hero_slides", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  subtitle: text("subtitle"),
  stat: text("stat").notNull(),
  statLabel: text("stat_label").notNull(),
  repName: text("rep_name").notNull(),
  orgName: text("org_name").notNull(),
  orgLogo: text("org_logo").notNull(),
  imageUrl: text("image_url").notNull(),
  accentColor: text("accent_color").notNull(),
  order: integer("order").notNull(),
});

export const opportunities = pgTable("opportunities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orgName: text("org_name").notNull(),
  orgLogo: text("org_logo").notNull(),
  role: text("role").notNull(),
  location: jsonb("location").$type<{city: string; state: string}>().notNull(),
  duration: text("duration").notNull(),
  avgEarnings: text("avg_earnings").notNull(),
  benefits: jsonb("benefits").$type<string[]>().notNull(),
  compPlan: text("comp_plan").notNull(),
  availableSpots: integer("available_spots").notNull(),
  totalSpots: integer("total_spots").notNull(),
  description: text("description").notNull(),
  accentColor: text("accent_color").notNull(),
});

export const recognitions = pgTable("recognitions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // "revenue", "installs", "rookie"
  stat: text("stat").notNull(),
  statLabel: text("stat_label").notNull(),
  repName: text("rep_name").notNull(),
  orgName: text("org_name").notNull(),
  orgLogo: text("org_logo").notNull(),
  imageUrl: text("image_url").notNull(),
  accentColor: text("accent_color").notNull(),
});

export const orgHighlights = pgTable("org_highlights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orgName: text("org_name").notNull(),
  orgLogo: text("org_logo").notNull(),
  stat: text("stat").notNull(),
  statLabel: text("stat_label").notNull(),
  teamType: text("team_type").notNull(),
  imageUrl: text("image_url").notNull(),
  accentColor: text("accent_color").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertHeroSlideSchema = createInsertSchema(heroSlides).omit({
  id: true,
});

export const insertOpportunitySchema = createInsertSchema(opportunities).omit({
  id: true,
});

export const insertRecognitionSchema = createInsertSchema(recognitions).omit({
  id: true,
});

export const insertOrgHighlightSchema = createInsertSchema(orgHighlights).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type HeroSlide = typeof heroSlides.$inferSelect;
export type InsertHeroSlide = z.infer<typeof insertHeroSlideSchema>;

export type Opportunity = typeof opportunities.$inferSelect;
export type InsertOpportunity = z.infer<typeof insertOpportunitySchema>;

export type Recognition = typeof recognitions.$inferSelect;
export type InsertRecognition = z.infer<typeof insertRecognitionSchema>;

export type OrgHighlight = typeof orgHighlights.$inferSelect;
export type InsertOrgHighlight = z.infer<typeof insertOrgHighlightSchema>;
