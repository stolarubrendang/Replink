import { 
  type User, 
  type InsertUser, 
  type OrgProfile, 
  type InsertOrgProfile, 
  type RepProfile, 
  type InsertRepProfile, 
  type HeroSlide, 
  type Opportunity, 
  type InsertOpportunity, 
  type Recognition, 
  type OrgHighlight,
  type IndustryAchievement,
  type InsertIndustryAchievement,
  type RepAward,
  type InsertRepAward,
  type FieldGallery,
  type InsertFieldGallery,
  type PartnerCompany,
  type InsertPartnerCompany,
  type OrgRecord,
  type InsertOrgRecord,
  type Application,
  type InsertApplication,
  type Notification,
  type InsertNotification,
  type Conversation,
  type InsertConversation,
  type Message,
  type InsertMessage,
  type Attachment,
  type InsertAttachment,
  type Participant,
  type InsertParticipant,
  type Reaction,
  type InsertReaction,
  users, 
  orgProfiles, 
  repProfiles, 
  heroSlides, 
  opportunities, 
  recognitions, 
  orgHighlights,
  industryAchievements,
  repAwards,
  fieldGallery,
  partnerCompanies,
  orgRecords,
  applications,
  notifications,
  conversations,
  messages,
  attachments,
  participants,
  reactions
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  verifyPassword(username: string, password: string): Promise<User | null>;
  
  // Org profile management
  getOrgProfile(userId: string): Promise<OrgProfile | undefined>;
  createOrgProfile(profile: InsertOrgProfile): Promise<OrgProfile>;
  updateOrgProfile(userId: string, profile: Partial<InsertOrgProfile>): Promise<OrgProfile>;
  
  // Rep profile management
  getRepProfile(userId: string): Promise<RepProfile | undefined>;
  createRepProfile(profile: InsertRepProfile): Promise<RepProfile>;
  updateRepProfile(userId: string, profile: Partial<InsertRepProfile>): Promise<RepProfile>;
  
  // Industry achievements
  createIndustryAchievement(achievement: InsertIndustryAchievement): Promise<IndustryAchievement>;
  getIndustryAchievementsByRepProfileId(repProfileId: string): Promise<IndustryAchievement[]>;
  updateIndustryAchievement(id: string, achievement: Partial<InsertIndustryAchievement>): Promise<IndustryAchievement>;
  deleteIndustryAchievement(id: string): Promise<void>;
  
  // Rep awards
  createRepAward(award: InsertRepAward): Promise<RepAward>;
  getRepAwardsByRepProfileId(repProfileId: string): Promise<RepAward[]>;
  updateRepAward(id: string, award: Partial<InsertRepAward>): Promise<RepAward>;
  deleteRepAward(id: string): Promise<void>;
  
  // Field gallery
  createFieldGallery(gallery: InsertFieldGallery): Promise<FieldGallery>;
  getFieldGalleryByRepProfileId(repProfileId: string): Promise<FieldGallery[]>;
  deleteFieldGallery(id: string): Promise<void>;
  
  // Partner companies
  createPartnerCompany(company: InsertPartnerCompany): Promise<PartnerCompany>;
  getPartnerCompaniesByOrgProfileId(orgProfileId: string): Promise<PartnerCompany[]>;
  updatePartnerCompany(id: string, company: Partial<InsertPartnerCompany>): Promise<PartnerCompany>;
  deletePartnerCompany(id: string): Promise<void>;
  
  // Org records
  createOrgRecord(record: InsertOrgRecord): Promise<OrgRecord>;
  getOrgRecordsByOrgProfileId(orgProfileId: string): Promise<OrgRecord[]>;
  updateOrgRecord(id: string, record: Partial<InsertOrgRecord>): Promise<OrgRecord>;
  deleteOrgRecord(id: string): Promise<void>;
  
  // Data retrieval
  getHeroSlides(): Promise<HeroSlide[]>;
  getOpportunities(): Promise<Opportunity[]>;
  getOpportunitiesByOrg(orgUserId: string): Promise<Opportunity[]>;
  getOpportunityById(id: string): Promise<Opportunity | undefined>;
  createOpportunity(opportunity: InsertOpportunity): Promise<Opportunity>;
  getRecognitions(): Promise<Recognition[]>;
  getOrgHighlights(): Promise<OrgHighlight[]>;
  
  // Applications
  createApplication(application: InsertApplication): Promise<Application>;
  getApplicationById(id: string): Promise<Application | undefined>;
  getApplicationsByRep(repId: string): Promise<Application[]>;
  getApplicationsByOrg(orgId: string): Promise<Application[]>;
  getApplicationsByRepAndOpportunity(repId: string, opportunityId: string): Promise<Application[]>;
  updateApplicationStatus(id: string, status: string): Promise<Application>;
  
  // Notifications
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotificationById(id: string): Promise<Notification | undefined>;
  getNotificationsByUser(userId: string): Promise<Notification[]>;
  getUnreadNotificationCount(userId: string): Promise<number>;
  markNotificationAsRead(id: string): Promise<Notification>;
  markAllNotificationsAsRead(userId: string): Promise<void>;

  // Conversations
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  getConversationById(id: string): Promise<Conversation | undefined>;
  getConversationsByUser(userId: string): Promise<any[]>; // Returns Conversation with joined otherUser and otherProfile
  getConversationByParticipants(repId: string, orgId: string, opportunityId: string): Promise<Conversation | undefined>;
  updateConversationLastMessage(id: string): Promise<Conversation>;

  // Messages
  createMessage(message: InsertMessage): Promise<Message>;
  getMessageById(id: string): Promise<Message | undefined>;
  getMessagesByConversation(conversationId: string): Promise<Message[]>;
  getLastMessageByConversation(conversationId: string): Promise<Message | undefined>;
  
  // Participants
  createParticipant(participant: InsertParticipant): Promise<Participant>;
  getParticipantByConversationAndUser(conversationId: string, userId: string): Promise<Participant | undefined>;
  updateLastReadMessage(conversationId: string, userId: string, messageId: string): Promise<Participant>;
  getUnreadMessageCount(conversationId: string, userId: string): Promise<number>;
  
  // Attachments
  createAttachment(attachment: InsertAttachment): Promise<Attachment>;
  getAttachmentsByMessage(messageId: string): Promise<Attachment[]>;
  getAttachmentById(id: string): Promise<Attachment | undefined>;
  
  // Reactions
  addReaction(reaction: InsertReaction): Promise<Reaction>;
  removeReaction(messageId: string, userId: string, emoji: string): Promise<void>;
  getReactionsByMessage(messageId: string): Promise<Reaction[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private orgProfiles: Map<string, OrgProfile>;
  private repProfiles: Map<string, RepProfile>;
  private heroSlides!: HeroSlide[];
  private opportunities: Opportunity[];
  private recognitions!: Recognition[];
  private orgHighlights!: OrgHighlight[];
  private industryAchievements: Map<string, IndustryAchievement>;
  private repAwards: Map<string, RepAward>;
  private fieldGalleryItems: Map<string, FieldGallery>;
  private partnerCompanies: Map<string, PartnerCompany>;
  private orgRecords: Map<string, OrgRecord>;
  private applications: Map<string, Application>;
  private notifications: Map<string, Notification>;
  private conversations: Map<string, Conversation>;
  private messages: Map<string, Message>;
  private attachmentsList: Map<string, Attachment>;
  private participantsList: Map<string, Participant>;
  private reactionsList: Map<string, Reaction>;

  constructor() {
    this.users = new Map();
    this.orgProfiles = new Map();
    this.repProfiles = new Map();
    this.opportunities = [];
    this.industryAchievements = new Map();
    this.repAwards = new Map();
    this.fieldGalleryItems = new Map();
    this.partnerCompanies = new Map();
    this.orgRecords = new Map();
    this.applications = new Map();
    this.notifications = new Map();
    this.conversations = new Map();
    this.messages = new Map();
    this.attachmentsList = new Map();
    this.participantsList = new Map();
    this.reactionsList = new Map();
    this.initializeData();
  }

  private initializeData() {
    // Initialize test org account
    const testOrgPasswordHash = bcrypt.hashSync("password123", 10);
    const testOrgId = randomUUID();
    const testOrg: User = {
      id: testOrgId,
      username: "testorg",
      email: "testorg@example.com",
      passwordHash: testOrgPasswordHash,
      role: "org",
      displayName: "Test Organization",
    };
    this.users.set(testOrgId, testOrg);

    // Create org profile for test org
    const testOrgProfileId = randomUUID();
    const testOrgProfile: OrgProfile = {
      id: testOrgProfileId,
      userId: testOrgId,
      companyName: "TEST COMPANY",
      logo: "TC",
      logoUrl: null,
      accentColor: "#FF5F1F",
      missionStatement: null,
      totalCommissionsPaid: null,
      sixFigureEarnersCount: null,
      fastestTo100K: null,
      fastestTo100KDays: null,
      fastestTo100KProofUrl: null,
      teamCultureImages: null,
    };
    this.orgProfiles.set(testOrgProfileId, testOrgProfile);

    // Initialize test rep account
    const testRepPasswordHash = bcrypt.hashSync("password123", 10);
    const testRepId = randomUUID();
    const testRep: User = {
      id: testRepId,
      username: "testrep",
      email: "testrep@example.com",
      passwordHash: testRepPasswordHash,
      role: "rep",
      displayName: "Test Rep",
    };
    this.users.set(testRepId, testRep);

    // Initialize hero slides
    this.heroSlides = [
      {
        id: randomUUID(),
        title: "GOLDEN DOOR",
        subtitle: "WINNER",
        stat: "$750,000",
        statLabel: "REVENUE",
        repName: "MARCUS RODRIGUEZ",
        orgName: "TESLA ENERGY",
        orgLogo: "T",
        imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080",
        accentColor: "orange",
        order: 1,
      },
      {
        id: randomUUID(),
        title: "WEEKLY TOP 10",
        subtitle: "LEADERBOARD",
        stat: "10",
        statLabel: "TOP PERFORMERS",
        repName: "SARAH CHEN",
        orgName: "RIPPLE FIBER",
        orgLogo: "R",
        imageUrl: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080",
        accentColor: "red",
        order: 2,
      },
      {
        id: randomUUID(),
        title: "TOP ROOKIE",
        subtitle: "SPOTLIGHT",
        stat: "$7,669",
        statLabel: "FIRST 30 DAYS",
        repName: "DYLAN WALKER",
        orgName: "SUNRUN",
        orgLogo: "S",
        imageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        accentColor: "teal",
        order: 3,
      },
    ];

    // Initialize seed opportunities
    this.opportunities = [
      {
        id: randomUUID(),
        orgUserId: null,
        orgName: "SUNRUN",
        orgLogo: "S",
        logoUrl: null,
        role: "PHOENIX BLITZ",
        location: { city: "Phoenix", state: "AZ" },
        duration: "3 days",
        avgEarnings: "$2,500",
        benefits: ["Flights Covered", "Hotel Included", "Performance Bonus", "Brand-New Leads"],
        compPlan: "Base + Commission",
        availableSpots: 12,
        totalSpots: 15,
        description: "Join Sunrun's Phoenix blitz — reps average $2.8k in just 3 days. Flights + hotel covered.",
        accentColor: "#FF5F1F",
        cultureImages: null,
        verificationStatus: "none",
        verificationFiles: null,
        showVerificationProof: 0,
      },
      {
        id: randomUUID(),
        orgUserId: null,
        orgName: "VIVINT",
        orgLogo: "V",
        logoUrl: null,
        role: "AUSTIN BLITZ",
        location: { city: "Austin", state: "TX" },
        duration: "5 days",
        avgEarnings: "$1,800",
        benefits: ["Top-Notch Training", "Brand-New Leads", "Team Support"],
        compPlan: "Commission Only",
        availableSpots: 8,
        totalSpots: 12,
        description: "Experience Vivint's proven system in Austin's booming market. Full training and warm leads provided.",
        accentColor: "#FF5F1F",
        cultureImages: null,
        verificationStatus: "none",
        verificationFiles: null,
        showVerificationProof: 0,
      },
      {
        id: randomUUID(),
        orgUserId: null,
        orgName: "ADT",
        orgLogo: "A",
        logoUrl: null,
        role: "TAMPA BLITZ",
        location: { city: "Tampa", state: "FL" },
        duration: "4 days",
        avgEarnings: "$2,200",
        benefits: ["Hotel Included", "Performance Bonus", "Company Car", "Flexible Schedule"],
        compPlan: "Base + Commission",
        availableSpots: 5,
        totalSpots: 10,
        description: "ADT Tampa expansion needs top performers. Hotel, car, and performance bonuses included.",
        accentColor: "#FF5F1F",
        cultureImages: null,
        verificationStatus: "none",
        verificationFiles: null,
        showVerificationProof: 0,
      },
    ];

    // Initialize recognitions
    this.recognitions = [
      {
        id: randomUUID(),
        type: "revenue",
        stat: "1M",
        statLabel: "REVENUE",
        repName: "SARAH CHEN",
        orgName: "Ripple Fiber",
        orgLogo: "R",
        imageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        accentColor: "teal",
      },
      {
        id: randomUUID(),
        type: "installs",
        stat: "600",
        statLabel: "INSTALLS",
        repName: "DYLAN WALKER",
        orgName: "Sunrun",
        orgLogo: "S",
        imageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        accentColor: "teal",
      },
      {
        id: randomUUID(),
        type: "rookie",
        stat: "ROOKIE",
        statLabel: "OF THE MONTH",
        repName: "EMILY RODRIGUEZ",
        orgName: "Tesla Energy",
        orgLogo: "T",
        imageUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        accentColor: "teal",
      },
    ];

    // Initialize org highlights
    this.orgHighlights = [
      {
        id: randomUUID(),
        orgName: "VIVINT AUSTIN",
        orgLogo: "V",
        stat: "320",
        statLabel: "INSTALLS",
        teamType: "Team Blitz",
        imageUrl: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        accentColor: "green",
      },
      {
        id: randomUUID(),
        orgName: "TESLA PHOENIX",
        orgLogo: "T",
        stat: "$2.4M",
        statLabel: "WEEKLY SALES",
        teamType: "Solar Division",
        imageUrl: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        accentColor: "green",
      },
      {
        id: randomUUID(),
        orgName: "SUNRUN MIAMI",
        orgLogo: "S",
        stat: "450",
        statLabel: "NEW LEADS",
        teamType: "Expansion Team",
        imageUrl: "https://images.unsplash.com/photo-1556761175-b413da4baf72?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        accentColor: "green",
      },
    ];
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      id,
      username: insertUser.username,
      email: insertUser.email,
      passwordHash: insertUser.passwordHash,
      role: insertUser.role as "rep" | "org",
      displayName: insertUser.displayName
    };
    this.users.set(id, user);
    return user;
  }

  async verifyPassword(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (!user) return null;
    
    const isValid = await bcrypt.compare(password, user.passwordHash);
    return isValid ? user : null;
  }

  async getOrgProfile(userId: string): Promise<OrgProfile | undefined> {
    return Array.from(this.orgProfiles.values()).find(
      (profile) => profile.userId === userId
    );
  }

  async createOrgProfile(insertProfile: InsertOrgProfile): Promise<OrgProfile> {
    const id = randomUUID();
    const profile: OrgProfile = { 
      id,
      userId: insertProfile.userId,
      companyName: insertProfile.companyName,
      logo: insertProfile.logo ?? null,
      logoUrl: insertProfile.logoUrl ?? null,
      accentColor: insertProfile.accentColor ?? "#28D1B4",
      missionStatement: insertProfile.missionStatement ?? null,
      totalCommissionsPaid: insertProfile.totalCommissionsPaid ?? null,
      sixFigureEarnersCount: insertProfile.sixFigureEarnersCount ?? null,
      fastestTo100K: insertProfile.fastestTo100K ?? null,
      fastestTo100KDays: insertProfile.fastestTo100KDays ?? null,
      fastestTo100KProofUrl: insertProfile.fastestTo100KProofUrl ?? null,
      teamCultureImages: insertProfile.teamCultureImages ?? null,
    };
    this.orgProfiles.set(id, profile);
    return profile;
  }

  async updateOrgProfile(userId: string, updates: Partial<InsertOrgProfile>): Promise<OrgProfile> {
    const existingProfile = await this.getOrgProfile(userId);
    if (!existingProfile) {
      throw new Error("Org profile not found");
    }
    const updatedProfile: OrgProfile = { ...existingProfile, ...updates };
    this.orgProfiles.set(existingProfile.id, updatedProfile);
    return updatedProfile;
  }

  async getRepProfile(userId: string): Promise<RepProfile | undefined> {
    return Array.from(this.repProfiles.values()).find(
      (profile) => profile.userId === userId
    );
  }

  async createRepProfile(insertProfile: InsertRepProfile): Promise<RepProfile> {
    const id = randomUUID();
    const profile: RepProfile = { 
      id,
      userId: insertProfile.userId,
      photoUrl: insertProfile.photoUrl ?? null,
      videoUrl: insertProfile.videoUrl ?? null,
      introVideoUrl: insertProfile.introVideoUrl ?? null,
      yearsExperience: insertProfile.yearsExperience ?? null,
      totalEarnings: insertProfile.totalEarnings ?? null,
      doorsKnocked: insertProfile.doorsKnocked ?? null,
      closeRate: insertProfile.closeRate ?? null,
      awardsCount: insertProfile.awardsCount ?? 0,
      isPublic: insertProfile.isPublic ?? 1,
      accomplishments: insertProfile.accomplishments ?? null,
      industries: insertProfile.industries ?? null,
      preferredLocations: (insertProfile.preferredLocations ?? null) as { city: string; state: string; }[] | null,
      culturePreferences: (insertProfile.culturePreferences ?? null) as { managementStyle?: string[]; teamSize?: string; trainingImportance?: string; scheduleFlexibility?: string; } | null,
      compensationPreferences: (insertProfile.compensationPreferences ?? null) as { minWeeklyEarnings?: number; preferredStructure?: string[]; } | null,
      onboardingCompleted: insertProfile.onboardingCompleted ?? 0,
    };
    this.repProfiles.set(id, profile);
    return profile;
  }

  async updateRepProfile(userId: string, updates: Partial<InsertRepProfile>): Promise<RepProfile> {
    const existingProfile = await this.getRepProfile(userId);
    if (!existingProfile) {
      throw new Error("Rep profile not found");
    }
    const updatedProfile: RepProfile = { 
      ...existingProfile, 
      ...updates,
      preferredLocations: (updates.preferredLocations !== undefined ? updates.preferredLocations : existingProfile.preferredLocations) as { city: string; state: string; }[] | null,
      culturePreferences: (updates.culturePreferences !== undefined ? updates.culturePreferences : existingProfile.culturePreferences) as { managementStyle?: string[]; teamSize?: string; trainingImportance?: string; scheduleFlexibility?: string; } | null,
      compensationPreferences: (updates.compensationPreferences !== undefined ? updates.compensationPreferences : existingProfile.compensationPreferences) as { minWeeklyEarnings?: number; preferredStructure?: string[]; } | null,
    };
    this.repProfiles.set(existingProfile.id, updatedProfile);
    return updatedProfile;
  }

  async getHeroSlides(): Promise<HeroSlide[]> {
    return [...this.heroSlides].sort((a, b) => a.order - b.order);
  }

  async getOpportunities(): Promise<Opportunity[]> {
    return [...this.opportunities];
  }

  async getOpportunitiesByOrg(orgUserId: string): Promise<Opportunity[]> {
    return this.opportunities.filter(opp => opp.orgUserId === orgUserId);
  }

  async createOpportunity(insertOpportunity: InsertOpportunity): Promise<Opportunity> {
    const id = randomUUID();
    const opportunity: Opportunity = { 
      id,
      orgUserId: insertOpportunity.orgUserId ?? null,
      orgName: insertOpportunity.orgName,
      orgLogo: insertOpportunity.orgLogo,
      logoUrl: insertOpportunity.logoUrl ?? null,
      role: insertOpportunity.role,
      location: insertOpportunity.location,
      duration: insertOpportunity.duration,
      avgEarnings: insertOpportunity.avgEarnings,
      benefits: insertOpportunity.benefits as string[],
      compPlan: insertOpportunity.compPlan,
      availableSpots: insertOpportunity.availableSpots,
      totalSpots: insertOpportunity.totalSpots,
      description: insertOpportunity.description,
      accentColor: insertOpportunity.accentColor,
      cultureImages: insertOpportunity.cultureImages ?? null,
      verificationStatus: insertOpportunity.verificationStatus ?? "none",
      verificationFiles: insertOpportunity.verificationFiles ?? null,
      showVerificationProof: insertOpportunity.showVerificationProof ?? 0,
    };
    this.opportunities.push(opportunity);
    return opportunity;
  }

  async getRecognitions(): Promise<Recognition[]> {
    return [...this.recognitions];
  }

  async getOrgHighlights(): Promise<OrgHighlight[]> {
    return [...this.orgHighlights];
  }

  async createIndustryAchievement(insertAchievement: InsertIndustryAchievement): Promise<IndustryAchievement> {
    const id = randomUUID();
    const achievement: IndustryAchievement = { 
      id,
      repProfileId: insertAchievement.repProfileId,
      industry: insertAchievement.industry,
      earnings: insertAchievement.earnings,
      year: insertAchievement.year,
      achievement: insertAchievement.achievement ?? null,
      proofUrl: insertAchievement.proofUrl ?? null,
      verified: insertAchievement.verified ?? 0,
    };
    this.industryAchievements.set(id, achievement);
    return achievement;
  }

  async getIndustryAchievementsByRepProfileId(repProfileId: string): Promise<IndustryAchievement[]> {
    return Array.from(this.industryAchievements.values()).filter(
      (achievement) => achievement.repProfileId === repProfileId
    );
  }

  async updateIndustryAchievement(id: string, updates: Partial<InsertIndustryAchievement>): Promise<IndustryAchievement> {
    const existing = this.industryAchievements.get(id);
    if (!existing) {
      throw new Error("Industry achievement not found");
    }
    const updated: IndustryAchievement = { ...existing, ...updates };
    this.industryAchievements.set(id, updated);
    return updated;
  }

  async deleteIndustryAchievement(id: string): Promise<void> {
    this.industryAchievements.delete(id);
  }

  async createRepAward(insertAward: InsertRepAward): Promise<RepAward> {
    const id = randomUUID();
    const award: RepAward = { 
      id,
      repProfileId: insertAward.repProfileId,
      awardType: insertAward.awardType,
      year: insertAward.year,
      proofUrl: insertAward.proofUrl ?? null,
      verified: insertAward.verified ?? 0,
    };
    this.repAwards.set(id, award);
    return award;
  }

  async getRepAwardsByRepProfileId(repProfileId: string): Promise<RepAward[]> {
    return Array.from(this.repAwards.values()).filter(
      (award) => award.repProfileId === repProfileId
    );
  }

  async updateRepAward(id: string, updates: Partial<InsertRepAward>): Promise<RepAward> {
    const existing = this.repAwards.get(id);
    if (!existing) {
      throw new Error("Rep award not found");
    }
    const updated: RepAward = { ...existing, ...updates };
    this.repAwards.set(id, updated);
    return updated;
  }

  async deleteRepAward(id: string): Promise<void> {
    this.repAwards.delete(id);
  }

  async createFieldGallery(insertGallery: InsertFieldGallery): Promise<FieldGallery> {
    const id = randomUUID();
    const gallery: FieldGallery = { 
      id,
      repProfileId: insertGallery.repProfileId,
      photoUrl: insertGallery.photoUrl,
      caption: insertGallery.caption ?? null,
    };
    this.fieldGalleryItems.set(id, gallery);
    return gallery;
  }

  async getFieldGalleryByRepProfileId(repProfileId: string): Promise<FieldGallery[]> {
    return Array.from(this.fieldGalleryItems.values()).filter(
      (item) => item.repProfileId === repProfileId
    );
  }

  async deleteFieldGallery(id: string): Promise<void> {
    this.fieldGalleryItems.delete(id);
  }

  async createPartnerCompany(insertCompany: InsertPartnerCompany): Promise<PartnerCompany> {
    const id = randomUUID();
    const company: PartnerCompany = { 
      id,
      orgProfileId: insertCompany.orgProfileId,
      companyName: insertCompany.companyName,
      logoUrl: insertCompany.logoUrl ?? null,
      totalPaid: insertCompany.totalPaid ?? null,
      repCount: insertCompany.repCount ?? null,
      proofUrl: insertCompany.proofUrl ?? null,
      verified: insertCompany.verified ?? 0,
    };
    this.partnerCompanies.set(id, company);
    return company;
  }

  async getPartnerCompaniesByOrgProfileId(orgProfileId: string): Promise<PartnerCompany[]> {
    return Array.from(this.partnerCompanies.values()).filter(
      (company) => company.orgProfileId === orgProfileId
    );
  }

  async updatePartnerCompany(id: string, updates: Partial<InsertPartnerCompany>): Promise<PartnerCompany> {
    const existing = this.partnerCompanies.get(id);
    if (!existing) {
      throw new Error("Partner company not found");
    }
    const updated: PartnerCompany = { ...existing, ...updates };
    this.partnerCompanies.set(id, updated);
    return updated;
  }

  async deletePartnerCompany(id: string): Promise<void> {
    this.partnerCompanies.delete(id);
  }

  async createOrgRecord(insertRecord: InsertOrgRecord): Promise<OrgRecord> {
    const id = randomUUID();
    const record: OrgRecord = { 
      id,
      orgProfileId: insertRecord.orgProfileId,
      recordType: insertRecord.recordType,
      recordValue: insertRecord.recordValue,
      holderName: insertRecord.holderName ?? null,
      proofUrl: insertRecord.proofUrl ?? null,
      verified: insertRecord.verified ?? 0,
    };
    this.orgRecords.set(id, record);
    return record;
  }

  async getOrgRecordsByOrgProfileId(orgProfileId: string): Promise<OrgRecord[]> {
    return Array.from(this.orgRecords.values()).filter(
      (record) => record.orgProfileId === orgProfileId
    );
  }

  async updateOrgRecord(id: string, updates: Partial<InsertOrgRecord>): Promise<OrgRecord> {
    const existing = this.orgRecords.get(id);
    if (!existing) {
      throw new Error("Org record not found");
    }
    const updated: OrgRecord = { ...existing, ...updates };
    this.orgRecords.set(id, updated);
    return updated;
  }

  async deleteOrgRecord(id: string): Promise<void> {
    this.orgRecords.delete(id);
  }

  async getOpportunityById(id: string): Promise<Opportunity | undefined> {
    return this.opportunities.find(opp => opp.id === id);
  }

  // Application methods
  async createApplication(insertApp: InsertApplication): Promise<Application> {
    const id = randomUUID();
    const application: Application = {
      id,
      repId: insertApp.repId,
      opportunityId: insertApp.opportunityId,
      orgId: insertApp.orgId,
      status: insertApp.status ?? "pending",
      coverMessage: insertApp.coverMessage ?? null,
      includeVideo: insertApp.includeVideo ?? 0,
      availableStartDate: insertApp.availableStartDate ?? null,
      appliedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.applications.set(id, application);
    return application;
  }

  async getApplicationById(id: string): Promise<Application | undefined> {
    return this.applications.get(id);
  }

  async getApplicationsByRep(repId: string): Promise<Application[]> {
    return Array.from(this.applications.values()).filter(
      (app) => app.repId === repId
    );
  }

  async getApplicationsByOrg(orgId: string): Promise<Application[]> {
    return Array.from(this.applications.values()).filter(
      (app) => app.orgId === orgId
    );
  }

  async getApplicationsByRepAndOpportunity(repId: string, opportunityId: string): Promise<Application[]> {
    return Array.from(this.applications.values()).filter(
      (app) => app.repId === repId && app.opportunityId === opportunityId
    );
  }

  async updateApplicationStatus(id: string, status: string): Promise<Application> {
    const existing = this.applications.get(id);
    if (!existing) {
      throw new Error("Application not found");
    }
    const updated: Application = { 
      ...existing, 
      status,
      updatedAt: new Date().toISOString()
    };
    this.applications.set(id, updated);
    return updated;
  }

  // Notification methods
  async createNotification(insertNotif: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      id,
      userId: insertNotif.userId,
      type: insertNotif.type,
      title: insertNotif.title,
      message: insertNotif.message,
      read: insertNotif.read ?? 0,
      relatedId: insertNotif.relatedId ?? null,
      createdAt: new Date().toISOString(),
    };
    this.notifications.set(id, notification);
    return notification;
  }

  async getNotificationById(id: string): Promise<Notification | undefined> {
    return this.notifications.get(id);
  }

  async getNotificationsByUser(userId: string): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter((notif) => notif.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    return Array.from(this.notifications.values()).filter(
      (notif) => notif.userId === userId && notif.read === 0
    ).length;
  }

  async markNotificationAsRead(id: string): Promise<Notification> {
    const existing = this.notifications.get(id);
    if (!existing) {
      throw new Error("Notification not found");
    }
    const updated: Notification = { ...existing, read: 1 };
    this.notifications.set(id, updated);
    return updated;
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    Array.from(this.notifications.entries()).forEach(([id, notif]) => {
      if (notif.userId === userId) {
        this.notifications.set(id, { ...notif, read: 1 });
      }
    });
  }

  // Conversation methods
  async createConversation(insertConv: InsertConversation): Promise<Conversation> {
    const id = randomUUID();
    const conversation: Conversation = {
      id,
      repId: insertConv.repId,
      orgId: insertConv.orgId,
      opportunityId: insertConv.opportunityId,
      createdAt: new Date().toISOString(),
      lastMessageAt: new Date().toISOString(),
    };
    this.conversations.set(id, conversation);
    return conversation;
  }

  async getConversationById(id: string): Promise<Conversation | undefined> {
    return this.conversations.get(id);
  }

  async getConversationsByUser(userId: string): Promise<Conversation[]> {
    return Array.from(this.conversations.values())
      .filter((conv) => conv.repId === userId || conv.orgId === userId)
      .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime());
  }

  async getConversationByParticipants(repId: string, orgId: string, opportunityId: string): Promise<Conversation | undefined> {
    return Array.from(this.conversations.values()).find(
      (conv) => conv.repId === repId && conv.orgId === orgId && conv.opportunityId === opportunityId
    );
  }

  async updateConversationLastMessage(id: string): Promise<Conversation> {
    const existing = this.conversations.get(id);
    if (!existing) {
      throw new Error("Conversation not found");
    }
    const updated: Conversation = { 
      ...existing, 
      lastMessageAt: new Date().toISOString()
    };
    this.conversations.set(id, updated);
    return updated;
  }

  // Message methods
  async createMessage(insertMsg: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      id,
      conversationId: insertMsg.conversationId,
      senderId: insertMsg.senderId,
      content: insertMsg.content,
      read: insertMsg.read ?? 0,
      createdAt: new Date().toISOString(),
    };
    this.messages.set(id, message);
    return message;
  }

  async getMessageById(id: string): Promise<Message | undefined> {
    return this.messages.get(id);
  }

  async getMessagesByConversation(conversationId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter((msg) => msg.conversationId === conversationId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  async getLastMessageByConversation(conversationId: string): Promise<Message | undefined> {
    const allMessages = Array.from(this.messages.values())
      .filter((msg) => msg.conversationId === conversationId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return allMessages[0];
  }

  // Participant methods
  async createParticipant(insertPart: InsertParticipant): Promise<Participant> {
    const id = randomUUID();
    const participant: Participant = {
      id,
      conversationId: insertPart.conversationId,
      userId: insertPart.userId,
      lastReadMessageId: insertPart.lastReadMessageId ?? null,
      joinedAt: new Date().toISOString(),
    };
    this.participantsList.set(id, participant);
    return participant;
  }

  async getParticipantByConversationAndUser(conversationId: string, userId: string): Promise<Participant | undefined> {
    return Array.from(this.participantsList.values()).find(
      (p) => p.conversationId === conversationId && p.userId === userId
    );
  }

  async updateLastReadMessage(conversationId: string, userId: string, messageId: string): Promise<Participant> {
    const participant = await this.getParticipantByConversationAndUser(conversationId, userId);
    if (!participant) {
      throw new Error("Participant not found");
    }
    const updated: Participant = { ...participant, lastReadMessageId: messageId };
    this.participantsList.set(participant.id, updated);
    return updated;
  }

  async getUnreadMessageCount(conversationId: string, userId: string): Promise<number> {
    const participant = await this.getParticipantByConversationAndUser(conversationId, userId);
    if (!participant || !participant.lastReadMessageId) {
      // If no last read message, all messages are unread
      return Array.from(this.messages.values()).filter(
        (msg) => msg.conversationId === conversationId && msg.senderId !== userId
      ).length;
    }

    // Count messages created after the last read message
    const lastReadMsg = this.messages.get(participant.lastReadMessageId);
    if (!lastReadMsg) {
      return 0;
    }

    const lastReadTime = new Date(lastReadMsg.createdAt).getTime();
    return Array.from(this.messages.values()).filter(
      (msg) => 
        msg.conversationId === conversationId && 
        msg.senderId !== userId &&
        new Date(msg.createdAt).getTime() > lastReadTime
    ).length;
  }

  // Attachment methods
  async createAttachment(insertAttachment: InsertAttachment): Promise<Attachment> {
    const id = randomUUID();
    const attachment: Attachment = {
      id,
      messageId: insertAttachment.messageId,
      kind: insertAttachment.kind,
      mime: insertAttachment.mime,
      sizeBytes: insertAttachment.sizeBytes,
      url: insertAttachment.url,
      filename: insertAttachment.filename,
      thumbUrl: insertAttachment.thumbUrl ?? null,
      width: insertAttachment.width ?? null,
      height: insertAttachment.height ?? null,
      uploadedAt: new Date().toISOString(),
    };
    this.attachmentsList.set(id, attachment);
    return attachment;
  }

  async getAttachmentsByMessage(messageId: string): Promise<Attachment[]> {
    return Array.from(this.attachmentsList.values())
      .filter((att) => att.messageId === messageId)
      .sort((a, b) => new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime());
  }

  async getAttachmentById(id: string): Promise<Attachment | undefined> {
    return this.attachmentsList.get(id);
  }

  // Reaction methods
  async addReaction(insertReaction: InsertReaction): Promise<Reaction> {
    // Check for duplicate reaction (same user, message, emoji)
    const duplicate = Array.from(this.reactionsList.values()).find(
      (r) => r.messageId === insertReaction.messageId && 
             r.userId === insertReaction.userId && 
             r.emoji === insertReaction.emoji
    );
    
    if (duplicate) {
      throw new Error("Duplicate reaction: You already reacted with this emoji");
    }
    
    const id = randomUUID();
    const reaction: Reaction = {
      id,
      messageId: insertReaction.messageId,
      userId: insertReaction.userId,
      emoji: insertReaction.emoji,
      createdAt: new Date().toISOString(),
    };
    this.reactionsList.set(id, reaction);
    return reaction;
  }

  async removeReaction(messageId: string, userId: string, emoji: string): Promise<void> {
    // Find and remove the matching reaction
    const reactionToRemove = Array.from(this.reactionsList.values()).find(
      (r) => r.messageId === messageId && r.userId === userId && r.emoji === emoji
    );
    if (reactionToRemove) {
      this.reactionsList.delete(reactionToRemove.id);
    }
  }

  async getReactionsByMessage(messageId: string): Promise<Reaction[]> {
    return Array.from(this.reactionsList.values())
      .filter((r) => r.messageId === messageId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }
}

// Database connection setup
const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

export class DbStorage implements IStorage {
  private seedData: MemStorage;

  constructor() {
    // Create seed data instance for seed operations
    this.seedData = new MemStorage();
    this.initializeDatabase();
  }

  private async initializeDatabase() {
    try {
      // Check if we need to seed the database
      const existingUsers = await db.select().from(users).limit(1);
      
      if (existingUsers.length === 0) {
        // Seed with test org account
        const testOrgPasswordHash = await bcrypt.hash("password123", 10);
        await db.insert(users).values({
          username: "testorg",
          email: "testorg@example.com",
          passwordHash: testOrgPasswordHash,
          role: "org" as "org",
          displayName: "Test Organization",
        });
        
        // Seed with test rep account
        const testRepPasswordHash = await bcrypt.hash("password123", 10);
        await db.insert(users).values({
          username: "testrep",
          email: "testrep@example.com",
          passwordHash: testRepPasswordHash,
          role: "rep" as "rep",
          displayName: "Test Rep",
        });
        
        console.log("Database seeded with test organization and rep accounts");
      }
    } catch (error) {
      console.error("Failed to initialize database:", error);
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values({
      username: insertUser.username,
      email: insertUser.email,
      passwordHash: insertUser.passwordHash,
      role: insertUser.role as "rep" | "org",
      displayName: insertUser.displayName,
    }).returning();
    return result[0];
  }

  async verifyPassword(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (!user) return null;
    
    const isValid = await bcrypt.compare(password, user.passwordHash);
    return isValid ? user : null;
  }

  async getOrgProfile(userId: string): Promise<OrgProfile | undefined> {
    const result = await db.select().from(orgProfiles).where(eq(orgProfiles.userId, userId)).limit(1);
    return result[0];
  }

  async createOrgProfile(insertProfile: InsertOrgProfile): Promise<OrgProfile> {
    const result = await db.insert(orgProfiles).values(insertProfile).returning();
    return result[0];
  }

  async updateOrgProfile(userId: string, updates: Partial<InsertOrgProfile>): Promise<OrgProfile> {
    const existingProfile = await this.getOrgProfile(userId);
    if (!existingProfile) {
      throw new Error("Org profile not found");
    }
    
    const result = await db
      .update(orgProfiles)
      .set(updates)
      .where(eq(orgProfiles.userId, userId))
      .returning();
    
    return result[0];
  }

  async getRepProfile(userId: string): Promise<RepProfile | undefined> {
    const result = await db.select().from(repProfiles).where(eq(repProfiles.userId, userId)).limit(1);
    return result[0];
  }

  async createRepProfile(insertProfile: InsertRepProfile): Promise<RepProfile> {
    const result = await db.insert(repProfiles).values(insertProfile as any).returning();
    return result[0];
  }

  async updateRepProfile(userId: string, updates: Partial<InsertRepProfile>): Promise<RepProfile> {
    const existingProfile = await this.getRepProfile(userId);
    if (!existingProfile) {
      throw new Error("Rep profile not found");
    }
    
    const cleanUpdates: any = {};
    for (const key in updates) {
      if (updates[key as keyof InsertRepProfile] !== undefined) {
        cleanUpdates[key] = updates[key as keyof InsertRepProfile];
      }
    }
    
    const result = await db
      .update(repProfiles)
      .set(cleanUpdates)
      .where(eq(repProfiles.userId, userId))
      .returning();
    
    return result[0];
  }

  async getHeroSlides(): Promise<HeroSlide[]> {
    // Use seed data for now since hero slides are static
    return this.seedData.getHeroSlides();
  }

  async getOpportunities(): Promise<Opportunity[]> {
    const dbOpps = await db.select().from(opportunities);
    const seedOpps = await this.seedData.getOpportunities();
    // Combine database opportunities with seed opportunities
    return [...dbOpps, ...seedOpps];
  }

  async getOpportunitiesByOrg(orgUserId: string): Promise<Opportunity[]> {
    const result = await db.select().from(opportunities).where(eq(opportunities.orgUserId, orgUserId));
    return result;
  }

  async createOpportunity(insertOpportunity: InsertOpportunity): Promise<Opportunity> {
    const result = await db.insert(opportunities).values(insertOpportunity as any).returning();
    return result[0];
  }

  async getRecognitions(): Promise<Recognition[]> {
    // Use seed data for now since recognitions are static
    return this.seedData.getRecognitions();
  }

  async getOrgHighlights(): Promise<OrgHighlight[]> {
    // Use seed data for now since org highlights are static
    return this.seedData.getOrgHighlights();
  }

  async createIndustryAchievement(insertAchievement: InsertIndustryAchievement): Promise<IndustryAchievement> {
    const result = await db.insert(industryAchievements).values(insertAchievement).returning();
    return result[0];
  }

  async getIndustryAchievementsByRepProfileId(repProfileId: string): Promise<IndustryAchievement[]> {
    const result = await db.select().from(industryAchievements).where(eq(industryAchievements.repProfileId, repProfileId));
    return result;
  }

  async updateIndustryAchievement(id: string, updates: Partial<InsertIndustryAchievement>): Promise<IndustryAchievement> {
    const result = await db
      .update(industryAchievements)
      .set(updates)
      .where(eq(industryAchievements.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error("Industry achievement not found");
    }
    return result[0];
  }

  async deleteIndustryAchievement(id: string): Promise<void> {
    await db.delete(industryAchievements).where(eq(industryAchievements.id, id));
  }

  async createRepAward(insertAward: InsertRepAward): Promise<RepAward> {
    const result = await db.insert(repAwards).values(insertAward).returning();
    return result[0];
  }

  async getRepAwardsByRepProfileId(repProfileId: string): Promise<RepAward[]> {
    const result = await db.select().from(repAwards).where(eq(repAwards.repProfileId, repProfileId));
    return result;
  }

  async updateRepAward(id: string, updates: Partial<InsertRepAward>): Promise<RepAward> {
    const result = await db
      .update(repAwards)
      .set(updates)
      .where(eq(repAwards.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error("Rep award not found");
    }
    return result[0];
  }

  async deleteRepAward(id: string): Promise<void> {
    await db.delete(repAwards).where(eq(repAwards.id, id));
  }

  async createFieldGallery(insertGallery: InsertFieldGallery): Promise<FieldGallery> {
    const result = await db.insert(fieldGallery).values(insertGallery).returning();
    return result[0];
  }

  async getFieldGalleryByRepProfileId(repProfileId: string): Promise<FieldGallery[]> {
    const result = await db.select().from(fieldGallery).where(eq(fieldGallery.repProfileId, repProfileId));
    return result;
  }

  async deleteFieldGallery(id: string): Promise<void> {
    await db.delete(fieldGallery).where(eq(fieldGallery.id, id));
  }

  async createPartnerCompany(insertCompany: InsertPartnerCompany): Promise<PartnerCompany> {
    const result = await db.insert(partnerCompanies).values(insertCompany).returning();
    return result[0];
  }

  async getPartnerCompaniesByOrgProfileId(orgProfileId: string): Promise<PartnerCompany[]> {
    const result = await db.select().from(partnerCompanies).where(eq(partnerCompanies.orgProfileId, orgProfileId));
    return result;
  }

  async updatePartnerCompany(id: string, updates: Partial<InsertPartnerCompany>): Promise<PartnerCompany> {
    const result = await db
      .update(partnerCompanies)
      .set(updates)
      .where(eq(partnerCompanies.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error("Partner company not found");
    }
    return result[0];
  }

  async deletePartnerCompany(id: string): Promise<void> {
    await db.delete(partnerCompanies).where(eq(partnerCompanies.id, id));
  }

  async createOrgRecord(insertRecord: InsertOrgRecord): Promise<OrgRecord> {
    const result = await db.insert(orgRecords).values(insertRecord).returning();
    return result[0];
  }

  async getOrgRecordsByOrgProfileId(orgProfileId: string): Promise<OrgRecord[]> {
    const result = await db.select().from(orgRecords).where(eq(orgRecords.orgProfileId, orgProfileId));
    return result;
  }

  async updateOrgRecord(id: string, updates: Partial<InsertOrgRecord>): Promise<OrgRecord> {
    const result = await db
      .update(orgRecords)
      .set(updates)
      .where(eq(orgRecords.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error("Org record not found");
    }
    return result[0];
  }

  async deleteOrgRecord(id: string): Promise<void> {
    await db.delete(orgRecords).where(eq(orgRecords.id, id));
  }

  // Opportunity methods
  async getOpportunityById(id: string): Promise<Opportunity | undefined> {
    const result = await db.select().from(opportunities).where(eq(opportunities.id, id));
    return result[0];
  }

  // Application methods
  async createApplication(insertApp: InsertApplication): Promise<Application> {
    const result = await db.insert(applications).values(insertApp).returning();
    return result[0];
  }

  async getApplicationById(id: string): Promise<Application | undefined> {
    const result = await db.select().from(applications).where(eq(applications.id, id));
    return result[0];
  }

  async getApplicationsByRep(repId: string): Promise<Application[]> {
    const result = await db.select().from(applications).where(eq(applications.repId, repId));
    return result;
  }

  async getApplicationsByOrg(orgId: string): Promise<Application[]> {
    const result = await db.select().from(applications).where(eq(applications.orgId, orgId));
    return result;
  }

  async getApplicationsByRepAndOpportunity(repId: string, opportunityId: string): Promise<Application[]> {
    const result = await db.select().from(applications)
      .where(and(
        eq(applications.repId, repId),
        eq(applications.opportunityId, opportunityId)
      ));
    return result;
  }

  async updateApplicationStatus(id: string, status: string): Promise<Application> {
    const result = await db
      .update(applications)
      .set({ status, updatedAt: new Date().toISOString() })
      .where(eq(applications.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error("Application not found");
    }
    return result[0];
  }

  // Notification methods
  async createNotification(insertNotif: InsertNotification): Promise<Notification> {
    const result = await db.insert(notifications).values(insertNotif).returning();
    return result[0];
  }

  async getNotificationById(id: string): Promise<Notification | undefined> {
    const result = await db.select().from(notifications).where(eq(notifications.id, id));
    return result[0];
  }

  async getNotificationsByUser(userId: string): Promise<Notification[]> {
    const result = await db.select().from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
    return result;
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const result = await db.select().from(notifications)
      .where(and(
        eq(notifications.userId, userId),
        eq(notifications.read, 0)
      ));
    return result.length;
  }

  async markNotificationAsRead(id: string): Promise<Notification> {
    const result = await db
      .update(notifications)
      .set({ read: 1 })
      .where(eq(notifications.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error("Notification not found");
    }
    return result[0];
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ read: 1 })
      .where(eq(notifications.userId, userId));
  }

  // Conversation methods
  async createConversation(insertConv: InsertConversation): Promise<Conversation> {
    const result = await db.insert(conversations).values(insertConv).returning();
    return result[0];
  }

  async getConversationById(id: string): Promise<Conversation | undefined> {
    const result = await db.select().from(conversations).where(eq(conversations.id, id));
    return result[0];
  }

  async getConversationsByUser(userId: string): Promise<Conversation[]> {
    // Query 1: Conversations where user is the rep (need to fetch org profile)
    const result = await db.select({
      conversation: conversations,
      otherUser: users,
      otherProfile: orgProfiles,
    }).from(conversations)
      .leftJoin(users, eq(conversations.orgId, users.id))
      .leftJoin(orgProfiles, eq(conversations.orgId, orgProfiles.userId))
      .where(eq(conversations.repId, userId))
      .orderBy(desc(conversations.lastMessageAt));
    
    // Query 2: Conversations where user is the org (need to fetch rep profile)
    const result2 = await db.select({
      conversation: conversations,
      otherUser: users,
      otherProfile: repProfiles,
    }).from(conversations)
      .leftJoin(users, eq(conversations.repId, users.id))
      .leftJoin(repProfiles, eq(conversations.repId, repProfiles.userId))
      .where(eq(conversations.orgId, userId))
      .orderBy(desc(conversations.lastMessageAt));
    
    // Combine and sort by lastMessageAt
    const combined = [...result.map(r => ({
      ...r.conversation,
      otherUser: r.otherUser,
      otherProfile: r.otherProfile,
    })), ...result2.map(r => ({
      ...r.conversation,
      otherUser: r.otherUser,
      otherProfile: r.otherProfile,
    }))];
    return combined.sort((a: any, b: any) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime());
  }

  async getConversationByParticipants(repId: string, orgId: string, opportunityId: string): Promise<Conversation | undefined> {
    const result = await db.select().from(conversations)
      .where(and(
        eq(conversations.repId, repId),
        eq(conversations.orgId, orgId),
        eq(conversations.opportunityId, opportunityId)
      ));
    return result[0];
  }

  async updateConversationLastMessage(id: string): Promise<Conversation> {
    const result = await db
      .update(conversations)
      .set({ lastMessageAt: new Date().toISOString() })
      .where(eq(conversations.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error("Conversation not found");
    }
    return result[0];
  }

  // Message methods
  async createMessage(insertMsg: InsertMessage): Promise<Message> {
    const result = await db.insert(messages).values(insertMsg).returning();
    return result[0];
  }

  async getMessageById(id: string): Promise<Message | undefined> {
    const result = await db.select().from(messages)
      .where(eq(messages.id, id));
    return result[0];
  }

  async getMessagesByConversation(conversationId: string): Promise<Message[]> {
    const result = await db.select().from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
    return result;
  }

  async getLastMessageByConversation(conversationId: string): Promise<Message | undefined> {
    const result = await db.select().from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(desc(messages.createdAt))
      .limit(1);
    return result[0];
  }

  // Participant methods
  async createParticipant(insertPart: InsertParticipant): Promise<Participant> {
    const result = await db.insert(participants).values(insertPart).returning();
    return result[0];
  }

  async getParticipantByConversationAndUser(conversationId: string, userId: string): Promise<Participant | undefined> {
    const result = await db.select().from(participants)
      .where(and(
        eq(participants.conversationId, conversationId),
        eq(participants.userId, userId)
      ));
    return result[0];
  }

  async updateLastReadMessage(conversationId: string, userId: string, messageId: string): Promise<Participant> {
    const result = await db
      .update(participants)
      .set({ lastReadMessageId: messageId })
      .where(and(
        eq(participants.conversationId, conversationId),
        eq(participants.userId, userId)
      ))
      .returning();
    
    if (!result[0]) {
      throw new Error("Participant not found");
    }
    return result[0];
  }

  async getUnreadMessageCount(conversationId: string, userId: string): Promise<number> {
    const participant = await this.getParticipantByConversationAndUser(conversationId, userId);
    
    if (!participant || !participant.lastReadMessageId) {
      // If no last read message, count all messages not sent by this user
      const result = await db.select().from(messages)
        .where(and(
          eq(messages.conversationId, conversationId),
          eq(messages.senderId, userId)
        ));
      
      // Get total messages and subtract user's messages
      const allMessages = await db.select().from(messages)
        .where(eq(messages.conversationId, conversationId));
      
      return allMessages.length - result.length;
    }

    // Get the last read message
    const lastReadMsg = await db.select().from(messages)
      .where(eq(messages.id, participant.lastReadMessageId))
      .limit(1);
    
    if (!lastReadMsg[0]) {
      return 0;
    }

    // Count messages created after the last read message, not sent by this user
    const result = await db.select().from(messages)
      .where(and(
        eq(messages.conversationId, conversationId),
        eq(messages.senderId, userId)
      ));
    
    const unreadMessages = await db.select().from(messages)
      .where(eq(messages.conversationId, conversationId));
    
    const lastReadTime = new Date(lastReadMsg[0].createdAt).getTime();
    return unreadMessages.filter(
      (msg) => msg.senderId !== userId && new Date(msg.createdAt).getTime() > lastReadTime
    ).length;
  }

  // Attachment methods
  async createAttachment(insertAttachment: InsertAttachment): Promise<Attachment> {
    const result = await db.insert(attachments).values(insertAttachment).returning();
    return result[0];
  }

  async getAttachmentsByMessage(messageId: string): Promise<Attachment[]> {
    const result = await db.select().from(attachments)
      .where(eq(attachments.messageId, messageId))
      .orderBy(attachments.uploadedAt);
    return result;
  }

  async getAttachmentById(id: string): Promise<Attachment | undefined> {
    const result = await db.select().from(attachments)
      .where(eq(attachments.id, id));
    return result[0];
  }

  // Reaction methods
  async addReaction(insertReaction: InsertReaction): Promise<Reaction> {
    const result = await db.insert(reactions).values(insertReaction).returning();
    return result[0];
  }

  async removeReaction(messageId: string, userId: string, emoji: string): Promise<void> {
    await db.delete(reactions)
      .where(and(
        eq(reactions.messageId, messageId),
        eq(reactions.userId, userId),
        eq(reactions.emoji, emoji)
      ));
  }

  async getReactionsByMessage(messageId: string): Promise<Reaction[]> {
    const result = await db.select().from(reactions)
      .where(eq(reactions.messageId, messageId))
      .orderBy(reactions.createdAt);
    return result;
  }
}

export const storage = new DbStorage();
