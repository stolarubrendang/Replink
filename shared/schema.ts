import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().$type<"rep" | "org">(),
  displayName: text("display_name").notNull(),
});

export const orgProfiles = pgTable("org_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  companyName: text("company_name").notNull(),
  logo: text("logo"),
  accentColor: text("accent_color").notNull().default("#28D1B4"),
});

export const repProfiles = pgTable("rep_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  photoUrl: text("photo_url"),
  videoUrl: text("video_url"),
  yearsExperience: integer("years_experience"),
  accomplishments: text("accomplishments").array(),
  industries: text("industries").array(),
  preferredLocations: jsonb("preferred_locations").$type<{city: string; state: string}[]>(),
  culturePreferences: jsonb("culture_preferences").$type<{
    managementStyle?: string[];
    teamSize?: string;
    trainingImportance?: string;
    scheduleFlexibility?: string;
  }>(),
  compensationPreferences: jsonb("compensation_preferences").$type<{
    minWeeklyEarnings?: number;
    preferredStructure?: string[];
  }>(),
  onboardingCompleted: integer("onboarding_completed").notNull().default(0),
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
  orgUserId: varchar("org_user_id").references(() => users.id),
  orgName: text("org_name").notNull(),
  orgLogo: text("org_logo").notNull(),
  logoUrl: text("logo_url"),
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
  cultureImages: text("culture_images").array(),
  verificationStatus: text("verification_status").notNull().default("none"),
  verificationFiles: text("verification_files").array(),
  showVerificationProof: integer("show_verification_proof").notNull().default(0),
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

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export const insertOrgProfileSchema = createInsertSchema(orgProfiles).omit({
  id: true,
});

export const insertRepProfileSchema = createInsertSchema(repProfiles).omit({
  id: true,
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

export type OrgProfile = typeof orgProfiles.$inferSelect;
export type InsertOrgProfile = z.infer<typeof insertOrgProfileSchema>;

export type RepProfile = typeof repProfiles.$inferSelect;
export type InsertRepProfile = z.infer<typeof insertRepProfileSchema>;

export type HeroSlide = typeof heroSlides.$inferSelect;
export type InsertHeroSlide = z.infer<typeof insertHeroSlideSchema>;

export type Opportunity = typeof opportunities.$inferSelect;
export type InsertOpportunity = z.infer<typeof insertOpportunitySchema>;

export type Recognition = typeof recognitions.$inferSelect;
export type InsertRecognition = z.infer<typeof insertRecognitionSchema>;

export type OrgHighlight = typeof orgHighlights.$inferSelect;
export type InsertOrgHighlight = z.infer<typeof insertOrgHighlightSchema>;
