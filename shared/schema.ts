import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().$type<"rep" | "org">(),
  displayName: text("display_name").notNull(),
  email: text("email").notNull().unique(),
});

export const orgProfiles = pgTable("org_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  companyName: text("company_name").notNull(),
  logo: text("logo"),
  logoUrl: text("logo_url"),
  accentColor: text("accent_color").notNull().default("#28D1B4"),
  missionStatement: text("mission_statement"),
  totalCommissionsPaid: integer("total_commissions_paid"),
  sixFigureEarnersCount: integer("six_figure_earners_count"),
  fastestTo100K: text("fastest_to_100k"),
  fastestTo100KDays: integer("fastest_to_100k_days"),
  fastestTo100KProofUrl: text("fastest_to_100k_proof_url"),
  teamCultureImages: text("team_culture_images").array(),
});

export const partnerCompanies = pgTable("partner_companies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orgProfileId: varchar("org_profile_id").notNull().references(() => orgProfiles.id),
  companyName: text("company_name").notNull(),
  logoUrl: text("logo_url"),
  totalPaid: integer("total_paid"),
  repCount: integer("rep_count"),
  proofUrl: text("proof_url"),
  verified: integer("verified").notNull().default(0),
});

export const orgRecords = pgTable("org_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orgProfileId: varchar("org_profile_id").notNull().references(() => orgProfiles.id),
  recordType: text("record_type").notNull(),
  recordValue: text("record_value").notNull(),
  holderName: text("holder_name"),
  proofUrl: text("proof_url"),
  verified: integer("verified").notNull().default(0),
});

export const repProfiles = pgTable("rep_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  photoUrl: text("photo_url"),
  videoUrl: text("video_url"),
  introVideoUrl: text("intro_video_url"),
  yearsExperience: integer("years_experience"),
  totalEarnings: integer("total_earnings"),
  doorsKnocked: integer("doors_knocked"),
  closeRate: text("close_rate"),
  awardsCount: integer("awards_count").notNull().default(0),
  isPublic: integer("is_public").notNull().default(1),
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
  // Job Matching Preferences (all nullable/optional - null means "All")
  preferredStates: text("preferred_states").array(),
  preferredIndustries: text("preferred_industries").array(),
  minWeeklyEarnings: integer("min_weekly_earnings"),
  compensationTypes: text("compensation_types").array(),
  travelWillingness: text("travel_willingness"),
});

export const industryAchievements = pgTable("industry_achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  repProfileId: varchar("rep_profile_id").notNull().references(() => repProfiles.id),
  industry: text("industry").notNull(),
  earnings: integer("earnings").notNull(),
  year: integer("year").notNull(),
  achievement: text("achievement"),
  proofUrl: text("proof_url"),
  verified: integer("verified").notNull().default(0),
});

export const repAwards = pgTable("rep_awards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  repProfileId: varchar("rep_profile_id").notNull().references(() => repProfiles.id),
  awardType: text("award_type").notNull(),
  year: integer("year").notNull(),
  proofUrl: text("proof_url"),
  verified: integer("verified").notNull().default(0),
});

export const fieldGallery = pgTable("field_gallery", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  repProfileId: varchar("rep_profile_id").notNull().references(() => repProfiles.id),
  photoUrl: text("photo_url").notNull(),
  caption: text("caption"),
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
  industry: text("industry"),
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

export const applications = pgTable("applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  repId: varchar("rep_id").notNull().references(() => users.id),
  opportunityId: varchar("opportunity_id").notNull().references(() => opportunities.id),
  orgId: varchar("org_id").notNull().references(() => users.id),
  status: text("status").notNull().default("pending"), // pending, under_review, interview_requested, accepted, declined
  coverMessage: text("cover_message"),
  includeVideo: integer("include_video").notNull().default(0),
  availableStartDate: text("available_start_date"),
  appliedAt: text("applied_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // application_received, status_update, etc.
  title: text("title").notNull(),
  message: text("message").notNull(),
  read: integer("read").notNull().default(0),
  relatedId: varchar("related_id"), // applicationId or opportunityId
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const applicationSettings = pgTable("application_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  opportunityId: varchar("opportunity_id").notNull().references(() => opportunities.id),
  customQuestion: text("custom_question"),
  requireVideo: integer("require_video").notNull().default(0),
  autoResponseMessage: text("auto_response_message"),
});

export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull().default("one_to_one"), // "one_to_one" | "group"
  title: text("title"), // For group conversations
  repId: varchar("rep_id").references(() => users.id), // Nullable for groups
  orgId: varchar("org_id").references(() => users.id), // Nullable for groups
  opportunityId: varchar("opportunity_id").references(() => opportunities.id),
  createdById: varchar("created_by_id").references(() => users.id), // Nullable during migration
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  lastMessageAt: text("last_message_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const participants = pgTable("participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => conversations.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: text("role").notNull().default("member"), // "owner" | "admin" | "member"
  lastReadMessageId: varchar("last_read_message_id").references(() => messages.id, { onDelete: "set null" }),
  notificationsOn: integer("notifications_on").notNull().default(1),
  joinedAt: text("joined_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  // Prevent duplicate participants in the same conversation
  uniqueParticipant: uniqueIndex("participants_conversation_user_idx").on(table.conversationId, table.userId),
}));

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => conversations.id),
  senderId: varchar("sender_id").notNull().references(() => users.id),
  type: text("type").notNull().default("text"), // "text" | "attachment" | "system"
  content: text("content"), // Nullable for attachment-only messages
  systemData: jsonb("system_data").$type<{
    type?: "calendly" | "interview_request" | "interview_confirmed" | "interview_proposed" | "interview_declined";
    calendlyUrl?: string;
    calendlyTitle?: string;
    proposedSlots?: string[];
    timezone?: string;
    selectedTime?: string;
  }>(), // For system messages (Calendly, interview requests)
  read: integer("read").notNull().default(0),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  editedAt: text("edited_at"),
  deletedAt: text("deleted_at"),
});

