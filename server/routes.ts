import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { aiService } from "./services/aiService";
import { insertRfpSchema, insertVendorSchema, insertQuotationSchema, insertContractSchema, insertDocumentSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // File uploads setup
  const configuredUploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
  const uploadDir = path.resolve(configuredUploadDir);
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
  const upload = multer({ dest: uploadDir });

  // Dashboard metrics
  app.get("/api/dashboard/metrics", async (req, res) => {
    try {
      const metrics = await storage.getDashboardMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard metrics" });
    }
  });

  // RFP routes
  app.get("/api/rfps", async (req, res) => {
    try {
      const rfps = await storage.getRFPs();
      res.json(rfps);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch RFPs" });
    }
  });

  app.get("/api/rfps/:id", async (req, res) => {
    try {
      const rfp = await storage.getRFP(req.params.id);
      if (!rfp) {
        return res.status(404).json({ message: "RFP not found" });
      }
      res.json(rfp);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch RFP" });
    }
  });

  app.post("/api/rfps", async (req, res) => {
    try {
      const validatedData = insertRfpSchema.parse(req.body);
      const rfp = await storage.createRFP(validatedData);
      
      // Log activity
      await storage.createActivity({
        action: "RFP Created",
        entityType: "rfp",
        entityId: rfp.id,
        details: `RFP "${rfp.title}" created`,
        userId: validatedData.createdBy || undefined,
      });

      res.status(201).json(rfp);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create RFP" });
    }
  });

  app.put("/api/rfps/:id", async (req, res) => {
    try {
      const updates = req.body;
      const rfp = await storage.updateRFP(req.params.id, updates);
      if (!rfp) {
        return res.status(404).json({ message: "RFP not found" });
      }
      res.json(rfp);
    } catch (error) {
      res.status(500).json({ message: "Failed to update RFP" });
    }
  });

  // Vendor routes
  app.get("/api/vendors", async (req, res) => {
    try {
      const vendors = await storage.getVendors();
      res.json(vendors);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch vendors" });
    }
  });

  app.get("/api/vendors/:id", async (req, res) => {
    try {
      const vendor = await storage.getVendor(req.params.id);
      if (!vendor) {
        return res.status(404).json({ message: "Vendor not found" });
      }
      res.json(vendor);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch vendor" });
    }
  });

  app.post("/api/vendors", async (req, res) => {
    try {
      const validatedData = insertVendorSchema.parse(req.body);
      const vendor = await storage.createVendor(validatedData);
      res.status(201).json(vendor);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create vendor" });
    }
  });

  app.put("/api/vendors/:id", async (req, res) => {
    try {
      const updates = req.body;
      const vendor = await storage.updateVendor(req.params.id, updates);
      if (!vendor) {
        return res.status(404).json({ message: "Vendor not found" });
      }
      res.json(vendor);
    } catch (error) {
      res.status(500).json({ message: "Failed to update vendor" });
    }
  });

  // Quotation routes
  app.get("/api/quotations", async (req, res) => {
    try {
      const rfpId = req.query.rfpId as string;
      const quotations = rfpId 
        ? await storage.getQuotationsByRFP(rfpId)
        : await storage.getQuotations();
      res.json(quotations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch quotations" });
    }
  });

  app.post("/api/quotations", async (req, res) => {
    try {
      const validatedData = insertQuotationSchema.parse(req.body);
      const quotation = await storage.createQuotation(validatedData);
      res.status(201).json(quotation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create quotation" });
    }
  });

  // AI-powered quotation evaluation
  app.post("/api/quotations/:id/evaluate", async (req, res) => {
    try {
      const quotation = await storage.getQuotation(req.params.id);
      if (!quotation) {
        return res.status(404).json({ message: "Quotation not found" });
      }

      const vendor = await storage.getVendor(quotation.vendorId);
      const rfp = await storage.getRFP(quotation.rfpId);
      
      if (!vendor || !rfp) {
        return res.status(400).json({ message: "Missing vendor or RFP data" });
      }

      const evaluationData = {
        vendor: {
          name: vendor.name,
          rating: parseFloat(vendor.rating || "0"),
          complianceScore: parseFloat(vendor.complianceScore || "0"),
          performanceHistory: `${vendor.totalContracts} total contracts, ${vendor.activeContracts} active`,
        },
        quotation: {
          totalCost: parseFloat(quotation.totalCost || "0"),
          budget: parseFloat(rfp.budget || "0"),
          deliveryTimeline: quotation.deliveryTimeline || "Not specified",
          terms: quotation.terms || "Standard terms",
          items: quotation.items as any[] || [],
        },
        requirements: {
          criteria: (rfp.evaluationCriteria as any)?.criteria || ["Cost", "Quality", "Delivery"],
          priorities: (rfp.evaluationCriteria as any)?.priorities || ["Cost-effectiveness", "Timely delivery"],
          constraints: (rfp.evaluationCriteria as any)?.constraints || ["Budget compliance", "Quality standards"],
        },
      };

      const evaluation = await aiService.evaluateVendorQuotation(evaluationData);
      
      // Update quotation with AI results
      await storage.updateQuotation(quotation.id, {
        aiEvaluationResults: evaluation,
        complianceScore: evaluation.complianceScore.toString(),
        isRecommended: evaluation.recommendation === 'recommended',
      });

      res.json(evaluation);
    } catch (error) {
      console.error('Quotation evaluation error:', error);
      res.status(500).json({ message: "Failed to evaluate quotation: " + (error as Error).message });
    }
  });

  // Contract routes
  app.get("/api/contracts", async (req, res) => {
    try {
      const contracts = await storage.getContracts();
      res.json(contracts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch contracts" });
    }
  });

  app.post("/api/contracts", async (req, res) => {
    try {
      const validatedData = insertContractSchema.parse(req.body);
      const contract = await storage.createContract(validatedData);
      res.status(201).json(contract);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create contract" });
    }
  });

  // AI-powered contract audit
  app.post("/api/contracts/:id/audit", async (req, res) => {
    try {
      const contract = await storage.getContract(req.params.id);
      if (!contract) {
        return res.status(404).json({ message: "Contract not found" });
      }

      const contractText = req.body.contractText || "Sample contract content for audit analysis";
      const contractType = contract.title ? contract.title.toLowerCase() : "service agreement";

      const auditResult = await aiService.auditContract(contractText, contractType);
      
      // Update contract with audit results
      await storage.updateContract(contract.id, {
        auditResults: auditResult,
        criticalIssues: auditResult.criticalIssues.filter(i => i.severity === 'critical').length,
        warnings: auditResult.criticalIssues.filter(i => i.severity === 'warning').length,
        suggestions: auditResult.criticalIssues.filter(i => i.severity === 'suggestion').length,
      });

      res.json(auditResult);
    } catch (error) {
      console.error('Contract audit error:', error);
      res.status(500).json({ message: "Failed to audit contract: " + (error as Error).message });
    }
  });

  // Activities and notifications
  app.get("/api/activities", async (req, res) => {
    try {
      const activities = await storage.getActivities();
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  // Document routes
  app.get('/api/documents', async (_req, res) => {
    try {
      const docs = await storage.getDocuments();
      res.json(docs);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch documents' });
    }
  });

  app.post('/api/documents', async (req, res) => {
    try {
      const validated = insertDocumentSchema.parse(req.body);
      const doc = await storage.createDocument(validated);
      res.status(201).json(doc);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      res.status(500).json({ message: 'Failed to create document' });
    }
  });

  app.post('/api/documents/upload', upload.single('file'), async (req, res) => {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).send('No file uploaded');
      }
      const metadataRaw = typeof req.body.metadata === 'string' ? req.body.metadata : '{}';
      const metadata = JSON.parse(metadataRaw || '{}');

      const relativeFilePath = path.relative(process.cwd(), file.path).replace(/\\/g, '/');

      const doc = await storage.createDocument({
        name: metadata.name || file.originalname,
        type: path.extname(file.originalname).replace('.', '') || 'file',
        category: metadata.category || null,
        filePath: relativeFilePath,
        fileSize: file.size,
        mimeType: file.mimetype,
        relatedEntityType: metadata.relatedEntityType || null,
        relatedEntityId: metadata.relatedEntityId || null,
        uploadedBy: metadata.uploadedBy || null,
        tags: metadata.tags || null,
        isArchived: false,
      });

      res.status(201).json(doc);
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).send('Upload failed');
    }
  });

  app.get("/api/notifications/:userId", async (req, res) => {
    try {
      const notifications = await storage.getNotifications(req.params.userId);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.put("/api/notifications/:id/read", async (req, res) => {
    try {
      await storage.markNotificationAsRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // AI cost optimization insights
  app.get("/api/ai/cost-optimization", async (req, res) => {
    try {
      const contracts = await storage.getContracts();
      const vendors = await storage.getVendors();
      
      const procurementData = {
        currentSpending: contracts.reduce((sum, c) => sum + parseFloat(c.totalValue || "0"), 0),
        categories: [
          { name: "IT Hardware", amount: 150000, vendors: 3 },
          { name: "Office Supplies", amount: 45000, vendors: 2 },
          { name: "Professional Services", amount: 200000, vendors: 5 },
        ],
        historicalData: [
          { period: "Q1 2024", amount: 380000 },
          { period: "Q2 2024", amount: 420000 },
          { period: "Q3 2024", amount: 395000 },
        ],
        upcomingRequirements: [
          "IT hardware refresh for 200 employees",
          "Annual office supplies contract renewal",
          "New software licensing requirements",
        ],
      };

      const insights = await aiService.generateCostOptimizationInsights(procurementData);
      res.json(insights);
    } catch (error) {
      console.error('Cost optimization error:', error);
      res.status(500).json({ message: "Failed to generate cost optimization insights: " + (error as Error).message });
    }
  });

  // Search and filtering
  app.get("/api/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      const type = req.query.type as string;
      
      if (!query) {
        return res.status(400).json({ message: "Search query is required" });
      }

      const results: any = { rfps: [], vendors: [], contracts: [], quotations: [] };
      
      if (!type || type === 'rfps') {
        const rfps = await storage.getRFPs();
        results.rfps = rfps.filter(rfp => 
          rfp.title.toLowerCase().includes(query.toLowerCase()) ||
          rfp.description.toLowerCase().includes(query.toLowerCase())
        );
      }
      
      if (!type || type === 'vendors') {
        const vendors = await storage.getVendors();
        results.vendors = vendors.filter(vendor =>
          vendor.name.toLowerCase().includes(query.toLowerCase())
        );
      }
      
      if (!type || type === 'contracts') {
        const contracts = await storage.getContracts();
        results.contracts = contracts.filter(contract =>
          contract.title.toLowerCase().includes(query.toLowerCase())
        );
      }

      res.json(results);
    } catch (error) {
      res.status(500).json({ message: "Search failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
