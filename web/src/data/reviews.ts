import "server-only";
import { z } from "zod";
import content from "../../content/reviews.json";

const reviewSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  author: z.string().trim().min(1).max(120),
  rating: z.int().min(1).max(5),
  shownAs: z.string().trim().min(1).max(80),
  text: z.string().trim().min(1).max(4000),
});

export const googleReviews = z.strictObject({
  source: z.literal("Google Maps"),
  sourceUrl: z.url().refine((url) => url.startsWith("https://www.google.com/maps"), "Use the Google Maps listing URL"),
  listingName: z.string().trim().min(1),
  rating: z.number().min(1).max(5),
  reviewCount: z.int().positive(),
  capturedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dateNote: z.string().trim().min(1).max(200),
  reviews: z.array(reviewSchema).min(1),
}).refine((file) => file.reviewCount >= file.reviews.length, {
  message: "reviewCount cannot be lower than the number of quoted reviews",
}).parse(content);

export type PublicReview = z.infer<typeof reviewSchema>;
