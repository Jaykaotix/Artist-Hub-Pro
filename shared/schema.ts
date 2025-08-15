import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  artistName: varchar("artist_name"),
  genre: varchar("genre"),
  bio: text("bio"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// EPKs (Electronic Press Kits)
export const epks = pgTable("epks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  status: varchar("status").notNull().default("draft"), // draft, active, archived
  shortBio: text("short_bio"),
  longBio: text("long_bio"),
  genre: varchar("genre"),
  influences: text("influences"),
  achievements: text("achievements"),
  upcomingReleases: text("upcoming_releases"),
  technicalRequirements: text("technical_requirements"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Media files (photos, music, videos)
export const mediaFiles = pgTable("media_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  epkId: varchar("epk_id").references(() => epks.id, { onDelete: "cascade" }),
  fileName: varchar("file_name").notNull(),
  fileUrl: varchar("file_url").notNull(),
  fileType: varchar("file_type").notNull(), // image, audio, video
  fileSize: integer("file_size"),
  description: text("description"),
  isPublic: boolean("is_public").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Venues database
export const venues = pgTable("venues", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  address: text("address"),
  city: varchar("city").notNull(),
  state: varchar("state"),
  country: varchar("country").default("USA"),
  zipCode: varchar("zip_code"),
  capacity: integer("capacity"),
  venueType: varchar("venue_type"), // club, theater, festival, etc.
  genres: text("genres"), // JSON array of genres they book
  contactName: varchar("contact_name"),
  contactEmail: varchar("contact_email"),
  contactPhone: varchar("contact_phone"),
  website: varchar("website"),
  socialMedia: text("social_media"), // JSON object
  bookingRequirements: text("booking_requirements"),
  technicalSpecs: text("technical_specs"),
  notes: text("notes"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Bookings/Shows
export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  venueId: varchar("venue_id").references(() => venues.id),
  venueName: varchar("venue_name").notNull(), // in case venue not in our DB
  showDate: timestamp("show_date").notNull(),
  showTime: varchar("show_time"),
  status: varchar("status").notNull().default("inquiry"), // inquiry, pending, confirmed, cancelled, completed
  guarantee: decimal("guarantee", { precision: 10, scale: 2 }),
  ticketPrice: decimal("ticket_price", { precision: 8, scale: 2 }),
  capacity: integer("capacity"),
  contactPerson: varchar("contact_person"),
  contactEmail: varchar("contact_email"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Industry contacts (press, promoters, other artists, etc.)
export const contacts = pgTable("contacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  email: varchar("email"),
  phone: varchar("phone"),
  company: varchar("company"),
  role: varchar("role"), // press, promoter, booking_agent, artist, label, etc.
  notes: text("notes"),
  lastContactDate: timestamp("last_contact_date"),
  tags: text("tags"), // JSON array
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Email templates
export const emailTemplates = pgTable("email_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  subject: varchar("subject").notNull(),
  content: text("content").notNull(),
  templateType: varchar("template_type").notNull(), // venue_inquiry, press_outreach, booking_confirmation, etc.
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Email campaigns/outreach tracking
export const emailCampaigns = pgTable("email_campaigns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  templateId: varchar("template_id").references(() => emailTemplates.id),
  recipientEmail: varchar("recipient_email").notNull(),
  subject: varchar("subject").notNull(),
  content: text("content").notNull(),
  status: varchar("status").notNull().default("sent"), // sent, delivered, opened, replied, bounced
  sentAt: timestamp("sent_at").defaultNow(),
  openedAt: timestamp("opened_at"),
  repliedAt: timestamp("replied_at"),
});

// Streaming platform analytics
export const streamingStats = pgTable("streaming_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  platform: varchar("platform").notNull(), // spotify, apple_music, youtube, etc.
  songTitle: varchar("song_title"),
  streams: integer("streams").default(0),
  followers: integer("followers").default(0),
  monthlyListeners: integer("monthly_listeners").default(0),
  recordDate: timestamp("record_date").defaultNow(),
});

// Social media analytics
export const socialStats = pgTable("social_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  platform: varchar("platform").notNull(), // instagram, tiktok, twitter, facebook
  followers: integer("followers").default(0),
  engagement: decimal("engagement", { precision: 5, scale: 2 }).default("0"), // engagement rate percentage
  posts: integer("posts").default(0),
  recordDate: timestamp("record_date").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  epks: many(epks),
  mediaFiles: many(mediaFiles),
  bookings: many(bookings),
  contacts: many(contacts),
  emailTemplates: many(emailTemplates),
  emailCampaigns: many(emailCampaigns),
  streamingStats: many(streamingStats),
  socialStats: many(socialStats),
}));

export const epksRelations = relations(epks, ({ one, many }) => ({
  user: one(users, {
    fields: [epks.userId],
    references: [users.id],
  }),
  mediaFiles: many(mediaFiles),
}));

export const mediaFilesRelations = relations(mediaFiles, ({ one }) => ({
  user: one(users, {
    fields: [mediaFiles.userId],
    references: [users.id],
  }),
  epk: one(epks, {
    fields: [mediaFiles.epkId],
    references: [epks.id],
  }),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  user: one(users, {
    fields: [bookings.userId],
    references: [users.id],
  }),
  venue: one(venues, {
    fields: [bookings.venueId],
    references: [venues.id],
  }),
}));

export const contactsRelations = relations(contacts, ({ one }) => ({
  user: one(users, {
    fields: [contacts.userId],
    references: [users.id],
  }),
}));

export const emailTemplatesRelations = relations(emailTemplates, ({ one, many }) => ({
  user: one(users, {
    fields: [emailTemplates.userId],
    references: [users.id],
  }),
  campaigns: many(emailCampaigns),
}));

export const emailCampaignsRelations = relations(emailCampaigns, ({ one }) => ({
  user: one(users, {
    fields: [emailCampaigns.userId],
    references: [users.id],
  }),
  template: one(emailTemplates, {
    fields: [emailCampaigns.templateId],
    references: [emailTemplates.id],
  }),
}));

export const streamingStatsRelations = relations(streamingStats, ({ one }) => ({
  user: one(users, {
    fields: [streamingStats.userId],
    references: [users.id],
  }),
}));

export const socialStatsRelations = relations(socialStats, ({ one }) => ({
  user: one(users, {
    fields: [socialStats.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEpkSchema = createInsertSchema(epks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMediaFileSchema = createInsertSchema(mediaFiles).omit({
  id: true,
  createdAt: true,
});

export const insertVenueSchema = createInsertSchema(venues).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertContactSchema = createInsertSchema(contacts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEmailTemplateSchema = createInsertSchema(emailTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEmailCampaignSchema = createInsertSchema(emailCampaigns).omit({
  id: true,
});

export const insertStreamingStatsSchema = createInsertSchema(streamingStats).omit({
  id: true,
  recordDate: true,
});

export const insertSocialStatsSchema = createInsertSchema(socialStats).omit({
  id: true,
  recordDate: true,
});

// Types
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertEpk = z.infer<typeof insertEpkSchema>;
export type Epk = typeof epks.$inferSelect;
export type InsertMediaFile = z.infer<typeof insertMediaFileSchema>;
export type MediaFile = typeof mediaFiles.$inferSelect;
export type InsertVenue = z.infer<typeof insertVenueSchema>;
export type Venue = typeof venues.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;
export type Contact = typeof contacts.$inferSelect;
export type InsertEmailTemplate = z.infer<typeof insertEmailTemplateSchema>;
export type EmailTemplate = typeof emailTemplates.$inferSelect;
export type InsertEmailCampaign = z.infer<typeof insertEmailCampaignSchema>;
export type EmailCampaign = typeof emailCampaigns.$inferSelect;
export type InsertStreamingStats = z.infer<typeof insertStreamingStatsSchema>;
export type StreamingStats = typeof streamingStats.$inferSelect;
export type InsertSocialStats = z.infer<typeof insertSocialStatsSchema>;
export type SocialStats = typeof socialStats.$inferSelect;
