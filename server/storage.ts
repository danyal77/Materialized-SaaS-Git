import { 
  type User, type InsertUser, type UpsertUser,
  type Video, type InsertVideo,
  type Product, type InsertProduct,
  type ExternalProduct, type InsertExternalProduct,
  type VideoProduct, type InsertVideoProduct,
  type Affiliate, type InsertAffiliate,
  type Sale, type InsertSale,
  type Analytics, type InsertAnalytics,
  type SubscriptionPlan, type InsertSubscriptionPlan,
  type MediaLibraryEntry, type InsertMediaLibraryEntry,
  type Publisher, type InsertPublisher,
  type MediaLibraryAnalytics, type InsertMediaLibraryAnalytics,
  type Charity, type InsertCharity,
  type UserCharityCommitment, type InsertUserCharityCommitment,
  type CharityDonation, type InsertCharityDonation,
  type DistributionPlatform, type InsertDistributionPlatform,
  type VideoDistribution, type InsertVideoDistribution,
  type SyndicationAnalytics, type InsertSyndicationAnalytics,
  type ProductUrl, type InsertProductUrl,
  type UserCommissionTracking, type InsertUserCommissionTracking,
  type BrandCommissionSettings, type InsertBrandCommissionSettings,
  type BrandAffiliateRelationship, type InsertBrandAffiliateRelationship,
  type Referral, type InsertReferral,
  type WebhookEvent, type InsertWebhookEvent,
  type UpdateUserProfile,
  type Playlist, type InsertPlaylist,
  type PlaylistVideo, type InsertPlaylistVideo,
  // New referral rewards types
  type ReferralEvent, type InsertReferralEvent,
  type ReferralReward, type InsertReferralReward,
  type ReferralPayout, type InsertReferralPayout,
  type ReferralRewardConfig, type InsertReferralRewardConfig,
  // Event fingerprints for deduplication
  type EventFingerprint, type InsertEventFingerprint,
  // Embed domain allowlist for security
  type EmbedDomainAllowlist, type InsertEmbedDomainAllowlist, type UpdateEmbedDomainAllowlist,
  // Career submissions for CRM
  type CareerSubmission, type InsertCareerSubmission, type UpdateCareerSubmission,
  // Password reset tokens
  type PasswordResetToken, type InsertPasswordResetToken,
  // Carousel settings
  type GlobalCarouselSettings, type InsertGlobalCarouselSettings, type CarouselConfig
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import { 
  generateUserTrackingFields, 
  generateUserCommissionTracking,
  ServerUserTrackingUpdate,
  ServerUserMonetaryUpdate
} from "./userTracking";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  updateUserSubscription(id: string, stripeCustomerId: string, stripeSubscriptionId: string, tier: string, status: string, endsAt: Date): Promise<User | undefined>;
  updateUserProfile(id: string, profile: UpdateUserProfile): Promise<User | undefined>;
  updateUserPassword(email: string, hashedPassword: string): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  getCRMAnalytics(): Promise<any>;
  // MANDATORY for Replit Auth - upsertUser method
  upsertUser(user: UpsertUser): Promise<User>;

  // Password Reset
  createPasswordResetToken(token: InsertPasswordResetToken): Promise<PasswordResetToken>;
  getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined>;
  markPasswordResetTokenUsed(token: string): Promise<PasswordResetToken | undefined>;

  // Subscription Plans
  getSubscriptionPlans(): Promise<SubscriptionPlan[]>;
  getSubscriptionPlansByUserType(userType: string): Promise<SubscriptionPlan[]>;
  createSubscriptionPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan>;

  // Videos
  getVideo(id: string): Promise<Video | undefined>;
  getVideosByUserId(userId: string, filters?: {
    hashtags?: string[];
    search?: string;
    category?: string;
    limit?: number;
  }): Promise<Video[]>;
  createVideo(video: InsertVideo & { userId: string }): Promise<Video>;
  updateVideo(id: string, updates: Partial<Video>): Promise<Video | undefined>;
  deleteVideo(id: string): Promise<boolean>;
  
  // Hashtag-based search and discovery
  searchVideos(userId: string, options: {
    query?: string;
    hashtags?: string[];
    category?: string;
    limit?: number;
    offset?: number;
  }): Promise<Video[]>;
  
  getHashtagSuggestions(userId: string, options: {
    query?: string;
    limit?: number;
  }): Promise<string[]>;
  
  getTrendingHashtags(userId: string, options: {
    limit?: number;
    timeframe?: string;
  }): Promise<Array<{ hashtag: string; count: number; trend: string }>>;
  
  searchGlobalVideos(options: {
    query?: string;
    hashtags?: string[];
    category?: string;
    limit?: number;
    offset?: number;
  }): Promise<Video[]>;

  // Products
  getProduct(id: string): Promise<Product | undefined>;
  getProductsByUserId(userId: string): Promise<Product[]>;
  createProduct(product: InsertProduct & { userId: string }): Promise<Product>;
  updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;

  // External Products
  getExternalProduct(id: string): Promise<ExternalProduct | undefined>;
  getExternalProductsByUserId(userId: string): Promise<ExternalProduct[]>;
  createExternalProduct(externalProduct: InsertExternalProduct & { userId: string }): Promise<ExternalProduct>;
  updateExternalProduct(id: string, updates: Partial<ExternalProduct>): Promise<ExternalProduct | undefined>;
  deleteExternalProduct(id: string): Promise<boolean>;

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
  deleteAffiliate(id: string): Promise<boolean>;

  // Sales
  getSale(id: string): Promise<Sale | undefined>;
  getSalesByVideoId(videoId: string): Promise<Sale[]>;
  createSale(sale: InsertSale): Promise<Sale>;

  // Analytics
  createAnalyticsEvent(analytics: InsertAnalytics): Promise<Analytics>;
  getAnalyticsByVideoId(videoId: string): Promise<Analytics[]>;
  getAnalyticsByDateRange(startDate: Date, endDate: Date): Promise<Analytics[]>;
  getVideoPerformanceByTimeRange(timeRange: "hour" | "day" | "week" | "month", videoId?: string): Promise<any[]>;
  getMostPopularProducts(videoId: string, type: "clicks" | "sales"): Promise<any[]>;
  getTopPerformingVideos(timeRange: "hour" | "day" | "week" | "month", limit?: number): Promise<any[]>;
  
  // User-specific analytics and video methods needed by routes
  getUserVideos(userId: string): Promise<Video[]>;
  getAnalyticsForUser(userId: string, options?: {
    eventType?: string;
    dateFrom?: Date;
    dateTo?: Date;
    limit?: number;
    offset?: number;
  }): Promise<Analytics[]>;
  getUserReferrals(userId: string): Promise<Referral[]>;

  // Media Library
  getMediaLibraryEntries(): Promise<MediaLibraryEntry[]>;
  getMediaLibraryEntry(id: string): Promise<MediaLibraryEntry | undefined>;
  createMediaLibraryEntry(entry: InsertMediaLibraryEntry & { userId: string }): Promise<MediaLibraryEntry>;
  updateMediaLibraryEntry(id: string, entry: Partial<MediaLibraryEntry>): Promise<MediaLibraryEntry | undefined>;
  deleteMediaLibraryEntry(id: string): Promise<boolean>;
  getActiveHighlightedEntries(): Promise<MediaLibraryEntry[]>;

  // Charity System
  getCharities(): Promise<Charity[]>;
  getCharity(id: string): Promise<Charity | undefined>;
  searchCharities(query?: string, category?: string, location?: string): Promise<Charity[]>;
  createCharity(charity: InsertCharity): Promise<Charity>;
  getUserCharityCommitment(userId: string): Promise<UserCharityCommitment | undefined>;
  setUserCharityCommitment(commitment: InsertUserCharityCommitment): Promise<UserCharityCommitment>;
  updateUserCharityCommitment(userId: string, updates: Partial<UserCharityCommitment>): Promise<UserCharityCommitment | undefined>;
  removeUserCharityCommitment(userId: string): Promise<boolean>;
  createCharityDonation(donation: InsertCharityDonation): Promise<CharityDonation>;
  getUserCharityDonations(userId: string): Promise<CharityDonation[]>;
  getTotalCharityContributions(userId: string): Promise<number>;

  // Publishers
  getPublishers(): Promise<Publisher[]>;
  getPublisher(id: string): Promise<Publisher | undefined>;
  createPublisher(publisher: InsertPublisher): Promise<Publisher>;
  updatePublisher(id: string, publisher: Partial<Publisher>): Promise<Publisher | undefined>;

  // Media Library Analytics
  trackMediaLibraryEvent(analytics: InsertMediaLibraryAnalytics): Promise<MediaLibraryAnalytics>;
  getMediaLibraryAnalytics(entryId: string): Promise<MediaLibraryAnalytics[]>;

  // Video Distribution and Syndication
  getDistributionPlatforms(userId: string): Promise<DistributionPlatform[]>;
  getDistributionPlatform(id: string): Promise<DistributionPlatform | undefined>;
  createDistributionPlatform(platform: InsertDistributionPlatform & { userId: string }): Promise<DistributionPlatform>;
  updateDistributionPlatform(id: string, updates: Partial<DistributionPlatform>): Promise<DistributionPlatform | undefined>;
  deleteDistributionPlatform(id: string): Promise<boolean>;
  
  getVideoDistributions(videoId: string): Promise<VideoDistribution[]>;
  createVideoDistribution(distribution: InsertVideoDistribution): Promise<VideoDistribution>;
  updateVideoDistribution(id: string, updates: Partial<VideoDistribution>): Promise<VideoDistribution | undefined>;
  deleteVideoDistribution(id: string): Promise<boolean>;
  
  getSyndicationAnalytics(videoDistributionId: string): Promise<SyndicationAnalytics[]>;
  createSyndicationAnalytics(analytics: InsertSyndicationAnalytics): Promise<SyndicationAnalytics>;
  getSyndicationPerformance(userId: string, timeRange: "day" | "week" | "month"): Promise<any[]>;

  // Product URLs and UTM Tracking
  getProductUrls(productId: string, userId?: string): Promise<ProductUrl[]>;
  getProductUrl(id: string): Promise<ProductUrl | undefined>;
  createProductUrl(productUrl: InsertProductUrl): Promise<ProductUrl>;
  updateProductUrl(id: string, updates: Partial<ProductUrl>): Promise<ProductUrl | undefined>;
  deleteProductUrl(id: string): Promise<boolean>;
  updateProductUrlStats(id: string, clicks: number, conversions: number, revenue: string): Promise<ProductUrl | undefined>;
  
  // User Commission Tracking
  getUserCommissionTracking(userId: string): Promise<UserCommissionTracking | undefined>;
  getUserCommissionTrackingByUtmSource(utmSource: string): Promise<UserCommissionTracking | undefined>;
  createUserCommissionTracking(tracking: InsertUserCommissionTracking): Promise<UserCommissionTracking>;
  updateUserCommissionTracking(userId: string, updates: Partial<UserCommissionTracking>): Promise<UserCommissionTracking | undefined>;
  updateCommissionStats(userId: string, clicks: number, conversions: number, revenue: string, commission: string): Promise<UserCommissionTracking | undefined>;
  
  // UTM Attribution and Lookup
  resolveUserFromUtmSource(utmSource: string): Promise<{ userId: string; commissionRate: string } | null>;
  
  // Brand Commission Management
  getBrandCommissionSettings(brandUserId: string): Promise<BrandCommissionSettings | undefined>;
  createBrandCommissionSettings(settings: InsertBrandCommissionSettings): Promise<BrandCommissionSettings>;
  updateBrandCommissionSettings(brandUserId: string, updates: Partial<BrandCommissionSettings>): Promise<BrandCommissionSettings | undefined>;
  deleteBrandCommissionSettings(brandUserId: string): Promise<boolean>;
  
  // Brand Affiliate Relationships
  getBrandAffiliateRelationships(brandUserId: string, filters?: {
    affiliateType?: "creator" | "publisher";
    relationshipStatus?: "pending" | "active" | "inactive" | "terminated";
    limit?: number;
    offset?: number;
  }): Promise<BrandAffiliateRelationship[]>;
  getBrandAffiliateRelationship(brandUserId: string, affiliateUserId: string): Promise<BrandAffiliateRelationship | undefined>;
  createBrandAffiliateRelationship(relationship: InsertBrandAffiliateRelationship): Promise<BrandAffiliateRelationship>;
  updateBrandAffiliateRelationship(id: string, updates: Partial<BrandAffiliateRelationship>): Promise<BrandAffiliateRelationship | undefined>;
  deleteBrandAffiliateRelationship(id: string): Promise<boolean>;
  updateBrandAffiliateStats(id: string, salesAmount: string, commissionAmount: string): Promise<BrandAffiliateRelationship | undefined>;
  
  // Commission Rate Resolution for Brand Affiliates
  getEffectiveCommissionRate(brandUserId: string, affiliateUserId: string, affiliateType: "creator" | "publisher"): Promise<number | null>;

  // Referral System
  createReferral(referral: InsertReferral & { referrerUserId: string }): Promise<Referral>;
  getReferralsByReferrer(referrerUserId: string, filters?: {
    status?: "pending" | "subscribed" | "expired";
    limit?: number;
    offset?: number;
  }): Promise<Referral[]>;
  getReferral(id: string): Promise<Referral | undefined>;
  updateReferralStatus(id: string, status: "pending" | "subscribed" | "expired", subscriptionId?: string): Promise<Referral | undefined>;
  getReferralByEmail(referredEmail: string): Promise<Referral | undefined>;
  getReferralByEmailAndReferrer(referrerUserId: string, referredEmail: string): Promise<Referral | undefined>;
  
  // Referral Analytics
  getReferralAnalytics(userId: string): Promise<{
    totalReferrals: number;
    pendingReferrals: number;
    subscribedReferrals: number;
    expiredReferrals: number;
    totalDiscountEarned: string;
    conversionRate: number;
    monthlyTrends: Array<{
      month: string;
      referrals: number;
      conversions: number;
      discountEarned: string;
    }>;
    recentActivity: Referral[];
  }>;
  
  // Referral Conversion Processing
  processReferralConversion(referralId: string, subscriptionData: {
    subscriptionId: string;
    subscriptionTier: string;
    subscriptionAmount: string;
    stripeDiscountId?: string;
    discountAmount?: string;
  }): Promise<{
    referral: Referral;
    discountAmount: string;
    discountPercentage: number;
  } | null>;

  // Webhook Event Tracking for idempotency
  createWebhookEvent(event: InsertWebhookEvent): Promise<WebhookEvent>;
  getWebhookEvent(stripeEventId: string): Promise<WebhookEvent | undefined>;
  markWebhookEventProcessed(stripeEventId: string, result: "success" | "error" | "skipped", errorMessage?: string): Promise<WebhookEvent | undefined>;
  isWebhookEventProcessed(stripeEventId: string): Promise<boolean>;

  // Playlist Management
  getPlaylists(userId: string): Promise<Playlist[]>;
  getPlaylistById(id: string): Promise<Playlist | undefined>;
  createPlaylist(playlist: InsertPlaylist & { userId: string }): Promise<Playlist>;
  updatePlaylist(id: string, updates: Partial<Playlist>): Promise<Playlist | undefined>;
  deletePlaylist(id: string): Promise<boolean>;
  
  // Playlist Video Management
  getPlaylistVideos(playlistId: string): Promise<Array<PlaylistVideo & { video: Video }>>;
  addVideoToPlaylist(playlistVideo: InsertPlaylistVideo): Promise<PlaylistVideo>;
  removeVideoFromPlaylist(playlistId: string, videoId: string): Promise<boolean>;

  // =====================================================
  // REFERRAL REWARDS TRACKING
  // =====================================================

  // Referral Event Management
  createReferralEvent(event: InsertReferralEvent): Promise<ReferralEvent>;
  getReferralEvent(id: string): Promise<ReferralEvent | undefined>;
  getReferralEventsByUser(userId: string, options?: {
    eventType?: string;
    dateFrom?: Date;
    dateTo?: Date;
    limit?: number;
    offset?: number;
  }): Promise<ReferralEvent[]>;
  getRecentReferralEvents(userId: string, timeframeMs: number): Promise<ReferralEvent[]>;
  getUserReferralEventStats(userId: string, startDate: Date, endDate: Date): Promise<{
    eventCount: number;
    rewardTotal: number;
    lastEventTime?: Date;
  }>;

  // Referral Reward Management
  createReferralReward(reward: InsertReferralReward): Promise<ReferralReward>;
  getReferralReward(id: string): Promise<ReferralReward | undefined>;
  getReferralRewardsByUser(userId: string, options?: {
    status?: string;
    rewardType?: string;
    dateFrom?: Date;
    dateTo?: Date;
    limit?: number;
    offset?: number;
  }): Promise<ReferralReward[]>;
  updateReferralRewardStatus(id: string, status: string, metadata?: Record<string, any>): Promise<ReferralReward | undefined>;

  // Referral Payout Management
  createReferralPayout(payout: InsertReferralPayout): Promise<ReferralPayout>;
  getReferralPayout(id: string): Promise<ReferralPayout | undefined>;
  getReferralPayoutsByUser(userId: string, options?: {
    status?: string;
    dateFrom?: Date;
    dateTo?: Date;
    limit?: number;
  }): Promise<ReferralPayout[]>;
  updateReferralPayoutStatus(id: string, status: string, metadata?: Record<string, any>): Promise<ReferralPayout | undefined>;

  // Referral Reward Configuration
  createReferralRewardConfig(config: InsertReferralRewardConfig): Promise<ReferralRewardConfig>;
  getReferralRewardConfig(id: string): Promise<ReferralRewardConfig | undefined>;
  getActiveRewardConfig(userType: string, tierLevel: string): Promise<ReferralRewardConfig | null>;
  updateReferralRewardConfig(id: string, updates: Partial<ReferralRewardConfig>): Promise<ReferralRewardConfig | undefined>;

  // User Balance Management
  updateUserReferralBalance(userId: string, rewardAmount: number): Promise<User | undefined>;
  getUserReferralMetrics(userId: string): Promise<{
    totalEvents: number;
    totalClicks: number;
    totalConversions: number;
    totalRevenue: number;
    conversionRate: number;
    averageRevenuePerClick: number;
  } | null>;

  // Referral Analytics and Reporting
  getReferralAnalyticsByUser(userId: string, options: {
    groupBy: 'day' | 'week' | 'month' | 'video' | 'event_type';
    dateFrom?: Date;
    dateTo?: Date;
    limit?: number;
  }): Promise<Array<{
    period: string;
    eventCount: number;
    rewardAmount: number;
    eventType?: string;
    videoId?: string;
  }>>;
  getReferralLeaderboard(options: {
    userType?: string;
    timeframe: 'day' | 'week' | 'month' | 'all';
    metric: 'events' | 'rewards' | 'conversions';
    limit?: number;
  }): Promise<Array<{
    userId: string;
    userName: string;
    userType: string;
    totalValue: number;
    rank: number;
  }>>;

  // Event Fingerprints for Deduplication (SECURITY)
  getEventFingerprint(fingerprint: string): Promise<EventFingerprint | undefined>;
  createEventFingerprint(fingerprint: InsertEventFingerprint): Promise<EventFingerprint>;
  cleanupExpiredFingerprints(retentionMs: number): Promise<number>;

  // Embed Domain Allowlist (SECURITY)
  getEmbedDomainAllowlist(userId: string): Promise<EmbedDomainAllowlist[]>;
  createEmbedDomainAllowlist(allowlist: InsertEmbedDomainAllowlist): Promise<EmbedDomainAllowlist>;
  updateEmbedDomainAllowlist(id: string, updates: UpdateEmbedDomainAllowlist): Promise<EmbedDomainAllowlist | undefined>;
  deleteEmbedDomainAllowlist(id: string): Promise<boolean>;
  getAllEmbedDomainAllowlists(): Promise<EmbedDomainAllowlist[]>;

  // Career Submissions (CRM)
  getAllCareerSubmissions(): Promise<CareerSubmission[]>;
  getCareerSubmission(id: string): Promise<CareerSubmission | undefined>;
  createCareerSubmission(submission: InsertCareerSubmission): Promise<CareerSubmission>;
  updateCareerSubmission(id: string, updates: UpdateCareerSubmission): Promise<CareerSubmission | undefined>;
  deleteCareerSubmission(id: string): Promise<boolean>;

  // Carousel Settings
  getGlobalCarouselSettings(userId: string): Promise<GlobalCarouselSettings | undefined>;
  setGlobalCarouselSettings(userId: string, settings: CarouselConfig): Promise<GlobalCarouselSettings>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private videos: Map<string, Video> = new Map();
  private products: Map<string, Product> = new Map();
  private externalProducts: Map<string, ExternalProduct> = new Map();
  private videoProducts: Map<string, VideoProduct> = new Map();
  private affiliates: Map<string, Affiliate> = new Map();
  private sales: Map<string, Sale> = new Map();
  private analytics: Map<string, Analytics> = new Map();
  private subscriptionPlans: Map<string, SubscriptionPlan> = new Map();
  private mediaLibraryEntries: Map<string, MediaLibraryEntry> = new Map();
  private publishers: Map<string, Publisher> = new Map();
  private mediaLibraryAnalytics: Map<string, MediaLibraryAnalytics> = new Map();
  private charities: Map<string, Charity> = new Map();
  private userCharityCommitments: Map<string, UserCharityCommitment> = new Map();
  private charityDonations: Map<string, CharityDonation> = new Map();
  private distributionPlatforms: Map<string, DistributionPlatform> = new Map();
  private videoDistributions: Map<string, VideoDistribution> = new Map();
  private syndicationAnalytics: Map<string, SyndicationAnalytics> = new Map();
  private productUrls: Map<string, ProductUrl> = new Map();
  private userCommissionTracking: Map<string, UserCommissionTracking> = new Map();
  private brandCommissionSettings: Map<string, BrandCommissionSettings> = new Map();
  private brandAffiliateRelationships: Map<string, BrandAffiliateRelationship> = new Map();
  private referrals: Map<string, Referral> = new Map();
  private webhookEvents: Map<string, WebhookEvent> = new Map();
  private playlists: Map<string, Playlist> = new Map();
  private playlistVideos: Map<string, PlaylistVideo> = new Map();
  
  // New referral rewards data structures
  private referralEvents: Map<string, ReferralEvent> = new Map();
  private referralRewards: Map<string, ReferralReward> = new Map();
  private referralPayouts: Map<string, ReferralPayout> = new Map();
  private referralRewardConfigs: Map<string, ReferralRewardConfig> = new Map();
  // Event fingerprints for deduplication (SECURITY)
  private eventFingerprints: Map<string, EventFingerprint> = new Map();
  // Embed domain allowlist for security (SECURITY)
  private embedDomainAllowlists: Map<string, EmbedDomainAllowlist> = new Map();
  // Career submissions for CRM
  private careerSubmissions: Map<string, CareerSubmission> = new Map();
  // Password reset tokens
  private passwordResetTokens: Map<string, PasswordResetToken> = new Map();
  // Global carousel settings
  private globalCarouselSettings: Map<string, GlobalCarouselSettings> = new Map();

  constructor() {
    this.initializeSampleData();
    this.initializeDefaultPlans();
    this.initializeMockAnalyticsData();
    this.initializeDefaultRewardConfigs();
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // For development: Use username as ID for easier access
    const id = insertUser.username || randomUUID();
    const userType = insertUser.userType || "creator";
    
    // Hash password if provided (SECURITY)
    let hashedPassword = insertUser.password ?? null;
    if (insertUser.password) {
      hashedPassword = await bcrypt.hash(insertUser.password, 12);
      console.log(`[PASSWORD HASHING] Hashed password for user ${id}`);
    }
    
    // AUTO-GENERATE tracking fields server-side for security
    const trackingFields = generateUserTrackingFields(id, userType as 'creator' | 'brand' | 'publisher');
    
    const user: User = { 
      ...insertUser, 
      id,
      email: insertUser.email ?? null,
      username: insertUser.username ?? null,
      password: hashedPassword,
      userType,
      subscriptionTier: null,
      subscriptionStatus: "inactive",
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      subscriptionEndsAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      // AUTO-GENERATED tracking fields (SERVER-ONLY)
      referralCode: trackingFields.referralCode,
      affiliateTrackingId: trackingFields.affiliateTrackingId,
      defaultUtmMedium: trackingFields.defaultUtmMedium,
      defaultUtmCampaign: trackingFields.defaultUtmCampaign,
      totalReferralRewards: trackingFields.totalReferralRewards,
      referralRewardsBalance: trackingFields.referralRewardsBalance,
      lastReferralRewardAt: trackingFields.lastReferralRewardAt,
      // Replit Auth fields
      firstName: null,
      lastName: null,
      profileImageUrl: null,
      // CRM Profile defaults
      profileType: null,
      gender: null,
      location: null,
      country: null,
      audienceSize: null,
      monthlyRevenueMedian: null,
      businessName: null,
      industry: null,
      websiteUrl: null,
      socialMediaHandles: null,
      contentCategories: null,
      targetAudience: null,
      primaryGoals: null,
      phoneNumber: null,
      companySize: null,
      yearsInBusiness: null,
      avatarUrl: null,
    };
    
    // Store user
    this.users.set(id, user);
    
    // AUTO-CREATE userCommissionTracking record for commission system
    const commissionTracking = generateUserCommissionTracking(id, userType as 'creator' | 'brand' | 'publisher');
    this.userCommissionTracking.set(id, {
      id: randomUUID(),
      ...commissionTracking,
      totalClicks: 0,
      totalConversions: 0,
      totalRevenue: "0.00",
      totalCommissionEarned: "0.00",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    
    console.log(`[USER CREATION] Auto-generated tracking fields for user ${id}: referralCode=${trackingFields.referralCode}, affiliateTrackingId=${trackingFields.affiliateTrackingId}`);
    
    return user;
  }

  // MANDATORY for Replit Auth - upsertUser method
  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id!);
    
    if (existingUser) {
      // Update existing user with new data (preserve existing tracking fields)
      const updatedUser: User = {
        ...existingUser,
        ...userData,
        updatedAt: new Date(),
      };
      this.users.set(userData.id!, updatedUser);
      return updatedUser;
    } else {
      // Create new user with AUTO-GENERATED tracking fields
      const userId = userData.id!;
      const userType = "creator"; // Default for Replit Auth users
      const trackingFields = generateUserTrackingFields(userId, userType);
      
      const newUser: User = {
        id: userId,
        email: userData.email || null,
        firstName: userData.firstName || null,
        lastName: userData.lastName || null,
        profileImageUrl: userData.profileImageUrl || null,
        // Legacy auth fields (nullable for Replit Auth)
        username: null,
        password: null,
        // Application defaults
        userType,
        subscriptionTier: null,
        subscriptionStatus: "inactive",
        stripeCustomerId: null,
        stripeSubscriptionId: null,
        subscriptionEndsAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        // AUTO-GENERATED tracking fields (SERVER-ONLY)
        referralCode: trackingFields.referralCode,
        affiliateTrackingId: trackingFields.affiliateTrackingId,
        defaultUtmMedium: trackingFields.defaultUtmMedium,
        defaultUtmCampaign: trackingFields.defaultUtmCampaign,
        totalReferralRewards: trackingFields.totalReferralRewards,
        referralRewardsBalance: trackingFields.referralRewardsBalance,
        lastReferralRewardAt: trackingFields.lastReferralRewardAt,
        // CRM Profile defaults
        profileType: null,
        gender: null,
        location: null,
        country: null,
        audienceSize: null,
        monthlyRevenueMedian: null,
        businessName: null,
        industry: null,
        websiteUrl: null,
        socialMediaHandles: null,
        contentCategories: null,
        targetAudience: null,
        primaryGoals: null,
        phoneNumber: null,
        companySize: null,
        yearsInBusiness: null,
        avatarUrl: null,
      };
      
      // Store user
      this.users.set(userId, newUser);
      
      // AUTO-CREATE userCommissionTracking record for commission system
      const commissionTracking = generateUserCommissionTracking(userId, userType);
      this.userCommissionTracking.set(userId, {
        id: randomUUID(),
        ...commissionTracking,
        totalClicks: 0,
        totalConversions: 0,
        totalRevenue: "0.00",
        totalCommissionEarned: "0.00",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      
      console.log(`[REPLIT AUTH USER] Auto-generated tracking fields for user ${userId}: referralCode=${trackingFields.referralCode}`);
      
      return newUser;
    }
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

  async updateUserProfile(id: string, profile: UpdateUserProfile): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...profile };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  async getCRMAnalytics(): Promise<any> {
    const users = Array.from(this.users.values());
    const totalUsers = users.length;
    
    // Profile type segmentation
    const profileTypeSegmentation = users.reduce((acc, user) => {
      const profileType = user.profileType || 'unspecified';
      acc[profileType] = (acc[profileType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Gender segmentation
    const genderSegmentation = users.reduce((acc, user) => {
      const gender = user.gender || 'unspecified';
      acc[gender] = (acc[gender] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Industry segmentation
    const industrySegmentation = users.reduce((acc, user) => {
      const industry = user.industry || 'unspecified';
      acc[industry] = (acc[industry] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Audience size ranges
    const audienceSizeRanges = users.reduce((acc, user) => {
      const audienceSize = user.audienceSize || 0;
      let range;
      if (audienceSize === 0) range = '0';
      else if (audienceSize < 1000) range = '1-999';
      else if (audienceSize < 10000) range = '1K-9.9K';
      else if (audienceSize < 100000) range = '10K-99.9K';
      else if (audienceSize < 1000000) range = '100K-999K';
      else range = '1M+';
      
      acc[range] = (acc[range] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Revenue ranges
    const revenueRanges = users.reduce((acc, user) => {
      const revenue = parseFloat(user.monthlyRevenueMedian || '0');
      let range;
      if (revenue === 0) range = '$0';
      else if (revenue < 1000) range = '$1-$999';
      else if (revenue < 10000) range = '$1K-$9.9K';
      else if (revenue < 100000) range = '$10K-$99.9K';
      else range = '$100K+';
      
      acc[range] = (acc[range] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalUsers,
      profileTypeSegmentation,
      genderSegmentation,
      industrySegmentation,
      audienceSizeRanges,
      revenueRanges,
      averageAudienceSize: totalUsers > 0 ? users.reduce((sum, user) => sum + (user.audienceSize || 0), 0) / totalUsers : 0,
      averageRevenue: totalUsers > 0 ? users.reduce((sum, user) => sum + parseFloat(user.monthlyRevenueMedian || '0'), 0) / totalUsers : 0,
    };
  }

  // Missing User Methods
  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async updateUserPassword(email: string, hashedPassword: string): Promise<User | undefined> {
    const user = Array.from(this.users.values()).find(user => user.email === email);
    if (!user) return undefined;
    
    const updatedUser = { ...user, password: hashedPassword };
    this.users.set(user.id, updatedUser);
    return updatedUser;
  }

  // Password Reset Methods
  async createPasswordResetToken(token: InsertPasswordResetToken): Promise<PasswordResetToken> {
    const resetToken: PasswordResetToken = {
      ...token,
      id: randomUUID(),
      createdAt: new Date(),
      usedAt: null,
    };
    this.passwordResetTokens.set(resetToken.token, resetToken);
    return resetToken;
  }

  async getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined> {
    return this.passwordResetTokens.get(token);
  }

  async markPasswordResetTokenUsed(token: string): Promise<PasswordResetToken | undefined> {
    const resetToken = this.passwordResetTokens.get(token);
    if (!resetToken) return undefined;
    
    const updatedToken = { ...resetToken, usedAt: new Date() };
    this.passwordResetTokens.set(token, updatedToken);
    return updatedToken;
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
      stripePriceId: planData.stripePriceId ?? null, // Ensure null instead of undefined
      features: planData.features ?? {},
      isActive: true,
      createdAt: new Date()
    };
    this.subscriptionPlans.set(id, plan);
    return plan;
  }

  // Initialize default subscription plans

  private initializeDefaultPlans() {
    // Brand/Retailer Plans
    const brandBasic: SubscriptionPlan = {
      id: randomUUID(),
      name: "Brand Basic",
      userType: "brand",
      tier: "basic",
      price: "79.99",
      billingCycle: "monthly",
      stripePriceId: "price_1S6xvjAHP4RXyQcao2p7jFmo",
      features: [
        "Unlimited videos",
        "Basic analytics",
        "Product inventory management",
        "Affiliate management",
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
      price: "450.00",
      billingCycle: "monthly",
      stripePriceId: "price_1S6xvjAHP4RXyQcaPLf785pW",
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
      price: "1250.00",
      billingCycle: "monthly",
      stripePriceId: "price_1S6xvkAHP4RXyQcaln7guJMv",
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

    // Creator/Filmmaker Plans (No Affiliate Management and Products)
    const creatorBasic: SubscriptionPlan = {
      id: randomUUID(),
      name: "Creator Basic",
      userType: "creator",
      tier: "basic",
      price: "29.99",
      billingCycle: "monthly",
      stripePriceId: "price_1S6xvkAHP4RXyQcaIE6M7OZa",
      features: [
        "Unlimited videos",
        "Basic analytics",
        "Video library management",
        "Basic carousel customization",
        "Email support"
      ],
      isActive: true,
      createdAt: new Date()
    };

    // Publisher/Distributor Plans
    const distributorBasic: SubscriptionPlan = {
      id: randomUUID(),
      name: "Distributor Basic",
      userType: "distributor",
      tier: "basic",
      price: "450.00",
      billingCycle: "monthly",
      stripePriceId: "price_1S6xvlAHP4RXyQca0Gl45Lt4",
      features: [
        "Up to 10 videos in playlist",
        "1.5% sales royalties",
        "Basic analytics",
        "Video distribution",
        "Email support"
      ],
      isActive: true,
      createdAt: new Date()
    };

    const distributorPremium: SubscriptionPlan = {
      id: randomUUID(),
      name: "Distributor Premium",
      userType: "distributor",
      tier: "premium",
      price: "2500.00",
      billingCycle: "monthly",
      stripePriceId: "price_1S6xvlAHP4RXyQcaiclJaoBJ",
      features: [
        "Up to 50 videos in playlist",
        "1.5% sales royalties",
        "Advanced analytics & reporting",
        "Priority distribution",
        "Priority support"
      ],
      isActive: true,
      createdAt: new Date()
    };

    const distributorEnterprise: SubscriptionPlan = {
      id: randomUUID(),
      name: "Distributor Enterprise",
      userType: "distributor",
      tier: "enterprise",
      price: "8990.00",
      billingCycle: "monthly",
      stripePriceId: null, // No corresponding Stripe price created
      features: [
        "Up to 200 videos in playlist",
        "2% sales royalties",
        "Enterprise analytics & reporting",
        "Global distribution network",
        "Dedicated account manager",
        "Custom integrations"
      ],
      isActive: true,
      createdAt: new Date()
    };

    // Set default plans
    this.subscriptionPlans.set(brandBasic.id, brandBasic);
    this.subscriptionPlans.set(brandPremium.id, brandPremium);
    this.subscriptionPlans.set(brandEnterprise.id, brandEnterprise);
    this.subscriptionPlans.set(creatorBasic.id, creatorBasic);
    this.subscriptionPlans.set(distributorBasic.id, distributorBasic);
    this.subscriptionPlans.set(distributorPremium.id, distributorPremium);
    this.subscriptionPlans.set(distributorEnterprise.id, distributorEnterprise);
  }

  private initializeMockAnalyticsData() {
    // Create some sample videos with analytics data
    const video1: Video = {
      id: randomUUID(),
      userId: "user1",
      title: "Product Demo Video",
      description: "Showcasing our latest products",
      filename: "demo.mp4",
      objectPath: "/videos/demo.mp4",
      status: "completed",
      duration: 180,
      views: 1250,
      aiAnalysis: null,
      hashtags: ["demo", "products", "showcase"],
      hashtagMetadata: null,
      thumbnailPath: null,
      carouselConfig: {},
      distributionSettings: null,
      syncStatus: "pending",
      lastSyncedAt: null,
      // UTM tracking fields
      affiliateUrl: "https://app.materialized.com/v/demo",
      utmSource: "user1_track",
      utmMedium: "video",
      utmCampaign: "video_product_demo_2025-09-14",
      utmTerm: null,
      utmContent: "demo",
      baseAffiliateUrl: "https://app.materialized.com/v/demo",
      trackingId: "track_demo_001",
      totalClicks: 45,
      totalConversions: 8,
      totalRevenue: "120.50",
      createdAt: new Date()
    };

    const video2: Video = {
      id: randomUUID(),
      userId: "user1", 
      title: "Fashion Collection 2024",
      description: "New fashion collection showcase",
      filename: "fashion.mp4",
      objectPath: "/videos/fashion.mp4",
      status: "completed",
      duration: 240,
      views: 890,
      aiAnalysis: null,
      hashtags: ["fashion", "collection", "2024", "style"],
      hashtagMetadata: null,
      thumbnailPath: null,
      carouselConfig: {},
      distributionSettings: null,
      syncStatus: "pending",
      lastSyncedAt: null,
      // UTM tracking fields
      affiliateUrl: "https://app.materialized.com/v/fashion",
      utmSource: "user1_track",
      utmMedium: "video",
      utmCampaign: "video_fashion_collection_2025-09-14",
      utmTerm: "style",
      utmContent: "fashion",
      baseAffiliateUrl: "https://app.materialized.com/v/fashion",
      trackingId: "track_fashion_002",
      totalClicks: 32,
      totalConversions: 5,
      totalRevenue: "89.25",
      createdAt: new Date()
    };

    const video3: Video = {
      id: randomUUID(),
      userId: "user1",
      title: "Tech Product Review",
      description: "Latest tech gadgets review",
      filename: "tech.mp4", 
      objectPath: "/videos/tech.mp4",
      status: "completed",
      duration: 300,
      views: 2100,
      aiAnalysis: null,
      hashtags: ["tech", "review", "gadgets", "electronics"],
      hashtagMetadata: null,
      thumbnailPath: null,
      carouselConfig: {},
      distributionSettings: null,
      syncStatus: "pending",
      lastSyncedAt: null,
      // UTM tracking fields
      affiliateUrl: "https://app.materialized.com/v/tech",
      utmSource: "user1_track",
      utmMedium: "video",
      utmCampaign: "video_tech_product_review_2025-09-14",
      utmTerm: "tech",
      utmContent: "tech",
      baseAffiliateUrl: "https://app.materialized.com/v/tech",
      trackingId: "track_tech_003",
      totalClicks: 67,
      totalConversions: 12,
      totalRevenue: "245.80",
      createdAt: new Date()
    };

    this.videos.set(video1.id, video1);
    this.videos.set(video2.id, video2);
    this.videos.set(video3.id, video3);

    // Create sample products
    const product1: Product = {
      id: randomUUID(),
      userId: "user1",
      title: "Wireless Headphones",
      description: "Premium wireless headphones",
      price: "199.99",
      imageUrl: "/products/headphones.jpg",
      category: "electronics",
      productType: "headphones",
      color: "black",
      style: "modern",
      isActive: true,
      externalId: null,
      affiliateUrl: "https://example.com/headphones",
      createdAt: new Date()
    };

    const product2: Product = {
      id: randomUUID(),
      userId: "user1",
      title: "Smart Watch",
      description: "Latest smartwatch with health tracking",
      price: "299.99",
      imageUrl: "/products/watch.jpg",
      category: "electronics",
      productType: "watch",
      color: "silver",
      style: "modern",
      isActive: true,
      externalId: null,
      affiliateUrl: "https://example.com/watch", 
      createdAt: new Date()
    };

    const product3: Product = {
      id: randomUUID(),
      userId: "user1",
      title: "Running Shoes",
      description: "Professional running shoes",
      price: "129.99",
      imageUrl: "/products/shoes.jpg",
      category: "footwear",
      productType: "shoes",
      color: "white",
      style: "athletic",
      isActive: true,
      externalId: null,
      affiliateUrl: "https://example.com/shoes",
      createdAt: new Date()
    };

    this.products.set(product1.id, product1);
    this.products.set(product2.id, product2);
    this.products.set(product3.id, product3);

    // Generate analytics data for last 30 days
    const now = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      
      // Video views and interactions
      [video1, video2, video3].forEach(video => {
        const viewCount = Math.floor(Math.random() * 50) + 10;
        for (let j = 0; j < viewCount; j++) {
          const analytics: Analytics = {
            id: randomUUID(),
            videoId: video.id,
            eventType: "view",
            productId: null,
            platform: "web",
            metadata: {},
            timestamp: new Date(date.getTime() + Math.random() * 24 * 60 * 60 * 1000),
            createdAt: new Date(date.getTime() + Math.random() * 24 * 60 * 60 * 1000)
          };
          this.analytics.set(analytics.id, analytics);
        }

        // Product clicks and conversions
        [product1, product2, product3].forEach(product => {
          const clickCount = Math.floor(Math.random() * 15) + 1;
          for (let k = 0; k < clickCount; k++) {
            const analytics: Analytics = {
              id: randomUUID(),
              videoId: video.id,
              eventType: "product_click",
              productId: product.id,
              platform: "web",
              metadata: {},
              timestamp: new Date(date.getTime() + Math.random() * 24 * 60 * 60 * 1000),
              createdAt: new Date(date.getTime() + Math.random() * 24 * 60 * 60 * 1000)
            };
            this.analytics.set(analytics.id, analytics);
          }

          // Product conversions (sales)
          const conversionCount = Math.floor(Math.random() * 3);
          for (let l = 0; l < conversionCount; l++) {
            const analytics: Analytics = {
              id: randomUUID(),
              videoId: video.id,
              eventType: "product_conversion",
              productId: product.id,
              platform: "web",
              metadata: {},
              timestamp: new Date(date.getTime() + Math.random() * 24 * 60 * 60 * 1000),
              createdAt: new Date(date.getTime() + Math.random() * 24 * 60 * 60 * 1000)
            };
            this.analytics.set(analytics.id, analytics);

            // Create corresponding sale
            const sale: Sale = {
              id: randomUUID(),
              videoId: video.id,
              productId: product.id,
              affiliateId: null,
              amount: product.price,
              commission: (parseFloat(product.price) * 0.1).toString(),
              utmSource: "video",
              utmMedium: "embedded",
              utmCampaign: "product_showcase",
              createdAt: new Date(date.getTime() + Math.random() * 24 * 60 * 60 * 1000)
            };
            this.sales.set(sale.id, sale);
          }
        });
      });
    }
  }

  // Videos
  async getVideo(id: string): Promise<Video | undefined> {
    return this.videos.get(id);
  }

  async getVideosByUserId(userId: string, filters?: {
    hashtags?: string[];
    search?: string;
    category?: string;
    limit?: number;
  }): Promise<Video[]> {
    let results = Array.from(this.videos.values()).filter(video => video.userId === userId);
    
    if (filters) {
      // Filter by hashtags
      if (filters.hashtags && filters.hashtags.length > 0) {
        results = results.filter(video => {
          if (!video.hashtags || video.hashtags.length === 0) return false;
          return filters.hashtags!.some(hashtag => 
            video.hashtags!.some(videoHashtag => 
              videoHashtag.toLowerCase().includes(hashtag.toLowerCase())
            )
          );
        });
      }
      
      // Filter by search query (title, description, hashtags)
      if (filters.search) {
        const query = filters.search.toLowerCase();
        results = results.filter(video => 
          video.title.toLowerCase().includes(query) ||
          (video.description && video.description.toLowerCase().includes(query)) ||
          (video.hashtags && video.hashtags.some(tag => tag.toLowerCase().includes(query)))
        );
      }
      
      // Filter by category (could be enhanced with proper category field)
      if (filters.category) {
        const category = filters.category.toLowerCase();
        results = results.filter(video =>
          (video.hashtags && video.hashtags.some(tag => tag.toLowerCase().includes(category)))
        );
      }
      
      // Apply limit
      if (filters.limit && filters.limit > 0) {
        results = results.slice(0, filters.limit);
      }
    }
    
    return results.sort((a, b) => {
      const aTime = a.createdAt ? a.createdAt.getTime() : 0;
      const bTime = b.createdAt ? b.createdAt.getTime() : 0;
      return bTime - aTime;
    });
  }

  async createVideo(video: InsertVideo & { userId: string }): Promise<Video> {
    const id = randomUUID();
    const newVideo: Video = {
      ...video,
      id,
      description: video.description ?? null,
      hashtags: video.hashtags ?? [],
      hashtagMetadata: null,
      status: "processing",
      views: 0,
      aiAnalysis: null,
      duration: null,
      thumbnailPath: null,
      carouselConfig: null,
      distributionSettings: null,
      syncStatus: "pending",
      lastSyncedAt: null,
      // Add missing affiliate/UTM tracking fields
      affiliateUrl: video.affiliateUrl ?? null,
      utmSource: video.utmSource ?? null,
      utmMedium: video.utmMedium ?? null,
      utmCampaign: video.utmCampaign ?? null,
      utmTerm: video.utmTerm ?? null,
      utmContent: video.utmContent ?? null,
      baseAffiliateUrl: video.baseAffiliateUrl ?? null,
      trackingId: video.trackingId ?? null,
      totalClicks: 0,
      totalConversions: 0,
      totalRevenue: "0.00",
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

  // Hashtag-based search and discovery methods
  async searchVideos(userId: string, options: {
    query?: string;
    hashtags?: string[];
    category?: string;
    limit?: number;
    offset?: number;
  }): Promise<Video[]> {
    let results = Array.from(this.videos.values()).filter(video => video.userId === userId);
    
    // Filter by text search (title, description, hashtags)
    if (options.query) {
      const query = options.query.toLowerCase();
      results = results.filter(video => 
        video.title.toLowerCase().includes(query) ||
        (video.description && video.description.toLowerCase().includes(query)) ||
        (video.hashtags && video.hashtags.some(tag => tag.toLowerCase().includes(query)))
      );
    }
    
    // Filter by specific hashtags
    if (options.hashtags && options.hashtags.length > 0) {
      results = results.filter(video => {
        if (!video.hashtags || video.hashtags.length === 0) return false;
        return options.hashtags!.some(hashtag => 
          video.hashtags!.some(videoHashtag => 
            videoHashtag.toLowerCase() === hashtag.toLowerCase()
          )
        );
      });
    }
    
    // Filter by category
    if (options.category) {
      const category = options.category.toLowerCase();
      results = results.filter(video =>
        video.hashtags && video.hashtags.some(tag => tag.toLowerCase().includes(category))
      );
    }
    
    // Sort by relevance and recency
    results.sort((a, b) => {
      // Prioritize videos with more hashtag matches
      const aMatchCount = a.hashtags ? a.hashtags.length : 0;
      const bMatchCount = b.hashtags ? b.hashtags.length : 0;
      if (aMatchCount !== bMatchCount) return bMatchCount - aMatchCount;
      
      // Then by creation date
      const aTime = a.createdAt ? a.createdAt.getTime() : 0;
      const bTime = b.createdAt ? b.createdAt.getTime() : 0;
      return bTime - aTime;
    });
    
    // Apply pagination
    const startIndex = options.offset || 0;
    const limit = options.limit || 20;
    return results.slice(startIndex, startIndex + limit);
  }

  async getHashtagSuggestions(userId: string, options: {
    query?: string;
    limit?: number;
  }): Promise<string[]> {
    // Collect all hashtags from user's videos
    const userVideos = Array.from(this.videos.values()).filter(video => video.userId === userId);
    const allHashtags = new Set<string>();
    
    userVideos.forEach(video => {
      if (video.hashtags) {
        video.hashtags.forEach(hashtag => allHashtags.add(hashtag.toLowerCase()));
      }
    });
    
    let suggestions = Array.from(allHashtags);
    
    // Filter by query if provided
    if (options.query) {
      const query = options.query.toLowerCase();
      suggestions = suggestions.filter(hashtag => hashtag.includes(query));
    }
    
    // Sort by frequency (more sophisticated ranking could be implemented)
    const hashtagCounts = new Map<string, number>();
    userVideos.forEach(video => {
      if (video.hashtags) {
        video.hashtags.forEach(hashtag => {
          const lowerHashtag = hashtag.toLowerCase();
          if (suggestions.includes(lowerHashtag)) {
            hashtagCounts.set(lowerHashtag, (hashtagCounts.get(lowerHashtag) || 0) + 1);
          }
        });
      }
    });
    
    suggestions.sort((a, b) => (hashtagCounts.get(b) || 0) - (hashtagCounts.get(a) || 0));
    
    // Apply limit
    const limit = options.limit || 20;
    return suggestions.slice(0, limit);
  }

  async getTrendingHashtags(userId: string, options: {
    limit?: number;
    timeframe?: string;
  }): Promise<Array<{ hashtag: string; count: number; trend: string }>> {
    const limit = options.limit || 10;
    const timeframeDays = options.timeframe === 'day' ? 1 : options.timeframe === 'week' ? 7 : 30;
    const cutoffDate = new Date(Date.now() - timeframeDays * 24 * 60 * 60 * 1000);
    
    // Get recent videos from user
    const recentVideos = Array.from(this.videos.values()).filter(video => 
      video.userId === userId && video.createdAt && video.createdAt >= cutoffDate
    );
    
    // Count hashtag frequencies
    const hashtagCounts = new Map<string, number>();
    recentVideos.forEach(video => {
      if (video.hashtags) {
        video.hashtags.forEach(hashtag => {
          const lowerHashtag = hashtag.toLowerCase();
          hashtagCounts.set(lowerHashtag, (hashtagCounts.get(lowerHashtag) || 0) + 1);
        });
      }
    });
    
    // Convert to trending format with mock trend indicators
    const trending = Array.from(hashtagCounts.entries())
      .map(([hashtag, count]) => ({
        hashtag,
        count,
        trend: count >= 3 ? 'rising' : count >= 2 ? 'stable' : 'new'
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
    
    return trending;
  }

  async searchGlobalVideos(options: {
    query?: string;
    hashtags?: string[];
    category?: string;
    limit?: number;
    offset?: number;
  }): Promise<Video[]> {
    // For the global video library, search across all videos (not just user's videos)
    let results = Array.from(this.videos.values());
    
    // Filter by text search
    if (options.query) {
      const query = options.query.toLowerCase();
      results = results.filter(video => 
        video.title.toLowerCase().includes(query) ||
        (video.description && video.description.toLowerCase().includes(query)) ||
        (video.hashtags && video.hashtags.some(tag => tag.toLowerCase().includes(query)))
      );
    }
    
    // Filter by hashtags
    if (options.hashtags && options.hashtags.length > 0) {
      results = results.filter(video => {
        if (!video.hashtags || video.hashtags.length === 0) return false;
        return options.hashtags!.some(hashtag => 
          video.hashtags!.some(videoHashtag => 
            videoHashtag.toLowerCase() === hashtag.toLowerCase()
          )
        );
      });
    }
    
    // Filter by category
    if (options.category) {
      const category = options.category.toLowerCase();
      results = results.filter(video =>
        video.hashtags && video.hashtags.some(tag => tag.toLowerCase().includes(category))
      );
    }
    
    // Sort by relevance (videos with more hashtags and views first)
    results.sort((a, b) => {
      const aScore = (a.hashtags?.length || 0) * 2 + (a.views || 0) * 0.1;
      const bScore = (b.hashtags?.length || 0) * 2 + (b.views || 0) * 0.1;
      if (aScore !== bScore) return bScore - aScore;
      const aTime = a.createdAt ? a.createdAt.getTime() : 0;
      const bTime = b.createdAt ? b.createdAt.getTime() : 0;
      return bTime - aTime;
    });
    
    // Apply pagination
    const startIndex = options.offset || 0;
    const limit = options.limit || 20;
    return results.slice(startIndex, startIndex + limit);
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
      description: product.description ?? null,
      imageUrl: product.imageUrl ?? null,
      category: product.category ?? null,
      productType: product.productType ?? null,
      color: product.color ?? null,
      style: product.style ?? null,
      affiliateUrl: product.affiliateUrl ?? null,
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

  // External Products
  async getExternalProduct(id: string): Promise<ExternalProduct | undefined> {
    return this.externalProducts.get(id);
  }

  async getExternalProductsByUserId(userId: string): Promise<ExternalProduct[]> {
    return Array.from(this.externalProducts.values()).filter(product => product.userId === userId);
  }

  async createExternalProduct(externalProduct: InsertExternalProduct & { userId: string }): Promise<ExternalProduct> {
    const id = randomUUID();
    const newExternalProduct: ExternalProduct = {
      ...externalProduct,
      id,
      price: externalProduct.price ?? null,
      imageUrl: externalProduct.imageUrl ?? null,
      currency: externalProduct.currency ?? null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.externalProducts.set(id, newExternalProduct);
    return newExternalProduct;
  }

  async updateExternalProduct(id: string, updates: Partial<ExternalProduct>): Promise<ExternalProduct | undefined> {
    const externalProduct = this.externalProducts.get(id);
    if (!externalProduct) return undefined;
    
    const updatedExternalProduct = { 
      ...externalProduct, 
      ...updates, 
      updatedAt: new Date() 
    };
    this.externalProducts.set(id, updatedExternalProduct);
    return updatedExternalProduct;
  }

  async deleteExternalProduct(id: string): Promise<boolean> {
    return this.externalProducts.delete(id);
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
      startTime: videoProduct.startTime ?? null,
      endTime: videoProduct.endTime ?? null,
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

  async deleteAffiliate(id: string): Promise<boolean> {
    return this.affiliates.delete(id);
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
      affiliateId: sale.affiliateId ?? null,
      commission: sale.commission ?? null,
      utmSource: sale.utmSource ?? null,
      utmMedium: sale.utmMedium ?? null,
      utmCampaign: sale.utmCampaign ?? null,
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
      timestamp: analytics.timestamp ?? new Date(),
      productId: analytics.productId ?? null,
      platform: analytics.platform ?? null,
      metadata: analytics.metadata ?? null,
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
      a.createdAt && a.createdAt >= startDate && a.createdAt <= endDate
    );
  }

  async getVideoPerformanceByTimeRange(timeRange: "hour" | "day" | "week" | "month", videoId?: string): Promise<any[]> {
    const analytics = Array.from(this.analytics.values());
    const filteredAnalytics = videoId ? analytics.filter(a => a.videoId === videoId) : analytics;
    
    const now = new Date();
    let startDate: Date;
    let groupByFormat: string;
    
    switch (timeRange) {
      case "hour":
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000); // Last 24 hours
        groupByFormat = "hour";
        break;
      case "day":
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); // Last 30 days
        groupByFormat = "day";
        break;
      case "week":
        startDate = new Date(now.getTime() - 12 * 7 * 24 * 60 * 60 * 1000); // Last 12 weeks
        groupByFormat = "week";
        break;
      case "month":
        startDate = new Date(now.getTime() - 12 * 30 * 24 * 60 * 60 * 1000); // Last 12 months
        groupByFormat = "month";
        break;
    }

    const relevantAnalytics = filteredAnalytics.filter(a => a.timestamp && a.timestamp >= startDate);
    
    // Group analytics by time period
    const grouped = relevantAnalytics.reduce((acc, event) => {
      if (!event.timestamp) return acc;
      
      let key: string;
      const date = new Date(event.timestamp);
      
      switch (groupByFormat) {
        case "hour":
          key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${date.getHours()}`;
          break;
        case "day":
          key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
          break;
        case "week":
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          key = `${weekStart.getFullYear()}-${weekStart.getMonth()}-${weekStart.getDate()}`;
          break;
        case "month":
          key = `${date.getFullYear()}-${date.getMonth()}`;
          break;
        default:
          key = date.toISOString().split('T')[0];
      }

      if (!acc[key]) {
        acc[key] = { period: key, views: 0, clicks: 0, conversions: 0, revenue: 0 };
      }

      switch (event.eventType) {
        case "view":
          acc[key].views++;
          break;
        case "click":
        case "product_click":
          acc[key].clicks++;
          break;
        case "purchase":
        case "product_conversion":
          acc[key].conversions++;
          // Calculate revenue from sales
          const sales = Array.from(this.sales.values()).filter(s => 
            s.videoId === event.videoId && 
            s.createdAt && s.createdAt.getTime() === event.timestamp?.getTime()
          );
          acc[key].revenue += sales.reduce((sum, sale) => sum + parseFloat(sale.amount), 0);
          break;
      }

      return acc;
    }, {} as Record<string, any>);

    return Object.values(grouped).sort((a, b) => a.period.localeCompare(b.period));
  }

  async getMostPopularProducts(videoId: string, type: "clicks" | "sales"): Promise<any[]> {
    const analytics = Array.from(this.analytics.values()).filter(a => a.videoId === videoId);
    
    if (type === "clicks") {
      // Count product clicks
      const productClicks = analytics
        .filter(a => a.eventType === "product_click" && a.productId)
        .reduce((acc, event) => {
          const productId = event.productId!;
          acc[productId] = (acc[productId] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

      return Object.entries(productClicks)
        .map(([productId, clicks]) => {
          const product = this.products.get(productId);
          return {
            productId,
            product,
            clicks,
            type: "clicks"
          };
        })
        .sort((a, b) => b.clicks - a.clicks)
        .slice(0, 10);
    } else {
      // Count product sales
      const sales = Array.from(this.sales.values()).filter(s => s.videoId === videoId);
      const productSales = sales.reduce((acc, sale) => {
        const productId = sale.productId;
        if (!acc[productId]) {
          acc[productId] = { count: 0, revenue: 0 };
        }
        acc[productId].count++;
        acc[productId].revenue += parseFloat(sale.amount);
        return acc;
      }, {} as Record<string, { count: number; revenue: number }>);

      return Object.entries(productSales)
        .map(([productId, data]) => {
          const product = this.products.get(productId);
          return {
            productId,
            product,
            sales: data.count,
            revenue: data.revenue,
            type: "sales"
          };
        })
        .sort((a, b) => b.sales - a.sales)
        .slice(0, 10);
    }
  }

  async getTopPerformingVideos(timeRange: "hour" | "day" | "week" | "month", limit: number = 10): Promise<any[]> {
    const analytics = Array.from(this.analytics.values());
    const now = new Date();
    let startDate: Date;
    
    switch (timeRange) {
      case "hour":
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case "day":
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "week":
        startDate = new Date(now.getTime() - 4 * 7 * 24 * 60 * 60 * 1000);
        break;
      case "month":
        startDate = new Date(now.getTime() - 12 * 30 * 24 * 60 * 60 * 1000);
        break;
    }

    const relevantAnalytics = analytics.filter(a => a.timestamp && a.timestamp >= startDate);
    
    // Group by video and calculate performance metrics
    const videoMetrics = relevantAnalytics.reduce((acc, event) => {
      const videoId = event.videoId;
      if (!acc[videoId]) {
        acc[videoId] = { videoId, views: 0, clicks: 0, conversions: 0, revenue: 0 };
      }

      switch (event.eventType) {
        case "view":
          acc[videoId].views++;
          break;
        case "click":
        case "product_click":
          acc[videoId].clicks++;
          break;
        case "purchase":
        case "product_conversion":
          acc[videoId].conversions++;
          break;
      }

      return acc;
    }, {} as Record<string, any>);

    // Add revenue from sales
    const sales = Array.from(this.sales.values()).filter(s => s.createdAt && s.createdAt >= startDate);
    sales.forEach(sale => {
      if (videoMetrics[sale.videoId]) {
        videoMetrics[sale.videoId].revenue += parseFloat(sale.amount);
      }
    });

    // Add video details and calculate performance score
    const videoPerformance = Object.values(videoMetrics).map((metrics: any) => {
      const video = this.videos.get(metrics.videoId);
      const conversionRate = metrics.views > 0 ? metrics.conversions / metrics.views : 0;
      const clickRate = metrics.views > 0 ? metrics.clicks / metrics.views : 0;
      
      // Performance score calculation (weighted average)
      const performanceScore = (
        metrics.views * 0.1 +
        metrics.clicks * 0.3 +
        metrics.conversions * 0.6 +
        metrics.revenue * 0.01
      );

      return {
        ...metrics,
        video,
        conversionRate,
        clickRate,
        performanceScore,
        timeRange
      };
    });

    return videoPerformance
      .sort((a, b) => b.performanceScore - a.performanceScore)
      .slice(0, limit);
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

  // Charity System methods
  async getCharities(): Promise<Charity[]> {
    return Array.from(this.charities.values());
  }

  async getCharity(id: string): Promise<Charity | undefined> {
    return this.charities.get(id);
  }

  async searchCharities(query?: string, category?: string, location?: string): Promise<Charity[]> {
    let charities = Array.from(this.charities.values());

    if (query) {
      const queryLower = query.toLowerCase();
      charities = charities.filter(charity => 
        charity.name.toLowerCase().includes(queryLower) ||
        charity.description?.toLowerCase().includes(queryLower)
      );
    }

    if (category) {
      charities = charities.filter(charity => charity.category === category);
    }

    if (location) {
      charities = charities.filter(charity => charity.location === location);
    }

    return charities;
  }

  async createCharity(insertCharity: InsertCharity): Promise<Charity> {
    const id = randomUUID();
    const charity: Charity = {
      id,
      name: insertCharity.name,
      description: insertCharity.description || null,
      category: insertCharity.category,
      location: insertCharity.location,
      website: insertCharity.website || null,
      taxId: insertCharity.taxId || null,
      verified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.charities.set(id, charity);
    return charity;
  }

  async getUserCharityCommitment(userId: string): Promise<UserCharityCommitment | undefined> {
    return Array.from(this.userCharityCommitments.values()).find(commitment => 
      commitment.userId === userId && commitment.isActive
    );
  }

  async setUserCharityCommitment(commitment: InsertUserCharityCommitment): Promise<UserCharityCommitment> {
    const id = randomUUID();
    const newCommitment: UserCharityCommitment = {
      id,
      userId: commitment.userId,
      charityId: commitment.charityId,
      percentage: commitment.percentage,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.userCharityCommitments.set(id, newCommitment);
    return newCommitment;
  }

  async updateUserCharityCommitment(userId: string, updates: Partial<UserCharityCommitment>): Promise<UserCharityCommitment | undefined> {
    const commitment = Array.from(this.userCharityCommitments.values()).find(c => 
      c.userId === userId && c.isActive
    );
    if (!commitment) return undefined;

    const updated = { ...commitment, ...updates, updatedAt: new Date() };
    this.userCharityCommitments.set(commitment.id, updated);
    return updated;
  }

  async removeUserCharityCommitment(userId: string): Promise<boolean> {
    const commitment = Array.from(this.userCharityCommitments.values()).find(c => 
      c.userId === userId && c.isActive
    );
    if (!commitment) return false;

    const updated = { ...commitment, isActive: false, updatedAt: new Date() };
    this.userCharityCommitments.set(commitment.id, updated);
    return true;
  }

  async createCharityDonation(donation: InsertCharityDonation): Promise<CharityDonation> {
    const id = randomUUID();
    const newDonation: CharityDonation = {
      id,
      userId: donation.userId,
      charityId: donation.charityId,
      saleId: donation.saleId || null,
      donationAmount: donation.donationAmount,
      grossSalesAmount: donation.grossSalesAmount,
      donationPercentage: donation.donationPercentage,
      donatedAt: new Date(),
      status: "pending",
    };
    this.charityDonations.set(id, newDonation);
    return newDonation;
  }

  async getUserCharityDonations(userId: string): Promise<CharityDonation[]> {
    return Array.from(this.charityDonations.values()).filter(donation => 
      donation.userId === userId
    );
  }

  async getTotalCharityContributions(userId: string): Promise<number> {
    const donations = await this.getUserCharityDonations(userId);
    return donations
      .filter(donation => donation.status === "completed")
      .reduce((total, donation) => total + parseFloat(donation.donationAmount), 0);
  }

  private async initializeSampleData() {
    // Sample charities
    const sampleCharities = [
      { name: "World Wildlife Fund", description: "Protecting endangered species and their habitats worldwide", category: "Environmental", location: "Global", website: "https://www.worldwildlife.org" },
      { name: "Doctors Without Borders", description: "Providing medical humanitarian aid in crisis zones", category: "Health", location: "Global", website: "https://www.doctorswithoutborders.org" },
      { name: "Teach for America", description: "Expanding educational opportunity by recruiting teachers for high-need schools", category: "Education", location: "US", website: "https://www.teachforamerica.org" },
      { name: "American Red Cross", description: "Disaster relief, emergency assistance, and lifesaving education", category: "Emergency Relief", location: "US", website: "https://www.redcross.org" },
      { name: "Oxfam International", description: "Fighting inequality to end poverty and injustice", category: "Poverty", location: "Global", website: "https://www.oxfam.org" },
      { name: "Habitat for Humanity", description: "Building homes, communities, and hope", category: "Housing", location: "Global", website: "https://www.habitat.org" },
      { name: "Save the Children", description: "Giving children in the US and around the world a healthy start in life", category: "Children", location: "Global", website: "https://www.savethechildren.org" },
      { name: "The Ocean Cleanup", description: "Developing advanced technologies to rid the oceans of plastic", category: "Environmental", location: "Global", website: "https://theoceancleanup.com" },
      { name: "Khan Academy", description: "Free, world-class education for anyone, anywhere", category: "Education", location: "Global", website: "https://www.khanacademy.org" },
      { name: "Local Food Bank Network", description: "Fighting hunger in local communities", category: "Food Security", location: "US", website: "https://www.feedingamerica.org" }
    ];

    for (const charity of sampleCharities) {
      await this.createCharity(charity);
    }

    // Sample users for CRM analytics testing
    const sampleUsers = [
      {
        username: "admin", email: "admin@materialized.com", password: "admin123", userType: "brand",
        profileType: "brand-owner", gender: "female", location: "San Francisco", country: "United States",
        audienceSize: 500000, monthlyRevenueMedian: "25000", businessName: "Fashion Forward Inc.",
        industry: "fashion", websiteUrl: "https://fashionforward.com", phoneNumber: "+1-555-0101",
        companySize: 50, yearsInBusiness: 5
      },
      {
        username: "creator1", email: "sarah@example.com", password: "password", userType: "creator",
        profileType: "content-creator", gender: "female", location: "Los Angeles", country: "United States",
        audienceSize: 125000, monthlyRevenueMedian: "8500", businessName: "Sarah's Lifestyle",
        industry: "lifestyle", websiteUrl: "https://sarahslifestyle.com", phoneNumber: "+1-555-0102",
        companySize: 3, yearsInBusiness: 2
      },
      {
        username: "techbrand", email: "tech@techco.com", password: "password", userType: "brand",
        profileType: "brand-manager", gender: "male", location: "Austin", country: "United States",
        audienceSize: 750000, monthlyRevenueMedian: "45000", businessName: "TechCo Solutions",
        industry: "technology", websiteUrl: "https://techco.com", phoneNumber: "+1-555-0103",
        companySize: 200, yearsInBusiness: 8
      },
      {
        username: "foodie", email: "chef@foodieheaven.com", password: "password", userType: "creator",
        profileType: "influencer", gender: "non_binary", location: "New York", country: "United States",
        audienceSize: 300000, monthlyRevenueMedian: "12000", businessName: "Foodie Heaven",
        industry: "food_beverage", websiteUrl: "https://foodieheaven.com", phoneNumber: "+1-555-0104",
        companySize: 5, yearsInBusiness: 3
      },
      {
        username: "distributor1", email: "dist@globalreach.com", password: "password", userType: "distributor",
        profileType: "distributor", gender: "male", location: "Chicago", country: "United States",
        audienceSize: 50000, monthlyRevenueMedian: "75000", businessName: "Global Reach Distribution",
        industry: "retail", websiteUrl: "https://globalreach.com", phoneNumber: "+1-555-0105",
        companySize: 150, yearsInBusiness: 12
      },
      {
        username: "wellness", email: "guru@wellnessway.com", password: "password", userType: "creator",
        profileType: "content-creator", gender: "female", location: "Portland", country: "United States",
        audienceSize: 85000, monthlyRevenueMedian: "6500", businessName: "The Wellness Way",
        industry: "health_fitness", websiteUrl: "https://wellnessway.com", phoneNumber: "+1-555-0106",
        companySize: 2, yearsInBusiness: 1
      },
      // Demo admin users for client presentations
      {
        username: "demo_creator", email: "demo_creator@materialized.com", password: "Demo123!", userType: "creator",
        profileType: "content-creator", gender: "female", location: "Los Angeles", country: "United States",
        audienceSize: 250000, monthlyRevenueMedian: "15000", businessName: "Demo Creator Studio",
        industry: "entertainment", websiteUrl: "https://democreator.com", phoneNumber: "+1-555-DEMO1",
        companySize: 5, yearsInBusiness: 3
      },
      {
        username: "demo_brand", email: "demo_brand@materialized.com", password: "Demo123!", userType: "brand",
        profileType: "brand-manager", gender: "male", location: "New York", country: "United States",
        audienceSize: 1000000, monthlyRevenueMedian: "100000", businessName: "Demo Brand Corp",
        industry: "fashion", websiteUrl: "https://demobrand.com", phoneNumber: "+1-555-DEMO2",
        companySize: 100, yearsInBusiness: 10
      },
      {
        username: "demo_publisher", email: "demo_publisher@materialized.com", password: "Demo123!", userType: "publisher",
        profileType: "publisher", gender: "female", location: "Miami", country: "United States",
        audienceSize: 500000, monthlyRevenueMedian: "50000", businessName: "Demo Publishing Network",
        industry: "media", websiteUrl: "https://demopublisher.com", phoneNumber: "+1-555-DEMO3",
        companySize: 25, yearsInBusiness: 5
      },
      {
        username: "bethanieashton", email: "bethanie@example.com", password: "Conscious1233*", userType: "creator",
        profileType: "content-creator", gender: "female", location: "London", country: "United Kingdom",
        audienceSize: 150000, monthlyRevenueMedian: "10000", businessName: "Bethanie's Content",
        industry: "lifestyle", websiteUrl: "https://bethanieashton.com", phoneNumber: "+44-555-0107",
        companySize: 1, yearsInBusiness: 2
      }
    ];

    for (const userData of sampleUsers) {
      // Extract basic user data for creation
      const basicUserData = {
        username: userData.username,
        email: userData.email, 
        password: userData.password,
        userType: userData.userType
      };
      const user = await this.createUser(basicUserData);
      
      // For demo users, set active subscription for testing purposes
      if (userData.username.startsWith('demo_')) {
        const subscriptionEndsAt = new Date();
        subscriptionEndsAt.setFullYear(subscriptionEndsAt.getFullYear() + 1); // 1 year from now
        
        user.subscriptionTier = "premium";
        user.subscriptionStatus = "active";  
        user.subscriptionEndsAt = subscriptionEndsAt;
        this.users.set(user.id, user); // Update the stored user
        
        console.log(`[DEMO USER] Activated premium subscription for ${userData.username}`);
      }
      
      // Update profile with CRM fields separately
      const profileData = {
        username: userData.username, // Required field
        profileType: userData.profileType,
        gender: userData.gender,
        location: userData.location,
        country: userData.country,
        audienceSize: userData.audienceSize,
        monthlyRevenueMedian: userData.monthlyRevenueMedian,
        businessName: userData.businessName,
        industry: userData.industry,
        websiteUrl: userData.websiteUrl,
        phoneNumber: userData.phoneNumber,
        companySize: userData.companySize?.toString(),
        yearsInBusiness: userData.yearsInBusiness
      };
      await this.updateUserProfile(user.id, profileData);
    }
  }

  // Video Distribution and Syndication Methods
  async getDistributionPlatforms(userId: string): Promise<DistributionPlatform[]> {
    return Array.from(this.distributionPlatforms.values())
      .filter(platform => platform.userId === userId);
  }

  async getDistributionPlatform(id: string): Promise<DistributionPlatform | undefined> {
    return this.distributionPlatforms.get(id);
  }

  async createDistributionPlatform(platform: InsertDistributionPlatform & { userId: string }): Promise<DistributionPlatform> {
    const newPlatform: DistributionPlatform = {
      id: randomUUID(),
      ...platform,
      credentials: platform.credentials ?? {},
      settings: platform.settings ?? {},
      isActive: true,
      lastSyncedAt: null,
      createdAt: new Date(),
    };
    this.distributionPlatforms.set(newPlatform.id, newPlatform);
    return newPlatform;
  }

  async updateDistributionPlatform(id: string, updates: Partial<DistributionPlatform>): Promise<DistributionPlatform | undefined> {
    const platform = this.distributionPlatforms.get(id);
    if (!platform) return undefined;
    
    const updatedPlatform = { ...platform, ...updates };
    this.distributionPlatforms.set(id, updatedPlatform);
    return updatedPlatform;
  }

  async deleteDistributionPlatform(id: string): Promise<boolean> {
    return this.distributionPlatforms.delete(id);
  }

  async getVideoDistributions(videoId: string): Promise<VideoDistribution[]> {
    return Array.from(this.videoDistributions.values())
      .filter(distribution => distribution.videoId === videoId);
  }

  async createVideoDistribution(distribution: InsertVideoDistribution): Promise<VideoDistribution> {
    const newDistribution: VideoDistribution = {
      id: randomUUID(),
      ...distribution,
      status: distribution.status ?? "pending",
      metadata: distribution.metadata ?? {},
      platformVideoId: distribution.platformVideoId ?? null,
      distributionUrl: distribution.distributionUrl ?? null,
      errorMessage: distribution.errorMessage ?? null,
      uploadedAt: null,
      lastUpdatedAt: new Date(),
      createdAt: new Date(),
    };
    this.videoDistributions.set(newDistribution.id, newDistribution);
    return newDistribution;
  }

  async updateVideoDistribution(id: string, updates: Partial<VideoDistribution>): Promise<VideoDistribution | undefined> {
    const distribution = this.videoDistributions.get(id);
    if (!distribution) return undefined;
    
    const updatedDistribution = { ...distribution, ...updates, lastUpdatedAt: new Date() };
    this.videoDistributions.set(id, updatedDistribution);
    return updatedDistribution;
  }

  async deleteVideoDistribution(id: string): Promise<boolean> {
    return this.videoDistributions.delete(id);
  }

  async getSyndicationAnalytics(videoDistributionId: string): Promise<SyndicationAnalytics[]> {
    return Array.from(this.syndicationAnalytics.values())
      .filter(analytics => analytics.videoDistributionId === videoDistributionId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async createSyndicationAnalytics(analytics: InsertSyndicationAnalytics): Promise<SyndicationAnalytics> {
    const newAnalytics: SyndicationAnalytics = {
      id: randomUUID(),
      ...analytics,
      views: analytics.views ?? null,
      conversions: analytics.conversions ?? null,
      revenue: analytics.revenue ?? null,
      likes: analytics.likes ?? null,
      shares: analytics.shares ?? null,
      comments: analytics.comments ?? null,
      clickThroughs: analytics.clickThroughs ?? null,
      createdAt: new Date(),
    };
    this.syndicationAnalytics.set(newAnalytics.id, newAnalytics);
    return newAnalytics;
  }

  async getSyndicationPerformance(userId: string, timeRange: "day" | "week" | "month"): Promise<any[]> {
    const userPlatforms = Array.from(this.distributionPlatforms.values())
      .filter(platform => platform.userId === userId);
    
    const userDistributions = Array.from(this.videoDistributions.values())
      .filter(dist => userPlatforms.some(p => p.id === dist.platformId));

    const allAnalytics = Array.from(this.syndicationAnalytics.values())
      .filter(analytics => userDistributions.some(d => d.id === analytics.videoDistributionId));

    // Group analytics by platform and date range
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case "day":
        startDate.setDate(now.getDate() - 7);
        break;
      case "week":
        startDate.setDate(now.getDate() - 30);
        break;
      case "month":
        startDate.setMonth(now.getMonth() - 6);
        break;
    }

    const performance = allAnalytics
      .filter(analytics => new Date(analytics.date) >= startDate)
      .reduce((acc, analytics) => {
        const key = `${analytics.platform}-${analytics.date.toDateString()}`;
        if (!acc[key]) {
          acc[key] = {
            platform: analytics.platform,
            date: analytics.date,
            views: 0,
            likes: 0,
            shares: 0,
            comments: 0,
            clickThroughs: 0,
            conversions: 0,
            revenue: 0
          };
        }
        acc[key].views += analytics.views || 0;
        acc[key].likes += analytics.likes || 0;
        acc[key].shares += analytics.shares || 0;
        acc[key].comments += analytics.comments || 0;
        acc[key].clickThroughs += analytics.clickThroughs || 0;
        acc[key].conversions += analytics.conversions || 0;
        acc[key].revenue += Number(analytics.revenue) || 0;
        return acc;
      }, {} as any);
    
    return Object.values(performance);
  }

  // Product URLs and UTM Tracking Methods
  async getProductUrls(productId: string, userId?: string): Promise<ProductUrl[]> {
    return Array.from(this.productUrls.values())
      .filter(url => url.productId === productId && (!userId || url.userId === userId));
  }

  async getProductUrl(id: string): Promise<ProductUrl | undefined> {
    return this.productUrls.get(id);
  }

  async createProductUrl(productUrl: InsertProductUrl): Promise<ProductUrl> {
    // Check for existing URL with same productId, userId, and urlType (unique constraint)
    const existing = Array.from(this.productUrls.values())
      .find(url => url.productId === productUrl.productId && 
                   url.userId === productUrl.userId && 
                   url.urlType === productUrl.urlType);
    
    if (existing) {
      throw new Error(`A ${productUrl.urlType} URL already exists for this product and user combination`);
    }

    const newProductUrl: ProductUrl = {
      id: randomUUID(),
      ...productUrl,
      isActive: true,
      clicks: 0,
      conversions: 0,
      revenue: "0",
      utmTerm: productUrl.utmTerm ?? null,
      utmContent: productUrl.utmContent ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.productUrls.set(newProductUrl.id, newProductUrl);
    return newProductUrl;
  }

  async updateProductUrl(id: string, updates: Partial<ProductUrl>): Promise<ProductUrl | undefined> {
    const productUrl = this.productUrls.get(id);
    if (!productUrl) return undefined;
    
    const updatedUrl = { ...productUrl, ...updates, updatedAt: new Date() };
    this.productUrls.set(id, updatedUrl);
    return updatedUrl;
  }

  async deleteProductUrl(id: string): Promise<boolean> {
    return this.productUrls.delete(id);
  }

  async updateProductUrlStats(id: string, clicks: number, conversions: number, revenue: string): Promise<ProductUrl | undefined> {
    const productUrl = this.productUrls.get(id);
    if (!productUrl) return undefined;
    
    const updatedUrl = { 
      ...productUrl, 
      clicks: (productUrl.clicks || 0) + clicks,
      conversions: (productUrl.conversions || 0) + conversions,
      revenue: (parseFloat(productUrl.revenue || "0") + parseFloat(revenue)).toString(),
      updatedAt: new Date() 
    };
    this.productUrls.set(id, updatedUrl);
    return updatedUrl;
  }

  // User Commission Tracking Methods
  async getUserCommissionTracking(userId: string): Promise<UserCommissionTracking | undefined> {
    return Array.from(this.userCommissionTracking.values())
      .find(tracking => tracking.userId === userId);
  }

  async getUserCommissionTrackingByUtmSource(utmSource: string): Promise<UserCommissionTracking | undefined> {
    return Array.from(this.userCommissionTracking.values())
      .find(tracking => tracking.defaultUtmSource === utmSource);
  }

  async createUserCommissionTracking(tracking: InsertUserCommissionTracking): Promise<UserCommissionTracking> {
    // Check for existing tracking for this user
    const existingByUserId = await this.getUserCommissionTracking(tracking.userId);
    if (existingByUserId) {
      throw new Error(`Commission tracking already exists for user ${tracking.userId}`);
    }

    // Check for existing defaultUtmSource (must be unique)
    const existingByUtmSource = await this.getUserCommissionTrackingByUtmSource(tracking.defaultUtmSource);
    if (existingByUtmSource) {
      throw new Error(`UTM source ${tracking.defaultUtmSource} is already in use`);
    }

    const newTracking: UserCommissionTracking = {
      id: randomUUID(),
      ...tracking,
      commissionRate: tracking.commissionRate || "0.1000", // 10% default
      totalClicks: 0,
      totalConversions: 0,
      totalRevenue: "0",
      totalCommissionEarned: "0",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.userCommissionTracking.set(newTracking.id, newTracking);
    return newTracking;
  }

  async updateUserCommissionTracking(userId: string, updates: Partial<UserCommissionTracking>): Promise<UserCommissionTracking | undefined> {
    const tracking = await this.getUserCommissionTracking(userId);
    if (!tracking) return undefined;
    
    const updatedTracking = { ...tracking, ...updates, updatedAt: new Date() };
    this.userCommissionTracking.set(tracking.id, updatedTracking);
    return updatedTracking;
  }

  async updateCommissionStats(userId: string, clicks: number, conversions: number, revenue: string, commission: string): Promise<UserCommissionTracking | undefined> {
    const tracking = await this.getUserCommissionTracking(userId);
    if (!tracking) return undefined;
    
    const updatedTracking = { 
      ...tracking, 
      totalClicks: (tracking.totalClicks || 0) + clicks,
      totalConversions: (tracking.totalConversions || 0) + conversions,
      totalRevenue: (parseFloat(tracking.totalRevenue || "0") + parseFloat(revenue)).toString(),
      totalCommissionEarned: (parseFloat(tracking.totalCommissionEarned || "0") + parseFloat(commission)).toString(),
      updatedAt: new Date() 
    };
    this.userCommissionTracking.set(tracking.id, updatedTracking);
    return updatedTracking;
  }

  // UTM Attribution and Lookup
  async resolveUserFromUtmSource(utmSource: string): Promise<{ userId: string; commissionRate: string } | null> {
    const tracking = await this.getUserCommissionTrackingByUtmSource(utmSource);
    if (!tracking || !tracking.isActive) return null;
    
    return {
      userId: tracking.userId,
      commissionRate: tracking.commissionRate || "0.1000"
    };
  }

  // Brand Commission Management Implementation
  async getBrandCommissionSettings(brandUserId: string): Promise<BrandCommissionSettings | undefined> {
    return Array.from(this.brandCommissionSettings.values())
      .find(settings => settings.brandUserId === brandUserId && settings.isActive);
  }

  async createBrandCommissionSettings(insertSettings: InsertBrandCommissionSettings): Promise<BrandCommissionSettings> {
    const id = randomUUID();
    const settings: BrandCommissionSettings = {
      ...insertSettings,
      id,
      // Ensure commission rates are strings (convert from numbers if needed)
      defaultCreatorCommissionRate: typeof insertSettings.defaultCreatorCommissionRate === 'number' 
        ? insertSettings.defaultCreatorCommissionRate.toString() 
        : insertSettings.defaultCreatorCommissionRate,
      defaultPublisherCommissionRate: typeof insertSettings.defaultPublisherCommissionRate === 'number'
        ? insertSettings.defaultPublisherCommissionRate.toString()
        : insertSettings.defaultPublisherCommissionRate,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.brandCommissionSettings.set(id, settings);
    return settings;
  }

  async updateBrandCommissionSettings(brandUserId: string, updates: Partial<BrandCommissionSettings>): Promise<BrandCommissionSettings | undefined> {
    const existing = await this.getBrandCommissionSettings(brandUserId);
    if (!existing) return undefined;

    const updated: BrandCommissionSettings = {
      ...existing,
      ...updates,
      updatedAt: new Date()
    };
    this.brandCommissionSettings.set(existing.id, updated);
    return updated;
  }

  async deleteBrandCommissionSettings(brandUserId: string): Promise<boolean> {
    const existing = await this.getBrandCommissionSettings(brandUserId);
    if (!existing) return false;

    this.brandCommissionSettings.delete(existing.id);
    return true;
  }

  // Brand Affiliate Relationships Implementation
  async getBrandAffiliateRelationships(brandUserId: string, filters?: {
    affiliateType?: "creator" | "publisher";
    relationshipStatus?: "pending" | "active" | "inactive" | "terminated";
    limit?: number;
    offset?: number;
  }): Promise<BrandAffiliateRelationship[]> {
    let relationships = Array.from(this.brandAffiliateRelationships.values())
      .filter(r => r.brandUserId === brandUserId && r.isActive);

    // Apply filters
    if (filters?.affiliateType) {
      relationships = relationships.filter(r => r.affiliateType === filters.affiliateType);
    }
    if (filters?.relationshipStatus) {
      relationships = relationships.filter(r => r.relationshipStatus === filters.relationshipStatus);
    }

    // Apply pagination
    const offset = filters?.offset || 0;
    const limit = filters?.limit || 20;
    
    return relationships
      .sort((a, b) => {
        const aTime = a.createdAt?.getTime() || 0;
        const bTime = b.createdAt?.getTime() || 0;
        return bTime - aTime;
      })
      .slice(offset, offset + limit);
  }

  async getBrandAffiliateRelationship(brandUserId: string, affiliateUserId: string): Promise<BrandAffiliateRelationship | undefined> {
    return Array.from(this.brandAffiliateRelationships.values())
      .find(r => r.brandUserId === brandUserId && r.affiliateUserId === affiliateUserId && r.isActive);
  }

  async createBrandAffiliateRelationship(insertRelationship: InsertBrandAffiliateRelationship): Promise<BrandAffiliateRelationship> {
    const id = randomUUID();
    const relationship: BrandAffiliateRelationship = {
      ...insertRelationship,
      id,
      customCommissionRate: insertRelationship.customCommissionRate 
        ? (typeof insertRelationship.customCommissionRate === 'number' 
           ? insertRelationship.customCommissionRate.toString() 
           : insertRelationship.customCommissionRate)
        : null,
      relationshipStatus: insertRelationship.relationshipStatus || "pending",
      totalSales: "0",
      totalCommissionEarned: "0",
      totalTransactions: 0,
      lastSaleAt: null,
      partnershipStartedAt: insertRelationship.relationshipStatus === "active" ? new Date() : null,
      notes: insertRelationship.notes || null,
      contractUrl: insertRelationship.contractUrl || null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.brandAffiliateRelationships.set(id, relationship);
    return relationship;
  }

  async updateBrandAffiliateRelationship(id: string, updates: Partial<BrandAffiliateRelationship>): Promise<BrandAffiliateRelationship | undefined> {
    const existing = this.brandAffiliateRelationships.get(id);
    if (!existing) return undefined;

    // If status is changing to active and partnershipStartedAt is not set, set it now
    if (updates.relationshipStatus === "active" && !existing.partnershipStartedAt) {
      updates.partnershipStartedAt = new Date();
    }

    const updated: BrandAffiliateRelationship = {
      ...existing,
      ...updates,
      updatedAt: new Date()
    };
    this.brandAffiliateRelationships.set(id, updated);
    return updated;
  }

  async deleteBrandAffiliateRelationship(id: string): Promise<boolean> {
    return this.brandAffiliateRelationships.delete(id);
  }

  async updateBrandAffiliateStats(id: string, salesAmount: string, commissionAmount: string): Promise<BrandAffiliateRelationship | undefined> {
    const existing = this.brandAffiliateRelationships.get(id);
    if (!existing) return undefined;

    const currentSales = parseFloat(existing.totalSales || "0");
    const currentCommission = parseFloat(existing.totalCommissionEarned || "0");
    const addedSales = parseFloat(salesAmount);
    const addedCommission = parseFloat(commissionAmount);

    const updated: BrandAffiliateRelationship = {
      ...existing,
      totalSales: (currentSales + addedSales).toFixed(2),
      totalCommissionEarned: (currentCommission + addedCommission).toFixed(2),
      totalTransactions: (existing.totalTransactions || 0) + 1,
      lastSaleAt: new Date(),
      updatedAt: new Date()
    };
    
    this.brandAffiliateRelationships.set(id, updated);
    return updated;
  }

  // Commission Rate Resolution for Brand Affiliates
  async getEffectiveCommissionRate(brandUserId: string, affiliateUserId: string, affiliateType: "creator" | "publisher"): Promise<number | null> {
    // First check if there's a specific relationship with custom rate
    const relationship = await this.getBrandAffiliateRelationship(brandUserId, affiliateUserId);
    
    if (relationship?.customCommissionRate) {
      return parseFloat(relationship.customCommissionRate);
    }

    // Fall back to brand's default rate for this affiliate type
    const brandSettings = await this.getBrandCommissionSettings(brandUserId);
    if (!brandSettings) return null;

    if (affiliateType === "creator") {
      return parseFloat(brandSettings.defaultCreatorCommissionRate);
    } else if (affiliateType === "publisher") {
      return parseFloat(brandSettings.defaultPublisherCommissionRate);
    }

    return null;
  }

  // Referral System Implementation
  async createReferral(referralData: InsertReferral & { referrerUserId: string }): Promise<Referral> {
    // Check for existing referral from same user to same email (enforce uniqueness constraint)
    const existingReferral = Array.from(this.referrals.values()).find(
      r => r.referrerUserId === referralData.referrerUserId && r.referredEmail === referralData.referredEmail
    );
    
    if (existingReferral) {
      throw new Error("You have already referred this person. Each email can only be referred once.");
    }

    const id = randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000)); // 30 days from now
    
    const referral: Referral = {
      id,
      referrerUserId: referralData.referrerUserId,
      referredFullName: referralData.referredFullName,
      referredEmail: referralData.referredEmail,
      referredCountry: referralData.referredCountry,
      referredInstagramHandle: referralData.referredInstagramHandle,
      referredProfileType: referralData.referredProfileType,
      status: "pending", // Always start as pending - server controlled
      subscriptionId: null,
      discountApplied: false,
      stripeDiscountId: null,
      referralReward: null,
      expiresAt,
      subscribedAt: null,
      discountAppliedAt: null,
      createdAt: now
    };
    
    this.referrals.set(id, referral);
    console.log(`[REFERRAL] Created new referral: ${id} from ${referralData.referrerUserId} to ${referralData.referredEmail}`);
    return referral;
  }

  async getReferralsByReferrer(referrerUserId: string, filters?: {
    status?: "pending" | "subscribed" | "expired";
    limit?: number;
    offset?: number;
  }): Promise<Referral[]> {
    let referrals = Array.from(this.referrals.values())
      .filter(r => r.referrerUserId === referrerUserId);
    
    // Apply status filter
    if (filters?.status) {
      referrals = referrals.filter(r => r.status === filters.status);
    }
    
    // Sort by creation date (newest first)
    referrals.sort((a, b) => {
      const aTime = a.createdAt?.getTime() || 0;
      const bTime = b.createdAt?.getTime() || 0;
      return bTime - aTime;
    });
    
    // Apply pagination
    const offset = filters?.offset || 0;
    const limit = filters?.limit || 50;
    
    return referrals.slice(offset, offset + limit);
  }

  async getReferral(id: string): Promise<Referral | undefined> {
    return this.referrals.get(id);
  }

  async updateReferralStatus(id: string, status: "pending" | "subscribed" | "expired", subscriptionId?: string): Promise<Referral | undefined> {
    const referral = this.referrals.get(id);
    if (!referral) return undefined;

    const now = new Date();
    const updated: Referral = {
      ...referral,
      status,
      subscriptionId: subscriptionId || referral.subscriptionId,
      subscribedAt: status === "subscribed" ? now : referral.subscribedAt
    };
    
    this.referrals.set(id, updated);
    console.log(`[REFERRAL] Updated referral ${id} status to ${status}`);
    return updated;
  }

  async getReferralByEmail(referredEmail: string): Promise<Referral | undefined> {
    return Array.from(this.referrals.values()).find(
      r => r.referredEmail === referredEmail && r.status === "pending"
    );
  }

  async getReferralByEmailAndReferrer(referrerUserId: string, referredEmail: string): Promise<Referral | undefined> {
    return Array.from(this.referrals.values()).find(
      r => r.referrerUserId === referrerUserId && r.referredEmail === referredEmail
    );
  }

  // Referral Analytics Implementation
  async getReferralAnalytics(userId: string): Promise<{
    totalReferrals: number;
    pendingReferrals: number;
    subscribedReferrals: number;
    expiredReferrals: number;
    totalDiscountEarned: string;
    conversionRate: number;
    monthlyTrends: Array<{
      month: string;
      referrals: number;
      conversions: number;
      discountEarned: string;
    }>;
    recentActivity: Referral[];
  }> {
    const userReferrals = Array.from(this.referrals.values())
      .filter(r => r.referrerUserId === userId);
    
    // Basic counts
    const totalReferrals = userReferrals.length;
    const pendingReferrals = userReferrals.filter(r => r.status === "pending").length;
    const subscribedReferrals = userReferrals.filter(r => r.status === "subscribed").length;
    const expiredReferrals = userReferrals.filter(r => r.status === "expired").length;
    
    // Calculate total discount earned
    const totalDiscountEarned = userReferrals
      .filter(r => r.referralReward)
      .reduce((total, r) => total + parseFloat(r.referralReward || '0'), 0)
      .toFixed(2);
    
    // Conversion rate
    const conversionRate = totalReferrals > 0 ? (subscribedReferrals / totalReferrals) * 100 : 0;
    
    // Monthly trends for the last 6 months
    const now = new Date();
    const monthlyTrends = [];
    
    for (let i = 5; i >= 0; i--) {
      const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStart = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
      const monthEnd = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0);
      
      const monthReferrals = userReferrals.filter(r => {
        if (!r.createdAt) return false;
        const createdAt = new Date(r.createdAt);
        return createdAt >= monthStart && createdAt <= monthEnd;
      });
      
      const monthConversions = monthReferrals.filter(r => r.status === "subscribed");
      const monthDiscountEarned = monthReferrals
        .filter(r => r.referralReward)
        .reduce((total, r) => total + parseFloat(r.referralReward || '0'), 0);
      
      monthlyTrends.push({
        month: targetDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short' }),
        referrals: monthReferrals.length,
        conversions: monthConversions.length,
        discountEarned: monthDiscountEarned.toFixed(2)
      });
    }
    
    // Recent activity (last 10 referrals)
    const recentActivity = userReferrals
      .sort((a, b) => {
        const aTime = a.createdAt?.getTime() || 0;
        const bTime = b.createdAt?.getTime() || 0;
        return bTime - aTime;
      })
      .slice(0, 10);
    
    return {
      totalReferrals,
      pendingReferrals,
      subscribedReferrals,
      expiredReferrals,
      totalDiscountEarned,
      conversionRate,
      monthlyTrends,
      recentActivity
    };
  }

  // Referral Conversion Processing Implementation
  async processReferralConversion(referralId: string, subscriptionData: {
    subscriptionId: string;
    subscriptionTier: string;
    subscriptionAmount: string;
    stripeDiscountId?: string;
    discountAmount?: string;
  }): Promise<{
    referral: Referral;
    discountAmount: string;
    discountPercentage: number;
  } | null> {
    const referral = this.referrals.get(referralId);
    if (!referral || referral.status !== "pending") {
      return null;
    }

    // Use provided discount amount or calculate 10% discount on subscription amount
    const subscriptionAmount = parseFloat(subscriptionData.subscriptionAmount);
    const discountPercentage = 10;
    const discountAmount = subscriptionData.discountAmount || 
      (subscriptionAmount * discountPercentage / 100).toFixed(2);

    // Update referral with conversion data
    const now = new Date();
    const updatedReferral: Referral = {
      ...referral,
      status: "subscribed",
      subscriptionId: subscriptionData.subscriptionId,
      subscribedAt: now,
      discountApplied: true,
      discountAppliedAt: now,
      referralReward: discountAmount,
      stripeDiscountId: subscriptionData.stripeDiscountId || referral.stripeDiscountId
    };

    this.referrals.set(referralId, updatedReferral);
    
    console.log(`[REFERRAL] Processed conversion for referral ${referralId}:`, {
      referrerUserId: referral.referrerUserId,
      subscriptionTier: subscriptionData.subscriptionTier,
      discountAmount,
      discountPercentage,
      stripeDiscountId: subscriptionData.stripeDiscountId,
      isAutomaticConversion: !!subscriptionData.stripeDiscountId
    });

    return {
      referral: updatedReferral,
      discountAmount,
      discountPercentage
    };
  }

  // Webhook Event Tracking Implementation
  async createWebhookEvent(insertEvent: InsertWebhookEvent): Promise<WebhookEvent> {
    const id = randomUUID();
    const now = new Date();
    const event: WebhookEvent = {
      ...insertEvent,
      id,
      processed: false,
      processedAt: null,
      processingResult: null,
      errorMessage: null,
      createdAt: now,
      metadata: insertEvent.metadata || null,
      subscriptionId: insertEvent.subscriptionId || null,
      customerId: insertEvent.customerId || null
    };
    
    this.webhookEvents.set(insertEvent.stripeEventId, event);
    console.log(`[WEBHOOK] Created webhook event record for ${insertEvent.stripeEventId} (${insertEvent.eventType})`);
    
    return event;
  }

  async getWebhookEvent(stripeEventId: string): Promise<WebhookEvent | undefined> {
    return this.webhookEvents.get(stripeEventId);
  }

  async markWebhookEventProcessed(
    stripeEventId: string, 
    result: "success" | "error" | "skipped", 
    errorMessage?: string
  ): Promise<WebhookEvent | undefined> {
    const event = this.webhookEvents.get(stripeEventId);
    if (!event) {
      return undefined;
    }

    const updatedEvent: WebhookEvent = {
      ...event,
      processed: true,
      processedAt: new Date(),
      processingResult: result,
      errorMessage: errorMessage || null
    };

    this.webhookEvents.set(stripeEventId, updatedEvent);
    console.log(`[WEBHOOK] Marked event ${stripeEventId} as processed with result: ${result}`, errorMessage ? { error: errorMessage } : {});
    
    return updatedEvent;
  }

  async isWebhookEventProcessed(stripeEventId: string): Promise<boolean> {
    const event = this.webhookEvents.get(stripeEventId);
    return event?.processed === true;
  }

  // ========================================
  // Playlist Management Implementation
  // ========================================

  async getPlaylists(userId: string): Promise<Playlist[]> {
    return Array.from(this.playlists.values()).filter(playlist => playlist.userId === userId);
  }

  async getPlaylistById(id: string): Promise<Playlist | undefined> {
    return this.playlists.get(id);
  }

  async createPlaylist(insertPlaylist: InsertPlaylist & { userId: string }): Promise<Playlist> {
    const id = randomUUID();
    const now = new Date();
    const playlist: Playlist = {
      ...insertPlaylist,
      id,
      totalViews: 0,
      totalClicks: 0,
      totalRevenue: "0.00",
      conversionRate: "0.0",
      avgEngagementRate: "0.0",
      createdAt: now,
      updatedAt: now,
      thumbnail: null,
      description: insertPlaylist.description || null,
      isPublic: insertPlaylist.isPublic || null
    };

    this.playlists.set(id, playlist);
    return playlist;
  }

  async updatePlaylist(id: string, updates: Partial<Playlist>): Promise<Playlist | undefined> {
    const playlist = this.playlists.get(id);
    if (!playlist) return undefined;

    const updatedPlaylist = { ...playlist, ...updates, updatedAt: new Date() };
    this.playlists.set(id, updatedPlaylist);
    return updatedPlaylist;
  }

  async deletePlaylist(id: string): Promise<boolean> {
    // Remove all videos from this playlist first
    const playlistVideosToRemove = Array.from(this.playlistVideos.values()).filter(
      pv => pv.playlistId === id
    );
    playlistVideosToRemove.forEach(pv => this.playlistVideos.delete(pv.id));

    return this.playlists.delete(id);
  }

  async getPlaylistVideos(playlistId: string): Promise<Array<PlaylistVideo & { video: Video }>> {
    const playlistVideos = Array.from(this.playlistVideos.values())
      .filter(pv => pv.playlistId === playlistId)
      .sort((a, b) => a.position - b.position);

    const result: Array<PlaylistVideo & { video: Video }> = [];
    
    for (const pv of playlistVideos) {
      const video = this.videos.get(pv.videoId);
      if (video) {
        result.push({ ...pv, video });
      }
    }

    return result;
  }

  async addVideoToPlaylist(insertPlaylistVideo: InsertPlaylistVideo): Promise<PlaylistVideo> {
    const id = randomUUID();
    const now = new Date();
    const playlistVideo: PlaylistVideo = {
      ...insertPlaylistVideo,
      id,
      views: 0,
      clicks: 0,
      revenue: "0.00",
      engagementRate: "0.0",
      addedAt: now
    };

    this.playlistVideos.set(id, playlistVideo);

    // Update playlist video count
    const playlist = this.playlists.get(insertPlaylistVideo.playlistId);
    if (playlist) {
      const updatedPlaylist = { 
        ...playlist, 
        updatedAt: now
      };
      this.playlists.set(playlist.id, updatedPlaylist);
    }

    return playlistVideo;
  }

  async removeVideoFromPlaylist(playlistId: string, videoId: string): Promise<boolean> {
    const playlistVideo = Array.from(this.playlistVideos.values()).find(
      pv => pv.playlistId === playlistId && pv.videoId === videoId
    );

    if (!playlistVideo) return false;

    this.playlistVideos.delete(playlistVideo.id);

    // Update playlist video count
    const playlist = this.playlists.get(playlistId);
    if (playlist) {
      const updatedPlaylist = { 
        ...playlist, 
        updatedAt: new Date()
      };
      this.playlists.set(playlist.id, updatedPlaylist);
    }

    return true;
  }

  // =====================================================
  // REFERRAL REWARDS TRACKING IMPLEMENTATION
  // =====================================================

  // Referral Event Management
  async createReferralEvent(eventData: InsertReferralEvent): Promise<ReferralEvent> {
    const id = randomUUID();
    const event: ReferralEvent = {
      ...eventData,
      id,
      // Convert undefined to null for ReferralEvent type compatibility
      videoId: eventData.videoId ?? null,
      productId: eventData.productId ?? null,
      utmSource: eventData.utmSource ?? null,
      utmMedium: eventData.utmMedium ?? null,
      utmCampaign: eventData.utmCampaign ?? null,
      utmContent: eventData.utmContent ?? null,
      transactionValue: eventData.transactionValue ?? null,
      visitorSessionId: eventData.visitorSessionId ?? null,
      visitorIpAddress: eventData.visitorIpAddress ?? null,
      visitorUserAgent: eventData.visitorUserAgent ?? null,
      visitorCountry: eventData.visitorCountry ?? null,
      referrerUrl: eventData.referrerUrl ?? null,
      destinationUrl: eventData.destinationUrl ?? null,
      embedWebsiteDomain: eventData.embedWebsiteDomain ?? null,
      metadata: eventData.metadata ?? null,
      isEligibleForReward: eventData.isEligibleForReward ?? true,
      rewardCalculated: false,
      rewardAmount: eventData.rewardAmount ?? null,
      rewardProcessedAt: null,
      eventTimestamp: new Date(),
      createdAt: new Date()
    };
    this.referralEvents.set(id, event);
    return event;
  }

  async getReferralEvent(id: string): Promise<ReferralEvent | undefined> {
    return this.referralEvents.get(id);
  }

  async getReferralEventsByUser(userId: string, options: {
    eventType?: string;
    dateFrom?: Date;
    dateTo?: Date;
    limit?: number;
    offset?: number;
  } = {}): Promise<ReferralEvent[]> {
    let events = Array.from(this.referralEvents.values())
      .filter(event => event.referrerUserId === userId);

    // Apply filters
    if (options.eventType) {
      events = events.filter(event => event.eventType === options.eventType);
    }
    if (options.dateFrom) {
      events = events.filter(event => event.eventTimestamp && event.eventTimestamp >= options.dateFrom!);
    }
    if (options.dateTo) {
      events = events.filter(event => event.eventTimestamp && event.eventTimestamp <= options.dateTo!);
    }

    // Sort by timestamp descending
    events.sort((a, b) => (b.eventTimestamp?.getTime() ?? 0) - (a.eventTimestamp?.getTime() ?? 0));

    // Apply pagination
    const offset = options.offset || 0;
    const limit = options.limit || 100;
    return events.slice(offset, offset + limit);
  }

  async getRecentReferralEvents(userId: string, timeframeMs: number): Promise<ReferralEvent[]> {
    const cutoffTime = new Date(Date.now() - timeframeMs);
    return Array.from(this.referralEvents.values())
      .filter(event => 
        event.referrerUserId === userId && 
        event.eventTimestamp && event.eventTimestamp >= cutoffTime
      )
      .sort((a, b) => (b.eventTimestamp?.getTime() ?? 0) - (a.eventTimestamp?.getTime() ?? 0));
  }

  async getUserReferralEventStats(userId: string, startDate: Date, endDate: Date): Promise<{
    eventCount: number;
    rewardTotal: number;
    lastEventTime?: Date;
  }> {
    const events = Array.from(this.referralEvents.values())
      .filter(event => 
        event.referrerUserId === userId &&
        event.eventTimestamp && event.eventTimestamp >= startDate &&
        event.eventTimestamp && event.eventTimestamp <= endDate
      );

    const eventCount = events.length;
    const rewardTotal = events.reduce((total, event) => {
      return total + (event.rewardAmount ? parseFloat(event.rewardAmount) : 0);
    }, 0);
    const lastEventTime = events.length > 0 
      ? new Date(Math.max(...events.map(e => e.eventTimestamp?.getTime() ?? 0)))
      : undefined;

    return { eventCount, rewardTotal, lastEventTime };
  }

  // Referral Reward Management
  async createReferralReward(rewardData: InsertReferralReward): Promise<ReferralReward> {
    const id = randomUUID();
    const reward: ReferralReward = {
      ...rewardData,
      id,
      eventCount: rewardData.eventCount ?? 0,
      deductions: rewardData.deductions ?? null,
      calculationMetadata: rewardData.calculationMetadata ?? null,
      status: 'pending',
      approvalStatus: null,
      sourceVideoIds: rewardData.sourceVideoIds ?? [],
      sourceProductIds: rewardData.sourceProductIds ?? [],
      sourceEventIds: rewardData.sourceEventIds ?? [],
      payoutMethod: null,
      payoutReference: null,
      paidAt: null,
      adminNotes: null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.referralRewards.set(id, reward);
    return reward;
  }

  async getReferralReward(id: string): Promise<ReferralReward | undefined> {
    return this.referralRewards.get(id);
  }

  async getReferralRewardsByUser(userId: string, options: {
    status?: string;
    rewardType?: string;
    dateFrom?: Date;
    dateTo?: Date;
    limit?: number;
    offset?: number;
  } = {}): Promise<ReferralReward[]> {
    let rewards = Array.from(this.referralRewards.values())
      .filter(reward => reward.userId === userId);

    // Apply filters
    if (options.status) {
      rewards = rewards.filter(reward => reward.status === options.status);
    }
    if (options.rewardType) {
      rewards = rewards.filter(reward => reward.rewardType === options.rewardType);
    }
    if (options.dateFrom) {
      rewards = rewards.filter(reward => reward.createdAt && reward.createdAt >= options.dateFrom!);
    }
    if (options.dateTo) {
      rewards = rewards.filter(reward => reward.createdAt && reward.createdAt <= options.dateTo!);
    }

    // Sort by creation date descending
    rewards.sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));

    // Apply pagination
    const offset = options.offset || 0;
    const limit = options.limit || 100;
    return rewards.slice(offset, offset + limit);
  }

  async updateReferralRewardStatus(id: string, status: string, metadata?: Record<string, any>): Promise<ReferralReward | undefined> {
    const reward = this.referralRewards.get(id);
    if (!reward) return undefined;

    const updatedReward: ReferralReward = {
      ...reward,
      status,
      updatedAt: new Date(),
      ...(metadata && { calculationMetadata: metadata })
    };

    if (status === 'paid') {
      updatedReward.paidAt = new Date();
    }

    this.referralRewards.set(id, updatedReward);
    return updatedReward;
  }

  // Referral Payout Management
  async createReferralPayout(payoutData: InsertReferralPayout): Promise<ReferralPayout> {
    const id = randomUUID();
    const payout: ReferralPayout = {
      ...payoutData,
      id,
      paymentProvider: payoutData.paymentProvider ?? null,
      processingFees: payoutData.processingFees ?? null,
      recipientName: payoutData.recipientName ?? null,
      status: 'pending',
      processingStartedAt: null,
      completedAt: null,
      failedAt: null,
      externalPaymentId: null,
      externalPaymentStatus: null,
      paymentMetadata: null,
      recipientPaymentDetails: null,
      errorMessage: null,
      retryCount: 0,
      maxRetries: 3,
      nextRetryAt: null,
      rewardIds: payoutData.rewardIds ?? [],
      adminApprovalRequired: false,
      adminApprovedBy: null,
      adminApprovedAt: null,
      complianceStatus: null,
      taxReportingRequired: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.referralPayouts.set(id, payout);
    return payout;
  }

  async getReferralPayout(id: string): Promise<ReferralPayout | undefined> {
    return this.referralPayouts.get(id);
  }

  async getReferralPayoutsByUser(userId: string, options: {
    status?: string;
    dateFrom?: Date;
    dateTo?: Date;
    limit?: number;
  } = {}): Promise<ReferralPayout[]> {
    let payouts = Array.from(this.referralPayouts.values())
      .filter(payout => payout.userId === userId);

    // Apply filters
    if (options.status) {
      payouts = payouts.filter(payout => payout.status === options.status);
    }
    if (options.dateFrom) {
      payouts = payouts.filter(payout => payout.createdAt && payout.createdAt >= options.dateFrom!);
    }
    if (options.dateTo) {
      payouts = payouts.filter(payout => payout.createdAt && payout.createdAt <= options.dateTo!);
    }

    // Sort by creation date descending
    payouts.sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));

    // Apply limit
    const limit = options.limit || 100;
    return payouts.slice(0, limit);
  }

  async updateReferralPayoutStatus(id: string, status: string, metadata?: Record<string, any>): Promise<ReferralPayout | undefined> {
    const payout = this.referralPayouts.get(id);
    if (!payout) return undefined;

    const updatedPayout: ReferralPayout = {
      ...payout,
      status,
      updatedAt: new Date(),
      ...(metadata && { paymentMetadata: metadata })
    };

    // Update status-specific timestamps
    switch (status) {
      case 'processing':
        updatedPayout.processingStartedAt = new Date();
        break;
      case 'completed':
        updatedPayout.completedAt = new Date();
        break;
      case 'failed':
        updatedPayout.failedAt = new Date();
        break;
    }

    this.referralPayouts.set(id, updatedPayout);
    return updatedPayout;
  }

  // Referral Reward Configuration
  async createReferralRewardConfig(configData: InsertReferralRewardConfig): Promise<ReferralRewardConfig> {
    const id = randomUUID();
    const config: ReferralRewardConfig = {
      ...configData,
      id,
      tierLevel: configData.tierLevel ?? 'standard',
      viewRewardRate: configData.viewRewardRate ?? '0.0100',
      clickRewardRate: configData.clickRewardRate ?? '0.0500',
      conversionRewardRate: configData.conversionRewardRate ?? '1.0000',
      saleCommissionRate: configData.saleCommissionRate ?? '0.0500',
      volumeBonusThreshold: configData.volumeBonusThreshold ?? 1000,
      volumeBonusMultiplier: configData.volumeBonusMultiplier ?? '1.20',
      qualityScoreMultiplier: configData.qualityScoreMultiplier ?? '1.00',
      dailyRewardCap: configData.dailyRewardCap ?? '100.00',
      monthlyRewardCap: configData.monthlyRewardCap ?? '5000.00',
      minimumPayoutThreshold: configData.minimumPayoutThreshold ?? '25.00',
      maxEventsPerSession: configData.maxEventsPerSession ?? 50,
      cooldownPeriodHours: configData.cooldownPeriodHours ?? 24,
      requireUniqueVisitors: configData.requireUniqueVisitors ?? true,
      fraudDetectionEnabled: configData.fraudDetectionEnabled ?? true,
      isActive: true,
      effectiveFromDate: configData.effectiveFromDate ?? new Date(),
      effectiveToDate: configData.effectiveToDate ?? null,
      configMetadata: configData.configMetadata ?? null,
      createdBy: null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.referralRewardConfigs.set(id, config);
    return config;
  }

  async getReferralRewardConfig(id: string): Promise<ReferralRewardConfig | undefined> {
    return this.referralRewardConfigs.get(id);
  }

  async getActiveRewardConfig(userType: string, tierLevel: string): Promise<ReferralRewardConfig | null> {
    const now = new Date();
    const configs = Array.from(this.referralRewardConfigs.values())
      .filter(config => 
        config.userType === userType &&
        config.tierLevel === tierLevel &&
        config.isActive &&
        config.effectiveFromDate && config.effectiveFromDate <= now &&
        (config.effectiveToDate === null || config.effectiveToDate > now)
      );
    
    // Return the most recent config
    return configs.length > 0 
      ? configs.sort((a, b) => (b.effectiveFromDate?.getTime() ?? 0) - (a.effectiveFromDate?.getTime() ?? 0))[0]
      : null;
  }

  async updateReferralRewardConfig(id: string, updates: Partial<ReferralRewardConfig>): Promise<ReferralRewardConfig | undefined> {
    const config = this.referralRewardConfigs.get(id);
    if (!config) return undefined;

    const updatedConfig: ReferralRewardConfig = {
      ...config,
      ...updates,
      updatedAt: new Date()
    };

    this.referralRewardConfigs.set(id, updatedConfig);
    return updatedConfig;
  }

  // User Balance Management
  async updateUserReferralBalance(userId: string, rewardAmount: number): Promise<User | undefined> {
    const user = this.users.get(userId);
    if (!user) return undefined;

    const currentBalance = parseFloat(user.referralRewardsBalance || '0');
    const currentTotal = parseFloat(user.totalReferralRewards || '0');

    const updatedUser: User = {
      ...user,
      referralRewardsBalance: (currentBalance + rewardAmount).toFixed(2),
      totalReferralRewards: (currentTotal + rewardAmount).toFixed(2),
      lastReferralRewardAt: new Date(),
      updatedAt: new Date()
    };

    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  async getUserReferralMetrics(userId: string): Promise<{
    totalEvents: number;
    totalClicks: number;
    totalConversions: number;
    totalRevenue: number;
    conversionRate: number;
    averageRevenuePerClick: number;
  } | null> {
    const events = Array.from(this.referralEvents.values())
      .filter(event => event.referrerUserId === userId);

    if (events.length === 0) return null;

    const totalEvents = events.length;
    const totalClicks = events.filter(e => e.eventType === 'click').length;
    const totalConversions = events.filter(e => e.eventType === 'conversion' || e.eventType === 'sale').length;
    const totalRevenue = events.reduce((total, event) => {
      if (event.eventType === 'sale' && event.transactionValue) {
        return total + parseFloat(event.transactionValue);
      }
      return total;
    }, 0);

    const conversionRate = totalClicks > 0 ? totalConversions / totalClicks : 0;
    const averageRevenuePerClick = totalClicks > 0 ? totalRevenue / totalClicks : 0;

    return {
      totalEvents,
      totalClicks,
      totalConversions,
      totalRevenue,
      conversionRate,
      averageRevenuePerClick
    };
  }

  // Referral Analytics and Reporting
  async getReferralAnalyticsByUser(userId: string, options: {
    groupBy: 'day' | 'week' | 'month' | 'video' | 'event_type';
    dateFrom?: Date;
    dateTo?: Date;
    limit?: number;
  }): Promise<Array<{
    period: string;
    eventCount: number;
    rewardAmount: number;
    eventType?: string;
    videoId?: string;
  }>> {
    let events = Array.from(this.referralEvents.values())
      .filter(event => event.referrerUserId === userId);

    // Apply date filters
    if (options.dateFrom) {
      events = events.filter(event => event.eventTimestamp && event.eventTimestamp >= options.dateFrom!);
    }
    if (options.dateTo) {
      events = events.filter(event => event.eventTimestamp && event.eventTimestamp <= options.dateTo!);
    }

    // Group and aggregate data
    const grouped = new Map<string, { eventCount: number; rewardAmount: number; eventType?: string; videoId?: string }>();

    events.forEach(event => {
      let key: string;
      let groupData: { eventType?: string; videoId?: string } = {};

      switch (options.groupBy) {
        case 'day':
          key = event.eventTimestamp?.toISOString().split('T')[0] ?? 'unknown';
          break;
        case 'week':
          if (event.eventTimestamp) {
            const weekStart = new Date(event.eventTimestamp);
            weekStart.setDate(weekStart.getDate() - weekStart.getDay());
            key = weekStart.toISOString().split('T')[0];
          } else {
            key = 'unknown';
          }
          break;
        case 'month':
          key = event.eventTimestamp ? `${event.eventTimestamp.getFullYear()}-${String(event.eventTimestamp.getMonth() + 1).padStart(2, '0')}` : 'unknown';
          break;
        case 'video':
          key = event.videoId ?? 'unknown';
          groupData.videoId = event.videoId ?? undefined;
          break;
        case 'event_type':
          key = event.eventType;
          groupData.eventType = event.eventType;
          break;
        default:
          key = 'all';
      }

      const existing = grouped.get(key) || { eventCount: 0, rewardAmount: 0, ...groupData };
      existing.eventCount++;
      existing.rewardAmount += event.rewardAmount ? parseFloat(event.rewardAmount) : 0;
      grouped.set(key, existing);
    });

    // Convert to array and sort
    const result = Array.from(grouped.entries()).map(([period, data]) => ({
      period,
      ...data
    }));

    // Sort by period/key
    result.sort((a, b) => a.period.localeCompare(b.period));

    // Apply limit
    if (options.limit) {
      return result.slice(0, options.limit);
    }

    return result;
  }

  async getReferralLeaderboard(options: {
    userType?: string;
    timeframe: 'day' | 'week' | 'month' | 'all';
    metric: 'events' | 'rewards' | 'conversions';
    limit?: number;
  }): Promise<Array<{
    userId: string;
    userName: string;
    userType: string;
    totalValue: number;
    rank: number;
  }>> {
    // Calculate timeframe cutoff
    let cutoffDate: Date | undefined;
    const now = new Date();
    
    switch (options.timeframe) {
      case 'day':
        cutoffDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'week':
        cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'all':
      default:
        cutoffDate = undefined;
    }

    // Filter users by type if specified
    let users = Array.from(this.users.values());
    if (options.userType) {
      users = users.filter(user => user.userType === options.userType);
    }

    // Calculate metrics for each user
    const userMetrics = await Promise.all(users.map(async (user) => {
      let events = Array.from(this.referralEvents.values())
        .filter(event => event.referrerUserId === user.id);

      if (cutoffDate) {
        events = events.filter(event => event.eventTimestamp && event.eventTimestamp >= cutoffDate);
      }

      let totalValue = 0;
      switch (options.metric) {
        case 'events':
          totalValue = events.length;
          break;
        case 'rewards':
          totalValue = events.reduce((total, event) => {
            return total + (event.rewardAmount ? parseFloat(event.rewardAmount) : 0);
          }, 0);
          break;
        case 'conversions':
          totalValue = events.filter(event => 
            event.eventType === 'conversion' || event.eventType === 'sale'
          ).length;
          break;
      }

      return {
        userId: user.id,
        userName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || 'Unknown',
        userType: user.userType || 'creator',
        totalValue
      };
    }));

    // Sort by totalValue descending and add rank
    const sorted = userMetrics
      .filter(metric => metric.totalValue > 0)
      .sort((a, b) => b.totalValue - a.totalValue)
      .map((metric, index) => ({
        ...metric,
        rank: index + 1
      }));

    // Apply limit
    const limit = options.limit || 10;
    return sorted.slice(0, limit);
  }

  // Initialize default reward configurations
  private initializeDefaultRewardConfigs(): void {
    const defaultConfigs = [
      {
        userType: 'creator',
        tierLevel: 'standard',
        viewRewardRate: '0.0100', // $0.01 per view
        clickRewardRate: '0.0500', // $0.05 per click
        conversionRewardRate: '1.0000', // $1.00 per conversion
        saleCommissionRate: '0.0500' // 5% commission on sales
      },
      {
        userType: 'brand',
        tierLevel: 'standard', 
        viewRewardRate: '0.0050', // $0.005 per view
        clickRewardRate: '0.0250', // $0.025 per click
        conversionRewardRate: '0.5000', // $0.50 per conversion
        saleCommissionRate: '0.0300' // 3% commission on sales
      },
      {
        userType: 'publisher',
        tierLevel: 'standard',
        viewRewardRate: '0.0075', // $0.0075 per view
        clickRewardRate: '0.0375', // $0.0375 per click
        conversionRewardRate: '0.7500', // $0.75 per conversion
        saleCommissionRate: '0.0400' // 4% commission on sales
      }
    ];

    defaultConfigs.forEach(async (config) => {
      await this.createReferralRewardConfig(config as InsertReferralRewardConfig);
    });
  }

  // =====================================================
  // EVENT FINGERPRINTS FOR DEDUPLICATION (SECURITY)
  // =====================================================

  async getEventFingerprint(fingerprint: string): Promise<EventFingerprint | undefined> {
    return this.eventFingerprints.get(fingerprint);
  }

  async createEventFingerprint(fingerprintData: InsertEventFingerprint): Promise<EventFingerprint> {
    const newFingerprint: EventFingerprint = {
      id: randomUUID(),
      ...fingerprintData,
      metadata: fingerprintData.metadata ?? {},
      timestamp: fingerprintData.timestamp || new Date(),
    };
    
    this.eventFingerprints.set(newFingerprint.fingerprint, newFingerprint);
    return newFingerprint;
  }

  async cleanupExpiredFingerprints(retentionMs: number): Promise<number> {
    const now = Date.now();
    let cleanedCount = 0;
    
    for (const [fingerprint, fingerprintData] of Array.from(this.eventFingerprints.entries())) {
      const age = now - fingerprintData.timestamp.getTime();
      if (age > retentionMs) {
        this.eventFingerprints.delete(fingerprint);
        cleanedCount++;
      }
    }
    
    return cleanedCount;
  }

  // =====================================================
  // EMBED DOMAIN ALLOWLIST (SECURITY)
  // =====================================================

  async getEmbedDomainAllowlist(userId: string): Promise<EmbedDomainAllowlist[]> {
    return Array.from(this.embedDomainAllowlists.values())
      .filter(allowlist => allowlist.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createEmbedDomainAllowlist(allowlistData: InsertEmbedDomainAllowlist): Promise<EmbedDomainAllowlist> {
    const newAllowlist: EmbedDomainAllowlist = {
      id: randomUUID(),
      ...allowlistData,
      notes: allowlistData.notes ?? null,
      createdBy: allowlistData.createdBy ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.embedDomainAllowlists.set(newAllowlist.id, newAllowlist);
    
    console.log(`[SECURITY] Created domain allowlist entry: ${allowlistData.domain} for user ${allowlistData.userId}`);
    return newAllowlist;
  }

  async updateEmbedDomainAllowlist(id: string, updates: UpdateEmbedDomainAllowlist): Promise<EmbedDomainAllowlist | undefined> {
    const allowlist = this.embedDomainAllowlists.get(id);
    if (!allowlist) return undefined;
    
    const updatedAllowlist = { 
      ...allowlist, 
      ...updates, 
      updatedAt: new Date() 
    };
    this.embedDomainAllowlists.set(id, updatedAllowlist);
    
    console.log(`[SECURITY] Updated domain allowlist entry: ${id}`);
    return updatedAllowlist;
  }

  async deleteEmbedDomainAllowlist(id: string): Promise<boolean> {
    const deleted = this.embedDomainAllowlists.delete(id);
    if (deleted) {
      console.log(`[SECURITY] Deleted domain allowlist entry: ${id}`);
    }
    return deleted;
  }

  async getAllEmbedDomainAllowlists(): Promise<EmbedDomainAllowlist[]> {
    return Array.from(this.embedDomainAllowlists.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  // =====================================================
  // CAREER SUBMISSIONS (CRM)
  // =====================================================

  async getAllCareerSubmissions(): Promise<CareerSubmission[]> {
    return Array.from(this.careerSubmissions.values())
      .sort((a, b) => (b.submittedAt?.getTime() ?? 0) - (a.submittedAt?.getTime() ?? 0));
  }

  async getCareerSubmission(id: string): Promise<CareerSubmission | undefined> {
    return this.careerSubmissions.get(id);
  }

  async createCareerSubmission(submissionData: InsertCareerSubmission): Promise<CareerSubmission> {
    const newSubmission: CareerSubmission = {
      id: randomUUID(),
      ...submissionData,
      status: submissionData.status ?? 'pending',
      submittedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.careerSubmissions.set(newSubmission.id, newSubmission);
    
    console.log(`[CRM] Created career submission: ${submissionData.position} application from ${submissionData.name}`);
    return newSubmission;
  }

  async updateCareerSubmission(id: string, updates: UpdateCareerSubmission): Promise<CareerSubmission | undefined> {
    const submission = this.careerSubmissions.get(id);
    if (!submission) return undefined;
    
    const updatedSubmission = { 
      ...submission, 
      ...updates, 
      updatedAt: new Date() 
    };
    this.careerSubmissions.set(id, updatedSubmission);
    
    console.log(`[CRM] Updated career submission: ${id}`);
    return updatedSubmission;
  }

  async deleteCareerSubmission(id: string): Promise<boolean> {
    const deleted = this.careerSubmissions.delete(id);
    if (deleted) {
      console.log(`[CRM] Deleted career submission: ${id}`);
    }
    return deleted;
  }

  // =====================================================
  // CAROUSEL SETTINGS
  // =====================================================

  async getGlobalCarouselSettings(userId: string): Promise<GlobalCarouselSettings | undefined> {
    return Array.from(this.globalCarouselSettings.values()).find(s => s.userId === userId);
  }

  async setGlobalCarouselSettings(userId: string, settings: CarouselConfig): Promise<GlobalCarouselSettings> {
    const existing = await this.getGlobalCarouselSettings(userId);
    
    if (existing) {
      const updated: GlobalCarouselSettings = {
        ...existing,
        settings,
        updatedAt: new Date(),
      };
      this.globalCarouselSettings.set(existing.id, updated);
      console.log(`[CAROUSEL] Updated global carousel settings for user: ${userId}`);
      return updated;
    } else {
      const newSettings: GlobalCarouselSettings = {
        id: randomUUID(),
        userId,
        settings,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.globalCarouselSettings.set(newSettings.id, newSettings);
      console.log(`[CAROUSEL] Created global carousel settings for user: ${userId}`);
      return newSettings;
    }
  }

  // User-specific analytics and video methods needed by routes
  async getUserVideos(userId: string): Promise<Video[]> {
    return Array.from(this.videos.values()).filter(video => video.userId === userId);
  }

  async getAnalyticsForUser(userId: string): Promise<Analytics[]> {
    // Get all videos for the user first
    const userVideos = await this.getUserVideos(userId);
    const userVideoIds = new Set(userVideos.map(v => v.id));
    
    // Filter analytics for user's videos
    return Array.from(this.analytics.values()).filter(analytics => 
      analytics.videoId && userVideoIds.has(analytics.videoId)
    );
  }

  async getUserReferrals(userId: string): Promise<Referral[]> {
    return Array.from(this.referrals.values()).filter(referral => 
      referral.referrerUserId === userId
    );
  }
}

export const storage = new MemStorage();
