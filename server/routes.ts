import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertEpkSchema,
  insertMediaFileSchema,
  insertVenueSchema,
  insertBookingSchema,
  insertContactSchema,
  insertEmailTemplateSchema,
  insertEmailCampaignSchema,
  insertStreamingStatsSchema,
  insertSocialStatsSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // EPK routes
  app.post('/api/epks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const epkData = insertEpkSchema.parse({ ...req.body, userId });
      const epk = await storage.createEpk(epkData);
      res.json(epk);
    } catch (error) {
      console.error("Error creating EPK:", error);
      res.status(500).json({ message: "Failed to create EPK" });
    }
  });

  app.get('/api/epks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const epks = await storage.getEpksByUser(userId);
      res.json(epks);
    } catch (error) {
      console.error("Error fetching EPKs:", error);
      res.status(500).json({ message: "Failed to fetch EPKs" });
    }
  });

  app.get('/api/epks/:id', isAuthenticated, async (req: any, res) => {
    try {
      const epk = await storage.getEpk(req.params.id);
      if (!epk) {
        return res.status(404).json({ message: "EPK not found" });
      }
      res.json(epk);
    } catch (error) {
      console.error("Error fetching EPK:", error);
      res.status(500).json({ message: "Failed to fetch EPK" });
    }
  });

  app.patch('/api/epks/:id', isAuthenticated, async (req: any, res) => {
    try {
      const updates = insertEpkSchema.partial().parse(req.body);
      const epk = await storage.updateEpk(req.params.id, updates);
      res.json(epk);
    } catch (error) {
      console.error("Error updating EPK:", error);
      res.status(500).json({ message: "Failed to update EPK" });
    }
  });

  app.delete('/api/epks/:id', isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteEpk(req.params.id);
      res.json({ message: "EPK deleted successfully" });
    } catch (error) {
      console.error("Error deleting EPK:", error);
      res.status(500).json({ message: "Failed to delete EPK" });
    }
  });

  // Media file routes
  app.post('/api/media', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const mediaData = insertMediaFileSchema.parse({ ...req.body, userId });
      const mediaFile = await storage.createMediaFile(mediaData);
      res.json(mediaFile);
    } catch (error) {
      console.error("Error creating media file:", error);
      res.status(500).json({ message: "Failed to create media file" });
    }
  });

  app.get('/api/media', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const mediaFiles = await storage.getMediaFilesByUser(userId);
      res.json(mediaFiles);
    } catch (error) {
      console.error("Error fetching media files:", error);
      res.status(500).json({ message: "Failed to fetch media files" });
    }
  });

  app.get('/api/media/epk/:epkId', isAuthenticated, async (req: any, res) => {
    try {
      const mediaFiles = await storage.getMediaFilesByEpk(req.params.epkId);
      res.json(mediaFiles);
    } catch (error) {
      console.error("Error fetching media files for EPK:", error);
      res.status(500).json({ message: "Failed to fetch media files for EPK" });
    }
  });

  app.delete('/api/media/:id', isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteMediaFile(req.params.id);
      res.json({ message: "Media file deleted successfully" });
    } catch (error) {
      console.error("Error deleting media file:", error);
      res.status(500).json({ message: "Failed to delete media file" });
    }
  });

  // Venue routes
  app.post('/api/venues', isAuthenticated, async (req: any, res) => {
    try {
      const venueData = insertVenueSchema.parse(req.body);
      const venue = await storage.createVenue(venueData);
      res.json(venue);
    } catch (error) {
      console.error("Error creating venue:", error);
      res.status(500).json({ message: "Failed to create venue" });
    }
  });

  app.get('/api/venues', async (req: any, res) => {
    try {
      const { city, state, genre, minCapacity, maxCapacity } = req.query;
      const filters: any = {};
      
      if (city) filters.city = city;
      if (state) filters.state = state;
      if (genre) filters.genre = genre;
      if (minCapacity || maxCapacity) {
        filters.capacity = {};
        if (minCapacity) filters.capacity.min = parseInt(minCapacity);
        if (maxCapacity) filters.capacity.max = parseInt(maxCapacity);
      }

      const venues = Object.keys(filters).length > 0 
        ? await storage.searchVenues(filters)
        : await storage.getAllVenues();
      
      res.json(venues);
    } catch (error) {
      console.error("Error fetching venues:", error);
      res.status(500).json({ message: "Failed to fetch venues" });
    }
  });

  app.get('/api/venues/:id', async (req: any, res) => {
    try {
      const venue = await storage.getVenue(req.params.id);
      if (!venue) {
        return res.status(404).json({ message: "Venue not found" });
      }
      res.json(venue);
    } catch (error) {
      console.error("Error fetching venue:", error);
      res.status(500).json({ message: "Failed to fetch venue" });
    }
  });

  // Booking routes
  app.post('/api/bookings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookingData = insertBookingSchema.parse({ ...req.body, userId });
      const booking = await storage.createBooking(bookingData);
      res.json(booking);
    } catch (error) {
      console.error("Error creating booking:", error);
      res.status(500).json({ message: "Failed to create booking" });
    }
  });

  app.get('/api/bookings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookings = await storage.getBookingsByUser(userId);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.get('/api/bookings/upcoming', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookings = await storage.getUpcomingBookings(userId);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching upcoming bookings:", error);
      res.status(500).json({ message: "Failed to fetch upcoming bookings" });
    }
  });

  app.patch('/api/bookings/:id', isAuthenticated, async (req: any, res) => {
    try {
      const updates = insertBookingSchema.partial().parse(req.body);
      const booking = await storage.updateBooking(req.params.id, updates);
      res.json(booking);
    } catch (error) {
      console.error("Error updating booking:", error);
      res.status(500).json({ message: "Failed to update booking" });
    }
  });

  app.delete('/api/bookings/:id', isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteBooking(req.params.id);
      res.json({ message: "Booking deleted successfully" });
    } catch (error) {
      console.error("Error deleting booking:", error);
      res.status(500).json({ message: "Failed to delete booking" });
    }
  });

  // Contact routes
  app.post('/api/contacts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contactData = insertContactSchema.parse({ ...req.body, userId });
      const contact = await storage.createContact(contactData);
      res.json(contact);
    } catch (error) {
      console.error("Error creating contact:", error);
      res.status(500).json({ message: "Failed to create contact" });
    }
  });

  app.get('/api/contacts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contacts = await storage.getContactsByUser(userId);
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      res.status(500).json({ message: "Failed to fetch contacts" });
    }
  });

  app.patch('/api/contacts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const updates = insertContactSchema.partial().parse(req.body);
      const contact = await storage.updateContact(req.params.id, updates);
      res.json(contact);
    } catch (error) {
      console.error("Error updating contact:", error);
      res.status(500).json({ message: "Failed to update contact" });
    }
  });

  app.delete('/api/contacts/:id', isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteContact(req.params.id);
      res.json({ message: "Contact deleted successfully" });
    } catch (error) {
      console.error("Error deleting contact:", error);
      res.status(500).json({ message: "Failed to delete contact" });
    }
  });

  // Email template routes
  app.post('/api/email-templates', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const templateData = insertEmailTemplateSchema.parse({ ...req.body, userId });
      const template = await storage.createEmailTemplate(templateData);
      res.json(template);
    } catch (error) {
      console.error("Error creating email template:", error);
      res.status(500).json({ message: "Failed to create email template" });
    }
  });

  app.get('/api/email-templates', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const templates = await storage.getEmailTemplatesByUser(userId);
      res.json(templates);
    } catch (error) {
      console.error("Error fetching email templates:", error);
      res.status(500).json({ message: "Failed to fetch email templates" });
    }
  });

  app.patch('/api/email-templates/:id', isAuthenticated, async (req: any, res) => {
    try {
      const updates = insertEmailTemplateSchema.partial().parse(req.body);
      const template = await storage.updateEmailTemplate(req.params.id, updates);
      res.json(template);
    } catch (error) {
      console.error("Error updating email template:", error);
      res.status(500).json({ message: "Failed to update email template" });
    }
  });

  app.delete('/api/email-templates/:id', isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteEmailTemplate(req.params.id);
      res.json({ message: "Email template deleted successfully" });
    } catch (error) {
      console.error("Error deleting email template:", error);
      res.status(500).json({ message: "Failed to delete email template" });
    }
  });

  // Email campaign routes
  app.post('/api/email-campaigns', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const campaignData = insertEmailCampaignSchema.parse({ ...req.body, userId });
      const campaign = await storage.createEmailCampaign(campaignData);
      res.json(campaign);
    } catch (error) {
      console.error("Error creating email campaign:", error);
      res.status(500).json({ message: "Failed to create email campaign" });
    }
  });

  app.get('/api/email-campaigns', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const campaigns = await storage.getEmailCampaignsByUser(userId);
      res.json(campaigns);
    } catch (error) {
      console.error("Error fetching email campaigns:", error);
      res.status(500).json({ message: "Failed to fetch email campaigns" });
    }
  });

  // Analytics routes
  app.post('/api/analytics/streaming', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const statsData = insertStreamingStatsSchema.parse({ ...req.body, userId });
      const stats = await storage.createStreamingStats(statsData);
      res.json(stats);
    } catch (error) {
      console.error("Error creating streaming stats:", error);
      res.status(500).json({ message: "Failed to create streaming stats" });
    }
  });

  app.get('/api/analytics/streaming', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getStreamingStatsByUser(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching streaming stats:", error);
      res.status(500).json({ message: "Failed to fetch streaming stats" });
    }
  });

  app.post('/api/analytics/social', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const statsData = insertSocialStatsSchema.parse({ ...req.body, userId });
      const stats = await storage.createSocialStats(statsData);
      res.json(stats);
    } catch (error) {
      console.error("Error creating social stats:", error);
      res.status(500).json({ message: "Failed to create social stats" });
    }
  });

  app.get('/api/analytics/social', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getSocialStatsByUser(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching social stats:", error);
      res.status(500).json({ message: "Failed to fetch social stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
