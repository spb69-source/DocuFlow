import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  originalName: text("original_name").notNull(),
  type: text("type").notNull(), // pdf, docx, txt, jpg, png
  size: integer("size").notNull(),
  content: text("content"), // extracted text content
  metadata: jsonb("metadata"), // file-specific metadata
  fields: jsonb("fields"), // editable fields extracted from document
  aiAnalysis: jsonb("ai_analysis"), // AI analysis results
  versions: jsonb("versions").default('[]'), // version history
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateDocumentSchema = insertDocumentSchema.partial();

export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;
export type UpdateDocument = z.infer<typeof updateDocumentSchema>;

// Field update schema for AI processing
export const fieldUpdateSchema = z.object({
  personalInfo: z.object({
    name: z.string().optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
    dateOfBirth: z.string().optional(),
    ssn: z.string().optional(),
    documentNumber: z.string().optional(),
  }).optional(),
  dates: z.object({
    issueDate: z.string().optional(),
    expirationDate: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  }).optional(),
  documentInfo: z.object({
    documentType: z.string().optional(),
    issuingAuthority: z.string().optional(),
  }).optional(),
  aiPrompt: z.string().optional(),
});

export type FieldUpdate = z.infer<typeof fieldUpdateSchema>;
