import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("user"),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  department: text("department"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const vendors = pgTable("vendors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  address: text("address"),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  complianceScore: decimal("compliance_score", { precision: 5, scale: 2 }).default("0.00"),
  performanceScore: decimal("performance_score", { precision: 5, scale: 2 }).default("0.00"),
  totalContracts: integer("total_contracts").default(0),
  activeContracts: integer("active_contracts").default(0),
  isActive: boolean("is_active").default(true),
  specialties: text("specialties").array(),
  certifications: text("certifications").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const rfps = pgTable("rfps", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  budget: decimal("budget", { precision: 12, scale: 2 }),
  currency: text("currency").default("USD"),
  status: text("status").notNull().default("draft"),
  priority: text("priority").default("medium"),
  requirements: jsonb("requirements"),
  evaluationCriteria: jsonb("evaluation_criteria"),
  submissionDeadline: timestamp("submission_deadline"),
  expectedStartDate: timestamp("expected_start_date"),
  expectedEndDate: timestamp("expected_end_date"),
  createdBy: varchar("created_by").references(() => users.id),
  approvedBy: varchar("approved_by").references(() => users.id),
  aiAnalysisResults: jsonb("ai_analysis_results"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const quotations = pgTable("quotations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rfpId: varchar("rfp_id").notNull().references(() => rfps.id),
  vendorId: varchar("vendor_id").notNull().references(() => vendors.id),
  totalCost: decimal("total_cost", { precision: 12, scale: 2 }).notNull(),
  currency: text("currency").default("USD"),
  deliveryTimeline: text("delivery_timeline"),
  deliveryTimelineDays: integer("delivery_timeline_days"),
  validUntil: timestamp("valid_until"),
  items: jsonb("items"),
  terms: text("terms"),
  notes: text("notes"),
  attachments: text("attachments").array(),
  status: text("status").default("submitted"),
  complianceScore: decimal("compliance_score", { precision: 5, scale: 2 }),
  aiEvaluationResults: jsonb("ai_evaluation_results"),
  isRecommended: boolean("is_recommended").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const contracts = pgTable("contracts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  quotationId: varchar("quotation_id").references(() => quotations.id),
  vendorId: varchar("vendor_id").notNull().references(() => vendors.id),
  title: text("title").notNull(),
  contractNumber: text("contract_number").unique(),
  totalValue: decimal("total_value", { precision: 12, scale: 2 }).notNull(),
  currency: text("currency").default("USD"),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  status: text("status").default("draft"),
  paymentTerms: text("payment_terms"),
  deliveryTerms: text("delivery_terms"),
  performanceMetrics: jsonb("performance_metrics"),
  auditResults: jsonb("audit_results"),
  criticalIssues: integer("critical_issues").default(0),
  warnings: integer("warnings").default(0),
  suggestions: integer("suggestions").default(0),
  documentPath: text("document_path"),
  signedBy: varchar("signed_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(),
  category: text("category"),
  filePath: text("file_path").notNull(),
  fileSize: integer("file_size"),
  mimeType: text("mime_type"),
  relatedEntityType: text("related_entity_type"),
  relatedEntityId: varchar("related_entity_id"),
  uploadedBy: varchar("uploaded_by").references(() => users.id),
  tags: text("tags").array(),
  isArchived: boolean("is_archived").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").default("info"),
  relatedEntityType: text("related_entity_type"),
  relatedEntityId: varchar("related_entity_id"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  action: text("action").notNull(),
  entityType: text("entity_type"),
  entityId: varchar("entity_id"),
  details: text("details"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertVendorSchema = createInsertSchema(vendors).omit({ id: true, createdAt: true, updatedAt: true });
export const insertRfpSchema = createInsertSchema(rfps).omit({ id: true, createdAt: true, updatedAt: true });
export const insertQuotationSchema = createInsertSchema(quotations).omit({ id: true, createdAt: true, updatedAt: true });
export const insertContractSchema = createInsertSchema(contracts).omit({ id: true, createdAt: true, updatedAt: true });
export const insertDocumentSchema = createInsertSchema(documents).omit({ id: true, createdAt: true });
export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, createdAt: true });
export const insertActivitySchema = createInsertSchema(activities).omit({ id: true, createdAt: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Vendor = typeof vendors.$inferSelect;
export type InsertVendor = z.infer<typeof insertVendorSchema>;
export type RFP = typeof rfps.$inferSelect;
export type InsertRFP = z.infer<typeof insertRfpSchema>;
export type Quotation = typeof quotations.$inferSelect;
export type InsertQuotation = z.infer<typeof insertQuotationSchema>;
export type Contract = typeof contracts.$inferSelect;
export type InsertContract = z.infer<typeof insertContractSchema>;
export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;

// Enum types for better type safety
export const RFP_STATUS = ['draft', 'published', 'under_review', 'approved', 'closed'] as const;
export const CONTRACT_STATUS = ['draft', 'pending_approval', 'active', 'completed', 'terminated'] as const;
export const QUOTATION_STATUS = ['submitted', 'under_review', 'approved', 'rejected'] as const;
export const PRIORITY_LEVELS = ['low', 'medium', 'high', 'urgent'] as const;
export const USER_ROLES = ['admin', 'procurement_manager', 'finance_manager', 'user'] as const;
export const NOTIFICATION_TYPES = ['info', 'warning', 'error', 'success'] as const;