export const attachments = pgTable("attachments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  messageId: varchar("message_id").notNull().references(() => messages.id),
  kind: text("kind").notNull(), // "image" | "pdf" | "doc" | "video" | "audio"
  mime: text("mime").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  url: text("url").notNull(),
  thumbUrl: text("thumb_url"),
  filename: text("filename").notNull(),
  width: integer("width"),
  height: integer("height"),
  uploadedAt: text("uploaded_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const reactions = pgTable("reactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  messageId: varchar("message_id").notNull().references(() => messages.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  emoji: text("emoji").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  // Prevent duplicate reactions: same user can't react with same emoji twice
  uniqueReaction: uniqueIndex("reactions_message_user_emoji_idx").on(table.messageId, table.userId, table.emoji),
}));

export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  calendlyUrl: text("calendly_url"),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
}).extend({
  email: z.string().email(),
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

export const insertIndustryAchievementSchema = createInsertSchema(industryAchievements).omit({
  id: true,
});

export const insertRepAwardSchema = createInsertSchema(repAwards).omit({
  id: true,
});

export const insertFieldGallerySchema = createInsertSchema(fieldGallery).omit({
  id: true,
});

export const insertPartnerCompanySchema = createInsertSchema(partnerCompanies).omit({
  id: true,
});

export const insertOrgRecordSchema = createInsertSchema(orgRecords).omit({
  id: true,
});

export const insertApplicationSchema = createInsertSchema(applications).omit({
  id: true,
  appliedAt: true,
  updatedAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertApplicationSettingsSchema = createInsertSchema(applicationSettings).omit({
  id: true,
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
  lastMessageAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
  editedAt: true,
  deletedAt: true,
});

export const insertParticipantSchema = createInsertSchema(participants).omit({
  id: true,
  joinedAt: true,
});

export const insertAttachmentSchema = createInsertSchema(attachments).omit({
  id: true,
  uploadedAt: true,
});

export const insertReactionSchema = createInsertSchema(reactions).omit({
  id: true,
  createdAt: true,
});

export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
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

export type IndustryAchievement = typeof industryAchievements.$inferSelect;
export type InsertIndustryAchievement = z.infer<typeof insertIndustryAchievementSchema>;

export type RepAward = typeof repAwards.$inferSelect;
export type InsertRepAward = z.infer<typeof insertRepAwardSchema>;

export type FieldGallery = typeof fieldGallery.$inferSelect;
export type InsertFieldGallery = z.infer<typeof insertFieldGallerySchema>;

export type PartnerCompany = typeof partnerCompanies.$inferSelect;
export type InsertPartnerCompany = z.infer<typeof insertPartnerCompanySchema>;

export type OrgRecord = typeof orgRecords.$inferSelect;
export type InsertOrgRecord = z.infer<typeof insertOrgRecordSchema>;

export type Application = typeof applications.$inferSelect;
export type InsertApplication = z.infer<typeof insertApplicationSchema>;

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

export type ApplicationSettings = typeof applicationSettings.$inferSelect;
export type InsertApplicationSettings = z.infer<typeof insertApplicationSettingsSchema>;

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

export type Participant = typeof participants.$inferSelect;
export type InsertParticipant = z.infer<typeof insertParticipantSchema>;

export type Attachment = typeof attachments.$inferSelect;
export type InsertAttachment = z.infer<typeof insertAttachmentSchema>;

export type Reaction = typeof reactions.$inferSelect;
export type InsertReaction = z.infer<typeof insertReactionSchema>;

export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
