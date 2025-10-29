import { type User, type InsertUser, type OrgProfile, type InsertOrgProfile, type RepProfile, type InsertRepProfile, type HeroSlide, type Opportunity, type InsertOpportunity, type Recognition, type OrgHighlight } from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  verifyPassword(username: string, password: string): Promise<User | null>;
  
  // Org profile management
  getOrgProfile(userId: string): Promise<OrgProfile | undefined>;
  createOrgProfile(profile: InsertOrgProfile): Promise<OrgProfile>;
  
  // Rep profile management
  getRepProfile(userId: string): Promise<RepProfile | undefined>;
  createRepProfile(profile: InsertRepProfile): Promise<RepProfile>;
  updateRepProfile(userId: string, profile: Partial<InsertRepProfile>): Promise<RepProfile>;
  
  // Data retrieval
  getHeroSlides(): Promise<HeroSlide[]>;
  getOpportunities(): Promise<Opportunity[]>;
  getOpportunitiesByOrg(orgUserId: string): Promise<Opportunity[]>;
  createOpportunity(opportunity: InsertOpportunity): Promise<Opportunity>;
  getRecognitions(): Promise<Recognition[]>;
  getOrgHighlights(): Promise<OrgHighlight[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private orgProfiles: Map<string, OrgProfile>;
  private repProfiles: Map<string, RepProfile>;
  private heroSlides!: HeroSlide[];
  private opportunities: Opportunity[];
  private recognitions!: Recognition[];
  private orgHighlights!: OrgHighlight[];

  constructor() {
    this.users = new Map();
    this.orgProfiles = new Map();
    this.repProfiles = new Map();
    this.opportunities = [];
    this.initializeData();
  }

  private initializeData() {
    // Initialize test org account
    const testOrgPasswordHash = bcrypt.hashSync("password123", 10);
    const testOrgId = randomUUID();
    const testOrg: User = {
      id: testOrgId,
      username: "testorg",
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
      accentColor: "#FF5F1F",
    };
    this.orgProfiles.set(testOrgProfileId, testOrgProfile);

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
      },
      {
        id: randomUUID(),
        orgUserId: null,
        orgName: "VIVINT",
        orgLogo: "V",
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
      },
      {
        id: randomUUID(),
        orgUserId: null,
        orgName: "ADT",
        orgLogo: "A",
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

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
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
    const profile: OrgProfile = { ...insertProfile, id };
    this.orgProfiles.set(id, profile);
    return profile;
  }

  async getRepProfile(userId: string): Promise<RepProfile | undefined> {
    return Array.from(this.repProfiles.values()).find(
      (profile) => profile.userId === userId
    );
  }

  async createRepProfile(insertProfile: InsertRepProfile): Promise<RepProfile> {
    const id = randomUUID();
    const profile: RepProfile = { 
      ...insertProfile, 
      id,
      photoUrl: insertProfile.photoUrl || null,
      videoUrl: insertProfile.videoUrl || null,
      yearsExperience: insertProfile.yearsExperience || null,
      accomplishments: insertProfile.accomplishments || null,
      industries: insertProfile.industries || null,
      preferredLocations: insertProfile.preferredLocations || null,
      culturePreferences: insertProfile.culturePreferences || null,
      compensationPreferences: insertProfile.compensationPreferences || null,
    };
    this.repProfiles.set(id, profile);
    return profile;
  }

  async updateRepProfile(userId: string, updates: Partial<InsertRepProfile>): Promise<RepProfile> {
    const existingProfile = await this.getRepProfile(userId);
    if (!existingProfile) {
      throw new Error("Rep profile not found");
    }
    const updatedProfile: RepProfile = { ...existingProfile, ...updates };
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
    const opportunity: Opportunity = { ...insertOpportunity, id };
    this.opportunities.push(opportunity);
    return opportunity;
  }

  async getRecognitions(): Promise<Recognition[]> {
    return [...this.recognitions];
  }

  async getOrgHighlights(): Promise<OrgHighlight[]> {
    return [...this.orgHighlights];
  }
}

export const storage = new MemStorage();
