import { z } from "zod";
import {
  PARTICIPANT_CATEGORIES,
  PARTNERSHIP_TYPES,
  VENDOR_CATEGORIES,
} from "./constants";

export const ticketCheckoutSchema = z.object({
  eventId: z.string().min(1, "Event is required"),
  buyerName: z.string().trim().min(2, "Full name is required").max(120),
  buyerEmail: z.string().trim().email("Valid email address is required"),
  buyerPhone: z
    .string()
    .trim()
    .min(7, "Valid phone number is required")
    .max(25),
  provider: z.enum(["PAYSTACK", "FLUTTERWAVE"]).default("PAYSTACK"),
  items: z
    .array(
      z.object({
        ticketTypeId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1, "Select at least one ticket"),
});

export const vendorApplicationSchema = z.object({
  eventId: z.string().min(1, "Event is required"),
  businessName: z.string().trim().min(2, "Business name is required").max(120),
  contactName: z.string().trim().min(2, "Contact person is required").max(120),
  email: z.string().trim().email("Valid email address is required"),
  phone: z.string().trim().min(7, "Valid phone number is required").max(25),
  category: z.enum(VENDOR_CATEGORIES),
  spaceTier: z.enum(["STANDARD", "PREMIUM"]),
  description: z
    .string()
    .trim()
    .min(15, "Please describe your products or offerings (min 15 characters)")
    .max(1000),
  instagramOrWebsite: z.string().trim().max(200).optional().or(z.literal("")),
});

export const participantApplicationSchema = z.object({
  eventId: z.string().min(1, "Event is required"),
  category: z.enum(PARTICIPANT_CATEGORIES),
  applicantName: z.string().trim().min(2, "Full name is required").max(120),
  groupOrStageName: z.string().trim().max(120).optional().or(z.literal("")),
  email: z.string().trim().email("Valid email address is required"),
  phone: z.string().trim().min(7, "Valid phone number is required").max(25),
  socialLink: z.string().trim().max(200).optional().or(z.literal("")),
  bioOrPitch: z
    .string()
    .trim()
    .min(15, "Please tell us about your act, design, or entry (min 15 characters)")
    .max(1200),
});

export const sponsorshipEnquirySchema = z.object({
  eventId: z.string().optional().nullable(),
  companyName: z.string().trim().min(2, "Organisation or brand name is required").max(140),
  contactName: z.string().trim().min(2, "Contact name is required").max(120),
  email: z.string().trim().email("Valid email address is required"),
  phone: z.string().trim().min(7, "Valid phone number is required").max(25),
  partnershipType: z.enum(PARTNERSHIP_TYPES),
  message: z
    .string()
    .trim()
    .min(15, "Please share how you would like to partner (min 15 characters)")
    .max(1500),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().email("Valid email address is required"),
  subject: z.string().trim().min(3, "Subject is required").max(150),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(6, "Password is required"),
});

export const createEventSchema = z.object({
  title: z.string().trim().min(2, "Event title is required").max(120),
  slug: z.string().trim().min(2).max(120).optional(),
  subtitle: z.string().trim().max(200).optional().or(z.literal("")),
  description: z.string().trim().min(20, "Description is required").max(4000),
  eventDate: z.string().min(4, "Event date is required"),
  dateDisplay: z.string().trim().min(3, "Display date is required").max(100),
  location: z.string().trim().min(2, "Location is required").max(140),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  isFeatured: z.boolean().default(false),
  activities: z.array(z.string().trim().min(1)).default([]),
  ticketTypes: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(80),
        description: z.string().trim().min(3).max(400),
        priceNgn: z.number().int().min(0),
        capacity: z.number().int().positive().nullable().optional(),
      })
    )
    .min(1, "Add at least one ticket tier"),
});

export const updateEventContentSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  subtitle: z.string().trim().max(200).optional().nullable(),
  description: z.string().trim().min(20).max(4000).optional(),
  dateDisplay: z.string().trim().min(3).max(100).optional(),
  location: z.string().trim().min(2).max(140).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  isFeatured: z.boolean().optional(),
  activities: z.array(z.string().trim().min(1)).optional(),
  programmeStatus: z.enum(["COMING_SOON", "PUBLISHED"]).optional(),
  programme: z
    .array(
      z.object({
        time: z.string().trim().min(1),
        title: z.string().trim().min(1),
        description: z.string().trim().optional().default(""),
      })
    )
    .optional(),
  gallery: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        mediaType: z.enum(["IMAGE", "VIDEO"]),
        mediaUrl: z.string().trim().url(),
        caption: z.string().trim().optional().default(""),
      })
    )
    .optional(),
});
