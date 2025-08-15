import {
  users,
  epks,
  mediaFiles,
  venues,
  bookings,
  contacts,
  emailTemplates,
  emailCampaigns,
  streamingStats,
  socialStats,
  type User,
  type UpsertUser,
  type InsertEpk,
  type Epk,
  type InsertMediaFile,
  type MediaFile,
  type InsertVenue,
  type Venue,
  type InsertBooking,
  type Booking,
  type InsertContact,
  type Contact,
  type InsertEmailTemplate,
  type EmailTemplate,
  type InsertEmailCampaign,
  type EmailCampaign,
  type InsertStreamingStats,
  type StreamingStats,
  type InsertSocialStats,
  type SocialStats,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, like, gte, lte } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // EPK operations
  createEpk(epk: InsertEpk): Promise<Epk>;
  getEpk(id: string): Promise<Epk | undefined>;
  getEpksByUser(userId: string): Promise<Epk[]>;
  updateEpk(id: string, updates: Partial<InsertEpk>): Promise<Epk>;
  deleteEpk(id: string): Promise<void>;

  // Media file operations
  createMediaFile(mediaFile: InsertMediaFile): Promise<MediaFile>;
  getMediaFilesByUser(userId: string): Promise<MediaFile[]>;
  getMediaFilesByEpk(epkId: string): Promise<MediaFile[]>;
  deleteMediaFile(id: string): Promise<void>;

  // Venue operations
  createVenue(venue: InsertVenue): Promise<Venue>;
  getVenue(id: string): Promise<Venue | undefined>;
  searchVenues(filters: {
    city?: string;
    state?: string;
    genre?: string;
    capacity?: { min?: number; max?: number };
  }): Promise<Venue[]>;
  getAllVenues(): Promise<Venue[]>;
  updateVenue(id: string, updates: Partial<InsertVenue>): Promise<Venue>;

  // Booking operations
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBooking(id: string): Promise<Booking | undefined>;
  getBookingsByUser(userId: string): Promise<Booking[]>;
  getUpcomingBookings(userId: string): Promise<Booking[]>;
  updateBooking(id: string, updates: Partial<InsertBooking>): Promise<Booking>;
  deleteBooking(id: string): Promise<void>;

  // Contact operations
  createContact(contact: InsertContact): Promise<Contact>;
  getContact(id: string): Promise<Contact | undefined>;
  getContactsByUser(userId: string): Promise<Contact[]>;
  updateContact(id: string, updates: Partial<InsertContact>): Promise<Contact>;
  deleteContact(id: string): Promise<void>;

  // Email template operations
  createEmailTemplate(template: InsertEmailTemplate): Promise<EmailTemplate>;
  getEmailTemplate(id: string): Promise<EmailTemplate | undefined>;
  getEmailTemplatesByUser(userId: string): Promise<EmailTemplate[]>;
  updateEmailTemplate(id: string, updates: Partial<InsertEmailTemplate>): Promise<EmailTemplate>;
  deleteEmailTemplate(id: string): Promise<void>;

  // Email campaign operations
  createEmailCampaign(campaign: InsertEmailCampaign): Promise<EmailCampaign>;
  getEmailCampaignsByUser(userId: string): Promise<EmailCampaign[]>;

  // Analytics operations
  createStreamingStats(stats: InsertStreamingStats): Promise<StreamingStats>;
  getStreamingStatsByUser(userId: string): Promise<StreamingStats[]>;
  createSocialStats(stats: InsertSocialStats): Promise<SocialStats>;
  getSocialStatsByUser(userId: string): Promise<SocialStats[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // EPK operations
  async createEpk(epk: InsertEpk): Promise<Epk> {
    const [newEpk] = await db.insert(epks).values(epk).returning();
    return newEpk;
  }

  async getEpk(id: string): Promise<Epk | undefined> {
    const [epk] = await db.select().from(epks).where(eq(epks.id, id));
    return epk;
  }

  async getEpksByUser(userId: string): Promise<Epk[]> {
    return await db.select().from(epks).where(eq(epks.userId, userId)).orderBy(desc(epks.updatedAt));
  }

  async updateEpk(id: string, updates: Partial<InsertEpk>): Promise<Epk> {
    const [updatedEpk] = await db
      .update(epks)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(epks.id, id))
      .returning();
    return updatedEpk;
  }

  async deleteEpk(id: string): Promise<void> {
    await db.delete(epks).where(eq(epks.id, id));
  }

  // Media file operations
  async createMediaFile(mediaFile: InsertMediaFile): Promise<MediaFile> {
    const [newMediaFile] = await db.insert(mediaFiles).values(mediaFile).returning();
    return newMediaFile;
  }

  async getMediaFilesByUser(userId: string): Promise<MediaFile[]> {
    return await db.select().from(mediaFiles).where(eq(mediaFiles.userId, userId));
  }

  async getMediaFilesByEpk(epkId: string): Promise<MediaFile[]> {
    return await db.select().from(mediaFiles).where(eq(mediaFiles.epkId, epkId));
  }

  async deleteMediaFile(id: string): Promise<void> {
    await db.delete(mediaFiles).where(eq(mediaFiles.id, id));
  }

  // Venue operations
  async createVenue(venue: InsertVenue): Promise<Venue> {
    const [newVenue] = await db.insert(venues).values(venue).returning();
    return newVenue;
  }

  async getVenue(id: string): Promise<Venue | undefined> {
    const [venue] = await db.select().from(venues).where(eq(venues.id, id));
    return venue;
  }

  async searchVenues(filters: {
    city?: string;
    state?: string;
    genre?: string;
    capacity?: { min?: number; max?: number };
  }): Promise<Venue[]> {
    let query = db.select().from(venues).where(eq(venues.isActive, true));

    if (filters.city) {
      query = query.where(like(venues.city, `%${filters.city}%`));
    }
    if (filters.state) {
      query = query.where(eq(venues.state, filters.state));
    }
    if (filters.capacity?.min) {
      query = query.where(gte(venues.capacity, filters.capacity.min));
    }
    if (filters.capacity?.max) {
      query = query.where(lte(venues.capacity, filters.capacity.max));
    }

    return await query;
  }

  async getAllVenues(): Promise<Venue[]> {
    return await db.select().from(venues).where(eq(venues.isActive, true)).orderBy(venues.name);
  }

  async updateVenue(id: string, updates: Partial<InsertVenue>): Promise<Venue> {
    const [updatedVenue] = await db
      .update(venues)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(venues.id, id))
      .returning();
    return updatedVenue;
  }

  // Booking operations
  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking;
  }

  async getBookingsByUser(userId: string): Promise<Booking[]> {
    return await db.select().from(bookings).where(eq(bookings.userId, userId)).orderBy(desc(bookings.showDate));
  }

  async getUpcomingBookings(userId: string): Promise<Booking[]> {
    const now = new Date();
    return await db
      .select()
      .from(bookings)
      .where(and(eq(bookings.userId, userId), gte(bookings.showDate, now)))
      .orderBy(bookings.showDate);
  }

  async updateBooking(id: string, updates: Partial<InsertBooking>): Promise<Booking> {
    const [updatedBooking] = await db
      .update(bookings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning();
    return updatedBooking;
  }

  async deleteBooking(id: string): Promise<void> {
    await db.delete(bookings).where(eq(bookings.id, id));
  }

  // Contact operations
  async createContact(contact: InsertContact): Promise<Contact> {
    const [newContact] = await db.insert(contacts).values(contact).returning();
    return newContact;
  }

  async getContact(id: string): Promise<Contact | undefined> {
    const [contact] = await db.select().from(contacts).where(eq(contacts.id, id));
    return contact;
  }

  async getContactsByUser(userId: string): Promise<Contact[]> {
    return await db.select().from(contacts).where(and(eq(contacts.userId, userId), eq(contacts.isActive, true))).orderBy(contacts.name);
  }

  async updateContact(id: string, updates: Partial<InsertContact>): Promise<Contact> {
    const [updatedContact] = await db
      .update(contacts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(contacts.id, id))
      .returning();
    return updatedContact;
  }

  async deleteContact(id: string): Promise<void> {
    await db.delete(contacts).where(eq(contacts.id, id));
  }

  // Email template operations
  async createEmailTemplate(template: InsertEmailTemplate): Promise<EmailTemplate> {
    const [newTemplate] = await db.insert(emailTemplates).values(template).returning();
    return newTemplate;
  }

  async getEmailTemplate(id: string): Promise<EmailTemplate | undefined> {
    const [template] = await db.select().from(emailTemplates).where(eq(emailTemplates.id, id));
    return template;
  }

  async getEmailTemplatesByUser(userId: string): Promise<EmailTemplate[]> {
    return await db.select().from(emailTemplates).where(and(eq(emailTemplates.userId, userId), eq(emailTemplates.isActive, true))).orderBy(emailTemplates.name);
  }

  async updateEmailTemplate(id: string, updates: Partial<InsertEmailTemplate>): Promise<EmailTemplate> {
    const [updatedTemplate] = await db
      .update(emailTemplates)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(emailTemplates.id, id))
      .returning();
    return updatedTemplate;
  }

  async deleteEmailTemplate(id: string): Promise<void> {
    await db.delete(emailTemplates).where(eq(emailTemplates.id, id));
  }

  // Email campaign operations
  async createEmailCampaign(campaign: InsertEmailCampaign): Promise<EmailCampaign> {
    const [newCampaign] = await db.insert(emailCampaigns).values(campaign).returning();
    return newCampaign;
  }

  async getEmailCampaignsByUser(userId: string): Promise<EmailCampaign[]> {
    return await db.select().from(emailCampaigns).where(eq(emailCampaigns.userId, userId)).orderBy(desc(emailCampaigns.sentAt));
  }

  // Analytics operations
  async createStreamingStats(stats: InsertStreamingStats): Promise<StreamingStats> {
    const [newStats] = await db.insert(streamingStats).values(stats).returning();
    return newStats;
  }

  async getStreamingStatsByUser(userId: string): Promise<StreamingStats[]> {
    return await db.select().from(streamingStats).where(eq(streamingStats.userId, userId)).orderBy(desc(streamingStats.recordDate));
  }

  async createSocialStats(stats: InsertSocialStats): Promise<SocialStats> {
    const [newStats] = await db.insert(socialStats).values(stats).returning();
    return newStats;
  }

  async getSocialStatsByUser(userId: string): Promise<SocialStats[]> {
    return await db.select().from(socialStats).where(eq(socialStats.userId, userId)).orderBy(desc(socialStats.recordDate));
  }
}

export const storage = new DatabaseStorage();
