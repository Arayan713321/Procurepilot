import { 
  type User, type InsertUser,
  type Vendor, type InsertVendor,
  type RFP, type InsertRFP,
  type Quotation, type InsertQuotation,
  type Contract, type InsertContract,
  type Document, type InsertDocument,
  type Notification, type InsertNotification,
  type Activity, type InsertActivity
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Vendors
  getVendors(): Promise<Vendor[]>;
  getVendor(id: string): Promise<Vendor | undefined>;
  createVendor(vendor: InsertVendor): Promise<Vendor>;
  updateVendor(id: string, updates: Partial<Vendor>): Promise<Vendor | undefined>;
  
  // RFPs
  getRFPs(): Promise<RFP[]>;
  getRFP(id: string): Promise<RFP | undefined>;
  createRFP(rfp: InsertRFP): Promise<RFP>;
  updateRFP(id: string, updates: Partial<RFP>): Promise<RFP | undefined>;
  
  // Quotations
  getQuotations(): Promise<Quotation[]>;
  getQuotationsByRFP(rfpId: string): Promise<Quotation[]>;
  getQuotation(id: string): Promise<Quotation | undefined>;
  createQuotation(quotation: InsertQuotation): Promise<Quotation>;
  updateQuotation(id: string, updates: Partial<Quotation>): Promise<Quotation | undefined>;
  
  // Contracts
  getContracts(): Promise<Contract[]>;
  getContract(id: string): Promise<Contract | undefined>;
  createContract(contract: InsertContract): Promise<Contract>;
  updateContract(id: string, updates: Partial<Contract>): Promise<Contract | undefined>;
  
  // Documents
  getDocuments(): Promise<Document[]>;
  getDocument(id: string): Promise<Document | undefined>;
  createDocument(document: InsertDocument): Promise<Document>;
  
  // Notifications
  getNotifications(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<void>;
  
  // Activities
  getActivities(): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  
  // Analytics
  getDashboardMetrics(): Promise<{
    activeRFPs: number;
    pendingApprovals: number;
    costSavings: number;
    activeVendors: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private vendors: Map<string, Vendor> = new Map();
  private rfps: Map<string, RFP> = new Map();
  private quotations: Map<string, Quotation> = new Map();
  private contracts: Map<string, Contract> = new Map();
  private documents: Map<string, Document> = new Map();
  private notifications: Map<string, Notification> = new Map();
  private activities: Map<string, Activity> = new Map();

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    // Create initial user
    const adminUser: User = {
      id: randomUUID(),
      username: "admin",
      password: "$2b$10$example", // In real app, this would be hashed
      role: "admin",
      fullName: "Sarah Chen",
      email: "sarah.chen@procureflow.com",
      department: "Procurement",
      createdAt: new Date(),
    };
    this.users.set(adminUser.id, adminUser);

    // Initialize with empty collections - no mock data
  }

  // User methods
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
      role: insertUser.role || "user",
      department: insertUser.department || null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  // Vendor methods
  async getVendors(): Promise<Vendor[]> {
    return Array.from(this.vendors.values());
  }

  async getVendor(id: string): Promise<Vendor | undefined> {
    return this.vendors.get(id);
  }

  async createVendor(insertVendor: InsertVendor): Promise<Vendor> {
    const id = randomUUID();
    const now = new Date();
    const vendor: Vendor = {
      ...insertVendor,
      id,
      rating: insertVendor.rating || "0.00",
      complianceScore: insertVendor.complianceScore || "0.00",
      performanceScore: insertVendor.performanceScore || "0.00",
      totalContracts: insertVendor.totalContracts || 0,
      activeContracts: insertVendor.activeContracts || 0,
      isActive: insertVendor.isActive !== undefined ? insertVendor.isActive : true,
      phone: insertVendor.phone || null,
      address: insertVendor.address || null,
      specialties: insertVendor.specialties || null,
      certifications: insertVendor.certifications || null,
      createdAt: now,
      updatedAt: now,
    };
    this.vendors.set(id, vendor);
    return vendor;
  }

  async updateVendor(id: string, updates: Partial<Vendor>): Promise<Vendor | undefined> {
    const vendor = this.vendors.get(id);
    if (!vendor) return undefined;
    
    const updatedVendor = { ...vendor, ...updates, updatedAt: new Date() };
    this.vendors.set(id, updatedVendor);
    return updatedVendor;
  }

  // RFP methods
  async getRFPs(): Promise<RFP[]> {
    return Array.from(this.rfps.values());
  }

  async getRFP(id: string): Promise<RFP | undefined> {
    return this.rfps.get(id);
  }

  async createRFP(insertRFP: InsertRFP): Promise<RFP> {
    const id = randomUUID();
    const now = new Date();
    const rfp: RFP = {
      ...insertRFP,
      id,
      status: insertRFP.status || "draft",
      budget: insertRFP.budget || null,
      currency: insertRFP.currency || "USD",
      priority: insertRFP.priority || "medium",
      requirements: insertRFP.requirements || null,
      evaluationCriteria: insertRFP.evaluationCriteria || null,
      submissionDeadline: insertRFP.submissionDeadline || null,
      expectedStartDate: insertRFP.expectedStartDate || null,
      expectedEndDate: insertRFP.expectedEndDate || null,
      createdBy: insertRFP.createdBy || null,
      approvedBy: insertRFP.approvedBy || null,
      aiAnalysisResults: insertRFP.aiAnalysisResults || null,
      createdAt: now,
      updatedAt: now,
    };
    this.rfps.set(id, rfp);
    return rfp;
  }

  async updateRFP(id: string, updates: Partial<RFP>): Promise<RFP | undefined> {
    const rfp = this.rfps.get(id);
    if (!rfp) return undefined;
    
    const updatedRFP = { ...rfp, ...updates, updatedAt: new Date() };
    this.rfps.set(id, updatedRFP);
    return updatedRFP;
  }

  // Quotation methods
  async getQuotations(): Promise<Quotation[]> {
    return Array.from(this.quotations.values());
  }

  async getQuotationsByRFP(rfpId: string): Promise<Quotation[]> {
    return Array.from(this.quotations.values()).filter(q => q.rfpId === rfpId);
  }

  async getQuotation(id: string): Promise<Quotation | undefined> {
    return this.quotations.get(id);
  }

  async createQuotation(insertQuotation: InsertQuotation): Promise<Quotation> {
    const id = randomUUID();
    const now = new Date();
    const quotation: Quotation = {
      ...insertQuotation,
      id,
      status: insertQuotation.status || "submitted",
      currency: insertQuotation.currency || "USD",
      deliveryTimeline: insertQuotation.deliveryTimeline || null,
      deliveryTimelineDays: insertQuotation.deliveryTimelineDays || null,
      validUntil: insertQuotation.validUntil || null,
      items: insertQuotation.items || null,
      terms: insertQuotation.terms || null,
      notes: insertQuotation.notes || null,
      attachments: insertQuotation.attachments || null,
      complianceScore: insertQuotation.complianceScore || null,
      aiEvaluationResults: insertQuotation.aiEvaluationResults || null,
      isRecommended: insertQuotation.isRecommended || false,
      createdAt: now,
      updatedAt: now,
    };
    this.quotations.set(id, quotation);
    return quotation;
  }

  async updateQuotation(id: string, updates: Partial<Quotation>): Promise<Quotation | undefined> {
    const quotation = this.quotations.get(id);
    if (!quotation) return undefined;
    
    const updatedQuotation = { ...quotation, ...updates, updatedAt: new Date() };
    this.quotations.set(id, updatedQuotation);
    return updatedQuotation;
  }

  // Contract methods
  async getContracts(): Promise<Contract[]> {
    return Array.from(this.contracts.values());
  }

  async getContract(id: string): Promise<Contract | undefined> {
    return this.contracts.get(id);
  }

  async createContract(insertContract: InsertContract): Promise<Contract> {
    const id = randomUUID();
    const now = new Date();
    const contract: Contract = {
      ...insertContract,
      id,
      status: insertContract.status || "draft",
      currency: insertContract.currency || "USD",
      quotationId: insertContract.quotationId || null,
      contractNumber: insertContract.contractNumber || null,
      paymentTerms: insertContract.paymentTerms || null,
      deliveryTerms: insertContract.deliveryTerms || null,
      performanceMetrics: insertContract.performanceMetrics || null,
      auditResults: insertContract.auditResults || null,
      criticalIssues: insertContract.criticalIssues || 0,
      warnings: insertContract.warnings || 0,
      suggestions: insertContract.suggestions || 0,
      documentPath: insertContract.documentPath || null,
      signedBy: insertContract.signedBy || null,
      createdAt: now,
      updatedAt: now,
    };
    this.contracts.set(id, contract);
    return contract;
  }

  async updateContract(id: string, updates: Partial<Contract>): Promise<Contract | undefined> {
    const contract = this.contracts.get(id);
    if (!contract) return undefined;
    
    const updatedContract = { ...contract, ...updates, updatedAt: new Date() };
    this.contracts.set(id, updatedContract);
    return updatedContract;
  }

  // Document methods
  async getDocuments(): Promise<Document[]> {
    return Array.from(this.documents.values());
  }

  async getDocument(id: string): Promise<Document | undefined> {
    return this.documents.get(id);
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const id = randomUUID();
    const document: Document = {
      ...insertDocument,
      id,
      category: insertDocument.category || null,
      fileSize: insertDocument.fileSize || null,
      mimeType: insertDocument.mimeType || null,
      relatedEntityType: insertDocument.relatedEntityType || null,
      relatedEntityId: insertDocument.relatedEntityId || null,
      uploadedBy: insertDocument.uploadedBy || null,
      tags: insertDocument.tags || null,
      isArchived: insertDocument.isArchived || false,
      createdAt: new Date(),
    };
    this.documents.set(id, document);
    return document;
  }

  // Notification methods
  async getNotifications(userId: string): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      ...insertNotification,
      id,
      type: insertNotification.type || "info",
      relatedEntityType: insertNotification.relatedEntityType || null,
      relatedEntityId: insertNotification.relatedEntityId || null,
      isRead: insertNotification.isRead || false,
      createdAt: new Date(),
    };
    this.notifications.set(id, notification);
    return notification;
  }

  async markNotificationAsRead(id: string): Promise<void> {
    const notification = this.notifications.get(id);
    if (notification) {
      notification.isRead = true;
      this.notifications.set(id, notification);
    }
  }

  // Activity methods
  async getActivities(): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime())
      .slice(0, 20); // Return last 20 activities
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = randomUUID();
    const activity: Activity = {
      ...insertActivity,
      id,
      userId: insertActivity.userId || null,
      entityType: insertActivity.entityType || null,
      entityId: insertActivity.entityId || null,
      details: insertActivity.details || null,
      metadata: insertActivity.metadata || null,
      createdAt: new Date(),
    };
    this.activities.set(id, activity);
    return activity;
  }

  // Analytics methods
  async getDashboardMetrics(): Promise<{
    activeRFPs: number;
    pendingApprovals: number;
    costSavings: number;
    activeVendors: number;
  }> {
    const rfps = Array.from(this.rfps.values());
    const vendors = Array.from(this.vendors.values());
    
    const activeRFPs = rfps.filter(rfp => ['published', 'under_review'].includes(rfp.status || '')).length;
    const pendingApprovals = rfps.filter(rfp => rfp.status === 'under_review').length;
    const activeVendors = vendors.filter(vendor => vendor.isActive).length;
    
    // Cost savings would be calculated from actual contract data
    const costSavings = 0; // Start with 0, will be calculated by AI service
    
    return {
      activeRFPs,
      pendingApprovals,
      costSavings,
      activeVendors,
    };
  }
}

export const storage = new MemStorage();
