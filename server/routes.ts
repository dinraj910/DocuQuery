import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { z } from "zod";
import { storage } from "./storage";
import { insertDocumentSchema, insertChatMessageSchema } from "@shared/schema";
import { GoogleGenAI } from "@google/genai";
import pdfParse from "pdf-parse";

const genai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || "AIzaSyAU1gjChEcjzJ2gv06MjOZxYCFn0VQvS1E"
});

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

function calculateReadTime(wordCount: number): number {
  const averageWPM = 200;
  return Math.ceil(wordCount / averageWPM);
}

function extractKeyTopics(text: string): string[] {
  // Simple keyword extraction - in production, you'd use more sophisticated NLP
  const commonWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'this', 'that', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should']);
  
  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 3 && !commonWords.has(word));
  
  const wordFreq = new Map<string, number>();
  words.forEach(word => {
    wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
  });
  
  return Array.from(wordFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word]) => word.charAt(0).toUpperCase() + word.slice(1));
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Upload PDF endpoint
  app.post("/api/upload", upload.single('pdf'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      // Extract text from PDF
      const pdfData = await pdfParse(req.file.buffer);
      const content = pdfData.text;
      
      if (!content || content.trim().length === 0) {
        return res.status(400).json({ error: "Could not extract text from PDF" });
      }

      // Create document record
      const documentData = insertDocumentSchema.parse({
        filename: req.file.filename || `${Date.now()}.pdf`,
        originalName: req.file.originalname,
        fileSize: req.file.size,
        content,
      });

      const document = await storage.createDocument(documentData);

      // Calculate metadata
      const wordCount = content.split(/\s+/).length;
      const readTimeMinutes = calculateReadTime(wordCount);
      const keyTopics = extractKeyTopics(content);

      // Generate AI summary
      try {
        const summaryPrompt = `Please provide a comprehensive, well-structured summary of the following document using markdown formatting for better readability.

Format your summary with:
- ## Main Topic/Title at the top
- ### Key Sections with subheadings  
- **Bold** important terms and concepts
- Bullet points (-) for main ideas
- Tables using | symbols when comparing concepts
- \`code formatting\` for technical terms

Focus on key concepts, main ideas, and important points. Make it detailed but well-organized and easy to scan.

Document content:
${content.substring(0, 8000)}...`;
        
        const summaryResponse = await genai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: summaryPrompt,
        });

        const summary = summaryResponse.text || "Unable to generate summary";

        // Update document with analysis results
        const updatedDoc = await storage.updateDocument(document.id, {
          summary,
          keyTopics,
          wordCount,
          readTimeMinutes,
        });

        res.json(updatedDoc);
      } catch (aiError) {
        console.error('AI Summary error:', aiError);
        // Return document without summary if AI fails
        const updatedDoc = await storage.updateDocument(document.id, {
          keyTopics,
          wordCount,
          readTimeMinutes,
        });
        res.json(updatedDoc);
      }
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ error: "Failed to process PDF" });
    }
  });

  // Get document by ID
  app.get("/api/documents/:id", async (req, res) => {
    try {
      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json(document);
    } catch (error) {
      console.error('Get document error:', error);
      res.status(500).json({ error: "Failed to retrieve document" });
    }
  });

  // Get chat messages for a document
  app.get("/api/documents/:id/messages", async (req, res) => {
    try {
      const messages = await storage.getChatMessages(req.params.id);
      res.json(messages);
    } catch (error) {
      console.error('Get messages error:', error);
      res.status(500).json({ error: "Failed to retrieve messages" });
    }
  });

  // Send chat message
  app.post("/api/documents/:id/chat", async (req, res) => {
    try {
      const { message } = req.body;
      const documentId = req.params.id;

      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: "Message is required" });
      }

      // Get document for context
      const document = await storage.getDocument(documentId);
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }

      // Save user message
      const userMessageData = insertChatMessageSchema.parse({
        documentId,
        role: "user" as const,
        content: message,
      });
      await storage.createChatMessage(userMessageData);

      // Get chat history for context
      const chatHistory = await storage.getChatMessages(documentId);
      
      // Prepare context for AI
      const contextPrompt = `You are an AI study buddy helping a student understand their uploaded document. Format your responses with clear structure using markdown formatting for better readability.

Document Information:
Title: ${document.originalName}
Content: ${document.content.substring(0, 6000)}...

Previous conversation:
${chatHistory.slice(-6).map(msg => `${msg.role}: ${msg.content}`).join('\n')}

Instructions for response formatting:
- Use ## for main headings, ### for subheadings
- Create tables using | symbols when comparing concepts or listing information
- Use bullet points (-) for lists
- Use **bold** for important terms
- Use \`code\` for technical terms or formulas
- Organize information in clear, structured sections
- When explaining concepts, create comparison tables where appropriate
- Use numbered lists (1., 2., 3.) for steps or processes

Please answer the student's question based on the document content. Be helpful, accurate, and educational. Format your response attractively with proper markdown structure.

Student's question: ${message}`;

      try {
        const aiResponse = await genai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: contextPrompt,
        });

        const aiMessage = aiResponse.text;

        // Save AI response
        const aiMessageData = insertChatMessageSchema.parse({
          documentId,
          role: "assistant" as const,
          content: aiMessage || "I apologize, but I couldn't generate a response. Please try again.",
        });
        const savedAiMessage = await storage.createChatMessage(aiMessageData);

        res.json({ message: savedAiMessage });
      } catch (aiError) {
        console.error('AI Chat error:', aiError);
        
        // Save fallback response
        const fallbackMessage = "I'm sorry, but I'm having trouble processing your question right now. Please try again later.";
        const aiMessageData = insertChatMessageSchema.parse({
          documentId,
          role: "assistant" as const,
          content: fallbackMessage,
        });
        const savedAiMessage = await storage.createChatMessage(aiMessageData);
        
        res.json({ message: savedAiMessage });
      }
    } catch (error) {
      console.error('Chat error:', error);
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  // Clear chat history
  app.delete("/api/documents/:id/messages", async (req, res) => {
    try {
      await storage.clearChatMessages(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error('Clear messages error:', error);
      res.status(500).json({ error: "Failed to clear messages" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
