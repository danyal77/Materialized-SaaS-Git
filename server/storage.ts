import { 
  type User, type InsertUser,
  type Video, type InsertVideo,
  type Product, type InsertProduct,
  type VideoProduct, type InsertVideoProduct,
  type Affiliate, type InsertAffiliate,
  type Sale, type InsertSale,
  type Analytics, type InsertAnalytics,
  type SubscriptionPlan, type InsertSubscriptionPlan,
  type MediaLibraryEntry, type InsertMediaLibraryEntry,
  type Publisher, type InsertPublisher,
  type MediaLibraryAnalytics, type InsertMediaLibraryAnalytics
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  updateUserSubscription(id: string, stripeCustomerId: string, stripeSubscriptionId: string, tier: string, status: string, endsAt: Date): Promise<User | undefined>;

  // Subscription Plans
  getSubscriptionPlans(): Promise<SubscriptionPlan[]>;
  getSubscriptionPlansByUserType(userType: string): Promise<SubscriptionPlan[]>;
  createSubscriptionPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan>;

  // Videos
  getVideo(id: string): Promise<Video | undefined>;
  getVideosByUserId(userId: string): Promise<Video[]>;
  createVideo(video: InsertVideo & { userId: string }): Promise<Video>;
  updateVideo(id: string, updates: Partial<Video>): Promise<Video | undefined>;
  deleteVideo(id: string): Promise<boolean>;

  // Products
  getProduct(id: string): Promise<Product | undefined>;
  getProductsByUserId(userId: string): Promise<Product[]>;
  createProduct(product: InsertProduct & { userId: string }): Promise<Product>;
  updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;

  // Video Products (overlays)
  getVideoProducts(videoId: string): Promise<VideoProduct[]>;
  createVideoProduct(videoProduct: InsertVideoProduct): Promise<VideoProduct>;
  updateVideoProduct(id: string, updates: Partial<VideoProduct>): Promise<VideoProduct | undefined>;
  deleteVideoProduct(id: string): Promise<boolean>;

  // Affiliates
  getAffiliate(id: string): Promise<Affiliate | undefined>;
  getAffiliatesByUserId(userId: string): Promise<Affiliate[]>;
  createAffiliate(affiliate: InsertAffiliate & { userId: string }): Promise<Affiliate>;
  updateAffiliate(id: string, updates: Partial<Affiliate>): Promise<Affiliate | undefined>;

  // Sales
  getSale(id: string): Promise<Sale | undefined>;
  getSalesByVideoId(videoId: string): Promise<Sale[]>;
  createSale(sale: InsertSale): Promise<Sale>;

  // Analytics
  createAnalyticsEvent(analytics: InsertAnalytics): Promise<Analytics>;
  getAnalyticsByVideoId(videoId: string): Promise<Analytics[]>;
  getAnalyticsByDateRange(startDate: Date, endDate: Date): Promise<Analytics[]>;

  // Media Library
  getMediaLibraryEntries(): Promise<MediaLibraryEntry[]>;
  getMediaLibraryEntry(id: string): Promise<MediaLibraryEntry | undefined>;
  createMediaLibraryEntry(entry: InsertMediaLibraryEntry & { userId: string }): Promise<MediaLibraryEntry>;
  updateMediaLibraryEntry(id: string, entry: Partial<MediaLibraryEntry>): Promise<MediaLibraryEntry | undefined>;
  deleteMediaLibraryEntry(id: string): Promise<boolean>;
  getActiveHighlightedEntries(): Promise<MediaLibraryEntry[]>;

  // Publishers
  getPublishers(): Promise<Publisher[]>;
  getPublisher(id: string): Promise<Publisher | undefined>;
  createPublisher(publisher: InsertPublisher): Promise<Publisher>;
  updatePublisher(id: string, publisher: Partial<Publisher>): Promise<Publisher | undefined>;

  // Media Library Analytics
  trackMediaLibraryEvent(analytics: InsertMediaLibraryAnalytics): Promise<MediaLibraryAnalytics>;
  getMediaLibraryAnalytics(entryId: string): Promise<MediaLibraryAnalytics[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private videos: Map<string, Video> = new Map();
  private products: Map<string, Product> = new Map();
  private videoProducts: Map<string, VideoProduct> = new Map();
  private affiliates: Map<string, Affiliate> = new Map();
  private sales: Map<string, Sale> = new Map();
  private analytics: Map<string, Analytics> = new Map();
  private subscriptionPlans: Map<string, SubscriptionPlan> = new Map();
  private mediaLibraryEntries: Map<string, MediaLibraryEntry> = new Map();
  private publishers: Map<string, Publisher> = new Map();
  private mediaLibraryAnalytics: Map<string, MediaLibraryAnalytics> = new Map();

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      subscriptionTier: null,
      subscriptionStatus: "inactive",
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      subscriptionEndsAt: null,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async updateUserSubscription(id: string, stripeCustomerId: string, stripeSubscriptionId: string, tier: string, status: string, endsAt: Date): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { 
      ...user, 
      stripeCustomerId,
      stripeSubscriptionId,
      subscriptionTier: tier,
      subscriptionStatus: status,
      subscriptionEndsAt: endsAt
    };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Subscription Plans
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    return Array.from(this.subscriptionPlans.values()).filter(plan => plan.isActive);
  }

  async getSubscriptionPlansByUserType(userType: string): Promise<SubscriptionPlan[]> {
    return Array.from(this.subscriptionPlans.values()).filter(plan => 
      plan.userType === userType && plan.isActive
    );
  }

  async createSubscriptionPlan(planData: InsertSubscriptionPlan): Promise<SubscriptionPlan> {
    const id = randomUUID();
    const plan: SubscriptionPlan = {
      ...planData,
      id,
      isActive: true,
      createdAt: new Date()
    };
    this.subscriptionPlans.set(id, plan);
    return plan;
  }

  // Initialize default subscription plans
  constructor() {
    this.initializeDefaultPlans();
  }

  private initializeDefaultPlans() {
    // Brand/Retailer Plans
    const brandBasic: SubscriptionPlan = {
      id: randomUUID(),
      name: "Brand Basic",
      userType: "brand",
      tier: "basic",
      price: "29.99",
      billingCycle: "monthly",
      stripePriceId: null,
      features: [
        "Up to 10 videos",
        "Basic analytics",
        "100 products",
        "Standard carousel customization",
        "Email support"
      ],
      isActive: true,
      createdAt: new Date()
    };

    const brandPremium: SubscriptionPlan = {
      id: randomUUID(),
      name: "Brand Premium",
      userType: "brand",
      tier: "premium",
      price: "79.99",
      billingCycle: "monthly",
      stripePriceId: null,
      features: [
        "Unlimited videos",
        "Advanced analytics & reporting",
        "Unlimited products",
        "Full carousel customization",
        "Affiliate management",
        "Priority support",
        "Custom branding"
      ],
      isActive: true,
      createdAt: new Date()
    };

    const brandEnterprise: SubscriptionPlan = {
      id: randomUUID(),
      name: "Brand Enterprise",
      userType: "brand",
      tier: "enterprise",
      price: "199.99",
      billingCycle: "monthly",
      stripePriceId: null,
      features: [
        "Everything in Premium",
        "API access",
        "White-label solution",
        "Multi-user accounts",
        "Advanced integrations",
        "Dedicated account manager",
        "Custom development"
      ],
      isActive: true,
      createdAt: new Date()
    };

    // Creator/Filmmaker Plans
    const creatorBasic: SubscriptionPlan = {
      id: randomUUID(),
      name: "Creator Basic",
      userType: "creator",
      tier: "basic",
      price: "19.99",
      billingCycle: "monthly",
      stripePriceId: null,
      features: [
        "Up to 5 videos",
        "Basic analytics",
        "Basic carousel customization",
        "Email support"
      ],
      isActive: true,
      createdAt: new Date()
    };

    const creatorPremium: SubscriptionPlan = {
      id: randomUUID(),
      name: "Creator Premium",
      userType: "creator",
      tier: "premium",
      price: "49.99",
      billingCycle: "monthly",
      stripePriceId: null,
      features: [
        "Unlimited videos",
        "Advanced analytics",
        "Full carousel customization",
        "Revenue tracking",
        "Priority support"
      ],
      isActive: true,
      createdAt: new Date()
    };

    // Set default plans
    this.subscriptionPlans.set(brandBasic.id, brandBasic);
    this.subscriptionPlans.set(brandPremium.id, brandPremium);
    this.subscriptionPlans.set(brandEnterprise.id, brandEnterprise);
    this.subscriptionPlans.set(creatorBasic.id, creatorBasic);
    this.subscriptionPlans.set(creatorPremium.id, creatorPremium);
  }

  // Videos
  async getVideo(id: string): Promise<Video | undefined> {
    return this.videos.get(id);
  }

  async getVideosByUserId(userId: string): Promise<Video[]> {
    return Array.from(this.videos.values()).filter(video => video.userId === userId);
  }

  async createVideo(video: InsertVideo & { userId: string }): Promise<Video> {
    const id = randomUUID();
    const newVideo: Video = {
      ...video,
      id,
      status: "processing",
      views: 0,
      aiAnalysis: null,
      duration: null,
      thumbnailPath: null,
      carouselConfig: null,
      createdAt: new Date()
    };
    this.videos.set(id, newVideo);
    return newVideo;
  }

  async updateVideo(id: string, updates: Partial<Video>): Promise<Video | undefined> {
    const video = this.videos.get(id);
    if (!video) return undefined;
    
    const updatedVideo = { ...video, ...updates };
    this.videos.set(id, updatedVideo);
    return updatedVideo;
  }

  async deleteVideo(id: string): Promise<boolean> {
    return this.videos.delete(id);
  }

  // Products
  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async getProductsByUserId(userId: string): Promise<Product[]> {
    return Array.from(this.products.values()).filter(product => product.userId === userId);
  }

  async createProduct(product: InsertProduct & { userId: string }): Promise<Product> {
    const id = randomUUID();
    const newProduct: Product = {
      ...product,
      id,
      isActive: true,
      externalId: null,
      createdAt: new Date()
    };
    this.products.set(id, newProduct);
    return newProduct;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;
    
    const updatedProduct = { ...product, ...updates };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }

  // Video Products
  async getVideoProducts(videoId: string): Promise<VideoProduct[]> {
    return Array.from(this.videoProducts.values()).filter(vp => vp.videoId === videoId);
  }

  async createVideoProduct(videoProduct: InsertVideoProduct): Promise<VideoProduct> {
    const id = randomUUID();
    const newVideoProduct: VideoProduct = {
      ...videoProduct,
      id,
      clicks: 0
    };
    this.videoProducts.set(id, newVideoProduct);
    return newVideoProduct;
  }

  async updateVideoProduct(id: string, updates: Partial<VideoProduct>): Promise<VideoProduct | undefined> {
    const videoProduct = this.videoProducts.get(id);
    if (!videoProduct) return undefined;
    
    const updatedVideoProduct = { ...videoProduct, ...updates };
    this.videoProducts.set(id, updatedVideoProduct);
    return updatedVideoProduct;
  }

  async deleteVideoProduct(id: string): Promise<boolean> {
    return this.videoProducts.delete(id);
  }

  // Affiliates
  async getAffiliate(id: string): Promise<Affiliate | undefined> {
    return this.affiliates.get(id);
  }

  async getAffiliatesByUserId(userId: string): Promise<Affiliate[]> {
    return Array.from(this.affiliates.values()).filter(affiliate => affiliate.userId === userId);
  }

  async createAffiliate(affiliate: InsertAffiliate & { userId: string }): Promise<Affiliate> {
    const id = randomUUID();
    const newAffiliate: Affiliate = {
      ...affiliate,
      id,
      totalSales: "0",
      totalCommission: "0",
      isActive: true,
      createdAt: new Date()
    };
    this.affiliates.set(id, newAffiliate);
    return newAffiliate;
  }

  async updateAffiliate(id: string, updates: Partial<Affiliate>): Promise<Affiliate | undefined> {
    const affiliate = this.affiliates.get(id);
    if (!affiliate) return undefined;
    
    const updatedAffiliate = { ...affiliate, ...updates };
    this.affiliates.set(id, updatedAffiliate);
    return updatedAffiliate;
  }

  // Sales
  async getSale(id: string): Promise<Sale | undefined> {
    return this.sales.get(id);
  }

  async getSalesByVideoId(videoId: string): Promise<Sale[]> {
    return Array.from(this.sales.values()).filter(sale => sale.videoId === videoId);
  }

  async createSale(sale: InsertSale): Promise<Sale> {
    const id = randomUUID();
    const newSale: Sale = {
      ...sale,
      id,
      createdAt: new Date()
    };
    this.sales.set(id, newSale);
    return newSale;
  }

  // Analytics
  async createAnalyticsEvent(analytics: InsertAnalytics): Promise<Analytics> {
    const id = randomUUID();
    const newAnalytics: Analytics = {
      ...analytics,
      id,
      createdAt: new Date()
    };
    this.analytics.set(id, newAnalytics);
    return newAnalytics;
  }

  async getAnalyticsByVideoId(videoId: string): Promise<Analytics[]> {
    return Array.from(this.analytics.values()).filter(a => a.videoId === videoId);
  }

  async getAnalyticsByDateRange(startDate: Date, endDate: Date): Promise<Analytics[]> {
    return Array.from(this.analytics.values()).filter(a => 
      a.createdAt >= startDate && a.createdAt <= endDate
    );
  }

  // Media Library methods
  async getMediaLibraryEntries(): Promise<MediaLibraryEntry[]> {
    return Array.from(this.mediaLibraryEntries.values());
  }

  async getMediaLibraryEntry(id: string): Promise<MediaLibraryEntry | undefined> {
    return this.mediaLibraryEntries.get(id);
  }

  async createMediaLibraryEntry(entry: InsertMediaLibraryEntry & { userId: string }): Promise<MediaLibraryEntry> {
    const id = randomUUID();
    const now = new Date();
    
    // Calculate total fee
    let totalFee = parseFloat(entry.baseFee || "75.00");
    if (entry.highlightDuration === 6) {
      totalFee += 150.00;
    } else if (entry.highlightDuration === 24) {
      totalFee += 350.00;
    }

    const newEntry: MediaLibraryEntry = {
      id,
      videoId: entry.videoId,
      userId: entry.userId,
      isActive: true,
      baseFee: entry.baseFee || "75.00",
      highlightDuration: entry.highlightDuration || 0,
      highlightFee: entry.highlightDuration === 6 ? "150.00" : entry.highlightDuration === 24 ? "350.00" : "0.00",
      totalFee: totalFee.toFixed(2),
      isPaid: false,
      highlightStartsAt: null,
      highlightEndsAt: null,
      views: 0,
      clicks: 0,
      conversions: 0,
      revenue: "0.00",
      createdAt: now,
      updatedAt: now,
    };

    this.mediaLibraryEntries.set(id, newEntry);
    return newEntry;
  }

  async updateMediaLibraryEntry(id: string, entry: Partial<MediaLibraryEntry>): Promise<MediaLibraryEntry | undefined> {
    const existing = this.mediaLibraryEntries.get(id);
    if (!existing) return undefined;

    const updated = { ...existing, ...entry, updatedAt: new Date() };
    this.mediaLibraryEntries.set(id, updated);
    return updated;
  }

  async deleteMediaLibraryEntry(id: string): Promise<boolean> {
    return this.mediaLibraryEntries.delete(id);
  }

  async getActiveHighlightedEntries(): Promise<MediaLibraryEntry[]> {
    const now = new Date();
    return Array.from(this.mediaLibraryEntries.values()).filter(entry => 
      entry.isActive && 
      entry.isPaid && 
      entry.highlightStartsAt && 
      entry.highlightEndsAt &&
      now >= entry.highlightStartsAt && 
      now <= entry.highlightEndsAt
    );
  }

  // Publishers methods
  async getPublishers(): Promise<Publisher[]> {
    return Array.from(this.publishers.values());
  }

  async getPublisher(id: string): Promise<Publisher | undefined> {
    return this.publishers.get(id);
  }

  async createPublisher(publisher: InsertPublisher): Promise<Publisher> {
    const id = randomUUID();
    const now = new Date();
    
    const newPublisher: Publisher = {
      id,
      name: publisher.name,
      email: publisher.email,
      website: publisher.website || null,
      affiliateId: publisher.affiliateId || null,
      apiKey: randomUUID(),
      isActive: true,
      totalViews: 0,
      totalClicks: 0,
      totalRevenue: "0.00",
      commissionRate: publisher.commissionRate || "0.10",
      createdAt: now,
      updatedAt: now,
    };

    this.publishers.set(id, newPublisher);
    return newPublisher;
  }

  async updatePublisher(id: string, publisher: Partial<Publisher>): Promise<Publisher | undefined> {
    const existing = this.publishers.get(id);
    if (!existing) return undefined;

    const updated = { ...existing, ...publisher, updatedAt: new Date() };
    this.publishers.set(id, updated);
    return updated;
  }

  // Media Library Analytics methods
  async trackMediaLibraryEvent(analytics: InsertMediaLibraryAnalytics): Promise<MediaLibraryAnalytics> {
    const id = randomUUID();
    
    const newAnalytics: MediaLibraryAnalytics = {
      id,
      entryId: analytics.entryId,
      publisherId: analytics.publisherId || null,
      eventType: analytics.eventType,
      metadata: analytics.metadata || null,
      ipAddress: analytics.ipAddress || null,
      userAgent: analytics.userAgent || null,
      referrer: analytics.referrer || null,
      timestamp: new Date(),
    };

    this.mediaLibraryAnalytics.set(id, newAnalytics);
    return newAnalytics;
  }

  async getMediaLibraryAnalytics(entryId: string): Promise<MediaLibraryAnalytics[]> {
    return Array.from(this.mediaLibraryAnalytics.values()).filter(analytics => 
      analytics.entryId === entryId
    );
  }
}

export const storage = new MemStorage();
