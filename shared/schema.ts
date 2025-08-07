import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  userType: text("user_type").notNull().default("creator"), // "brand" or "creator"
  subscriptionTier: text("subscription_tier"), // "basic", "premium", "enterprise"
  subscriptionStatus: text("subscription_status").default("inactive"), // "active", "inactive", "cancelled"
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionEndsAt: timestamp("subscription_ends_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const videos = pgTable("videos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  filename: text("filename").notNull(),
  objectPath: text("object_path").notNull(),
  thumbnailPath: text("thumbnail_path"),
  duration: integer("duration"), // in seconds
  status: text("status").notNull().default("processing"), // processing, ready, error
  aiAnalysis: jsonb("ai_analysis"), // OpenAI Vision results
  views: integer("views").default(0),
  carouselConfig: jsonb("carousel_config"), // Carousel configuration settings
  createdAt: timestamp("created_at").defaultNow(),
});

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  imageUrl: text("image_url"),
  category: text("category"),
  isActive: boolean("is_active").default(true),
  externalId: text("external_id"), // for API integration
  affiliateUrl: text("affiliate_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const videoProducts = pgTable("video_products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: varchar("video_id").notNull().references(() => videos.id),
  productId: varchar("product_id").notNull().references(() => products.id),
  xPosition: integer("x_position").notNull(), // overlay position
  yPosition: integer("y_position").notNull(),
  startTime: integer("start_time"), // when overlay appears (seconds)
  endTime: integer("end_time"), // when overlay disappears (seconds)
  clicks: integer("clicks").default(0),
});

export const affiliates = pgTable("affiliates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  email: text("email").notNull(),
  type: text("type").notNull(), // "talent" or "distributor"
  commissionRate: decimal("commission_rate", { precision: 5, scale: 4 }).notNull(), // 0.1000 for 10%
  totalSales: decimal("total_sales", { precision: 12, scale: 2 }).default("0"),
  totalCommission: decimal("total_commission", { precision: 12, scale: 2 }).default("0"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const sales = pgTable("sales", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: varchar("video_id").notNull().references(() => videos.id),
  productId: varchar("product_id").notNull().references(() => products.id),
  affiliateId: varchar("affiliate_id").references(() => affiliates.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  commission: decimal("commission", { precision: 10, scale: 2 }),
  utmSource: text("utm_source"),
  utmMedium: text("utm_medium"),
  utmCampaign: text("utm_campaign"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const analytics = pgTable("analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: varchar("video_id").notNull().references(() => videos.id),
  eventType: text("event_type").notNull(), // view, click, purchase
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// New table for subscription plans
export const subscriptionPlans = pgTable("subscription_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  userType: text("user_type").notNull(), // "brand" or "creator"
  tier: text("tier").notNull(), // "basic", "premium", "enterprise"
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  billingCycle: text("billing_cycle").notNull(), // "monthly", "yearly"
  stripePriceId: text("stripe_price_id"),
  features: jsonb("features"), // Array of features included
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Carousel configuration type definition
export const carouselConfigSchema = z.object({
  position: z.enum(["bottom-left", "bottom-center", "bottom-right", "top-left", "top-center", "top-right", "center"]).default("bottom-center"),
  buttonText: z.string().default("Shop Now"),
  typography: z.object({
    fontFamily: z.string().default("Aileron"),
    fontSize: z.number().default(14),
    fontWeight: z.enum(["normal", "bold"]).default("normal"),
    color: z.string().default("#ffffff"),
  }),
  style: z.object({
    backgroundColor: z.string().default("#885646"),
    borderRadius: z.number().default(8),
    buttonShape: z.enum(["rectangle", "rounded", "pill"]).default("rounded"),
    size: z.enum(["small", "medium", "large"]).default("medium"),
  }),
  behavior: z.object({
    showDuringPlayback: z.boolean().default(true),
    showOnlyAtEnd: z.boolean().default(false),
    autoHide: z.boolean().default(false),
    hideAfterSeconds: z.number().default(5),
  }),
  productDisplay: z.object({
    showFeaturedImage: z.boolean().default(true),
    showFeaturedVideo: z.boolean().default(false),
    maxProducts: z.number().default(5),
    layoutStyle: z.enum(["horizontal", "vertical", "grid"]).default("horizontal"),
  }),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
  userType: true,
});

export const insertVideoSchema = createInsertSchema(videos).pick({
  title: true,
  description: true,
  filename: true,
  objectPath: true,
  carouselConfig: true,
});

export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).pick({
  name: true,
  userType: true,
  tier: true,
  price: true,
  billingCycle: true,
  stripePriceId: true,
  features: true,
});

export const insertProductSchema = createInsertSchema(products).pick({
  title: true,
  description: true,
  price: true,
  imageUrl: true,
  category: true,
  affiliateUrl: true,
});

export const insertVideoProductSchema = createInsertSchema(videoProducts).pick({
  videoId: true,
  productId: true,
  xPosition: true,
  yPosition: true,
  startTime: true,
  endTime: true,
});

export const insertAffiliateSchema = createInsertSchema(affiliates).pick({
  name: true,
  email: true,
  type: true,
  commissionRate: true,
});

export const insertSaleSchema = createInsertSchema(sales).pick({
  videoId: true,
  productId: true,
  affiliateId: true,
  amount: true,
  commission: true,
  utmSource: true,
  utmMedium: true,
  utmCampaign: true,
});

export const insertAnalyticsSchema = createInsertSchema(analytics).pick({
  videoId: true,
  eventType: true,
  metadata: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type Video = typeof videos.$inferSelect;

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

export type InsertVideoProduct = z.infer<typeof insertVideoProductSchema>;
export type VideoProduct = typeof videoProducts.$inferSelect;

export type InsertAffiliate = z.infer<typeof insertAffiliateSchema>;
export type Affiliate = typeof affiliates.$inferSelect;

export type InsertSale = z.infer<typeof insertSaleSchema>;
export type Sale = typeof sales.$inferSelect;

export type InsertAnalytics = z.infer<typeof insertAnalyticsSchema>;
export type Analytics = typeof analytics.$inferSelect;

export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;

export type CarouselConfig = z.infer<typeof carouselConfigSchema>;
