import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDocumentSchema, updateDocumentSchema, fieldUpdateSchema } from "@shared/schema";
import { analyzeDocument, improveContent, updateDocumentFields, generateDocument } from "./services/openai";
import { processUploadedFile, generateDownloadContent } from "./services/documentProcessor";
import multer from "multer";
import * as path from "path";
import * as fs from "fs";

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'image/jpeg',
      'image/png'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type') as any, false);
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all documents
  app.get("/api/documents", async (req, res) => {
    try {
      const documents = await storage.getAllDocuments();
      res.json(documents);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  // Get single document
  app.get("/api/documents/:id", async (req, res) => {
    try {
      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      res.json(document);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch document" });
    }
  });

  // Upload document
  app.post("/api/documents/upload", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file provided" });
      }

      // Process the uploaded file
      const processed = await processUploadedFile(req.file.path, req.file.mimetype);
      
      // Analyze with AI
      const analysis = await analyzeDocument(processed.content);

      // Create document record
      const documentData = {
        name: req.file.originalname.replace(/\.[^/.]+$/, ""), // Remove extension
        originalName: req.file.originalname,
        type: req.file.mimetype,
        size: req.file.size,
        content: processed.content,
        metadata: processed.metadata,
        fields: analysis.extractedFields,
        aiAnalysis: analysis,
        versions: [
          {
            id: Date.now().toString(),
            name: "Original upload",
            content: processed.content,
            createdAt: new Date().toISOString()
          }
        ]
      };

      const document = await storage.createDocument(documentData);

      // Clean up uploaded file
      await fs.promises.unlink(req.file.path);

      res.json(document);
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ message: "Failed to upload document: " + (error as Error).message });
    }
  });

  // Analyze document with AI
  app.post("/api/documents/:id/analyze", async (req, res) => {
    try {
      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }

      const analysis = await analyzeDocument(document.content || "");
      
      const updated = await storage.updateDocument(req.params.id, {
        aiAnalysis: analysis,
        fields: analysis.extractedFields
      });

      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Failed to analyze document: " + (error as Error).message });
    }
  });

  // Improve document content
  app.post("/api/documents/:id/improve", async (req, res) => {
    try {
      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ message: "Prompt is required" });
      }

      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }

      const improvedContent = await improveContent(document.content || "", prompt);
      
      // Add to version history
      const versions = document.versions as any[] || [];
      versions.push({
        id: Date.now().toString(),
        name: "AI improved version",
        content: improvedContent,
        createdAt: new Date().toISOString(),
        prompt
      });

      const updated = await storage.updateDocument(req.params.id, {
        content: improvedContent,
        versions
      });

      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Failed to improve document: " + (error as Error).message });
    }
  });

  // Update document fields
  app.patch("/api/documents/:id/fields", async (req, res) => {
    try {
      const fieldUpdates = fieldUpdateSchema.parse(req.body);
      
      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }

      let updatedContent = document.content || "";
      
      // If AI prompt is provided, use AI to apply changes
      if (fieldUpdates.aiPrompt) {
        updatedContent = await updateDocumentFields(updatedContent, fieldUpdates);
      }

      // Add to version history
      const versions = document.versions as any[] || [];
      versions.push({
        id: Date.now().toString(),
        name: "Field updates",
        content: updatedContent,
        createdAt: new Date().toISOString(),
        fieldUpdates
      });

      const updated = await storage.updateDocument(req.params.id, {
        content: updatedContent,
        fields: { ...(document.fields as object || {}), ...fieldUpdates },
        versions
      });

      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Failed to update fields: " + (error as Error).message });
    }
  });

  // Generate new document
  app.post("/api/documents/generate", async (req, res) => {
    try {
      const { description, type } = req.body;
      if (!description || !type) {
        return res.status(400).json({ message: "Description and type are required" });
      }

      const content = await generateDocument(description, type);
      const analysis = await analyzeDocument(content);

      const documentData = {
        name: `Generated ${type}`,
        originalName: `generated_${type}_${Date.now()}.txt`,
        type: 'text/plain',
        size: Buffer.byteLength(content, 'utf8'),
        content,
        metadata: {
          format: 'generated',
          wordCount: content.split(/\s+/).length,
          fileSize: Buffer.byteLength(content, 'utf8')
        },
        fields: analysis.extractedFields,
        aiAnalysis: analysis,
        versions: [
          {
            id: Date.now().toString(),
            name: "Generated version",
            content,
            createdAt: new Date().toISOString(),
            description,
            type
          }
        ]
      };

      const document = await storage.createDocument(documentData);
      res.json(document);
    } catch (error) {
      res.status(500).json({ message: "Failed to generate document: " + (error as Error).message });
    }
  });

  // Download document in specified format
  app.get("/api/documents/:id/download/:format", async (req, res) => {
    try {
      const { id, format } = req.params;
      
      if (!['pdf', 'docx', 'txt'].includes(format)) {
        return res.status(400).json({ message: "Unsupported format" });
      }

      const document = await storage.getDocument(id);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }

      const content = generateDownloadContent(document.content || "", format as any);
      const fileName = `${document.name}.${format}`;
      
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.setHeader('Content-Type', getContentType(format));
      res.send(content);
    } catch (error) {
      res.status(500).json({ message: "Failed to download document: " + (error as Error).message });
    }
  });

  // Delete document
  app.delete("/api/documents/:id", async (req, res) => {
    try {
      const success = await storage.deleteDocument(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Document not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function getContentType(format: string): string {
  switch (format) {
    case 'pdf':
      return 'application/pdf';
    case 'docx':
      return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    case 'txt':
      return 'text/plain';
    default:
      return 'application/octet-stream';
  }
}
