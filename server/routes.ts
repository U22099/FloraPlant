import express, { type Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPlantSchema, insertGrowthRecordSchema, insertHealthAnalysisSchema } from "@shared/schema";
import { analyzePlantHealth, identifyPlant } from "./services/gemini";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Plant CRUD routes
  app.get("/api/plants", async (req, res) => {
    try {
      const plants = await storage.getPlants();
      res.json(plants);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch plants" });
    }
  });

  app.get("/api/plants/:id", async (req, res) => {
    try {
      const plant = await storage.getPlant(req.params.id);
      if (!plant) {
        return res.status(404).json({ error: "Plant not found" });
      }
      res.json(plant);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch plant" });
    }
  });

  app.post("/api/plants", upload.single('image'), async (req, res) => {
    try {
      console.log(req.body);
      const body = req.body;

      // Parse numeric fields from string to number
      const currentHeight = body.currentHeight ? parseFloat(body.currentHeight as string) : undefined;
      const age = body.age ? parseFloat(body.age as string) : undefined;

      // Validate and coerce types from incoming FormData
      const newPlant = {
        name: body.name as string,
        scientificName: body.scientificName as string | null,
        currentHeight: !isNaN(currentHeight as number) && currentHeight !== undefined ? currentHeight : null,
        age: !isNaN(age as number) && age !== undefined ? age : null,
        location: body.location as string | null,
        notes: body.notes as string | null,
        wateringFrequency: body.wateringFrequency as
          | "daily"
          | "weekly"
          | "bi-weekly"
          | "monthly",
        fertilizingFrequency: body.fertilizingFrequency as
          | "weekly"
          | "bi-weekly"
          | "monthly"
          | "annually",
        repottingFrequency: body.repottingFrequency as
          | "annually"
          | "bi-annually"
          | "every-few-years",
      };

      const plantData = insertPlantSchema.parse(newPlant);

      // Handle image upload
      if (req.file) {
        const imageUrl = `/uploads/${req.file.filename}`;
        plantData.imageUrl = imageUrl;
      }

      const plant = await storage.createPlant(plantData);
      res.status(201).json(plant);
    } catch (error) {
      console.error("Create plant error:", error);
      res.status(400).json({ error: "Invalid plant data" });
    }
  });

  app.put("/api/plants/:id", upload.single('image'), async (req, res) => {
    try {
      const updates = insertPlantSchema.partial().parse(req.body);

      // Handle image upload
      if (req.file) {
        updates.imageUrl = `/uploads/${req.file.filename}`;
      }

      const plant = await storage.updatePlant(req.params.id, updates);
      if (!plant) {
        return res.status(404).json({ error: "Plant not found" });
      }
      res.json(plant);
    } catch (error) {
      res.status(400).json({ error: "Invalid update data" });
    }
  });

  app.delete("/api/plants/:id", async (req, res) => {
    try {
      const deleted = await storage.deletePlant(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Plant not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete plant" });
    }
  });

  // Growth records routes
  app.get("/api/plants/:plantId/growth", async (req, res) => {
    try {
      const records = await storage.getGrowthRecords(req.params.plantId);
      res.json(records);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch growth records" });
    }
  });

  app.post("/api/plants/:plantId/growth", upload.single('image'), async (req, res) => {
    try {
      const body = req.body;
      const currentHeight = body.currentHeight ? parseFloat(body.currentHeight as string) : undefined;

      const plant = {
        currentHeight: !isNaN(currentHeight as number) && currentHeight !== undefined ? currentHeight : null,
        notes: body.notes as string | null,
      };
      
      const recordData = insertGrowthRecordSchema.parse({
        ...plant,
        plantId: req.params.plantId,
      });

      if (req.file) {
        recordData.imageUrl = `/uploads/${req.file.filename}`;
      }

      const record = await storage.createGrowthRecord(recordData);
      res.status(201).json(record);
    } catch (error) {
      res.status(400).json({ error: "Invalid growth record data" });
    }
  });

  // Health analysis routes
  app.get("/api/plants/:plantId/health", async (req, res) => {
    try {
      const analyses = await storage.getHealthAnalyses(req.params.plantId);
      res.json(analyses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch health analyses" });
    }
  });

  app.get("/api/plants/:plantId/health/latest", async (req, res) => {
    try {
      const analysis = await storage.getLatestHealthAnalysis(req.params.plantId);
      if (!analysis) {
        return res.status(404).json({ error: "No health analysis found" });
      }
      res.json(analysis);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch latest health analysis" });
    }
  });

  app.post("/api/plants/:plantId/analyze", upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Image file is required" });
      }

      const imagePath = req.file.path;

      try {
        const { analysis, confidence } = await analyzePlantHealth(imagePath);

        const healthAnalysis = await storage.createHealthAnalysis({
          plantId: req.params.plantId,
          imageUrl: `/uploads/${req.file.filename}`,
          analysis,
          confidence,
        });

        // Update plant health status
        await storage.updatePlant(req.params.plantId, {
          healthStatus: analysis.status,
          healthScore: analysis.healthScore,
        });

        res.json(healthAnalysis);
      } catch (geminiError) {
        console.error("Gemini analysis error:", geminiError);
        res.status(500).json({
          error: "Failed to analyze plant health",
          details: geminiError instanceof Error ? geminiError.message : 'Unknown error'
        });
      }
    } catch (error) {
      console.error("Health analysis error:", error);
      res.status(500).json({ error: "Failed to process health analysis" });
    }
  });

  // Plant identification route
  app.post("/api/identify-plant", upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Image file is required" });
      }

      const imagePath = req.file.path;

      try {
        const identification = await identifyPlant(imagePath);
        res.json(identification);
      } catch (geminiError) {
        console.error("Gemini identification error:", geminiError);
        res.status(500).json({
          error: "Failed to identify plant",
          details: geminiError instanceof Error ? geminiError.message : 'Unknown error'
        });
      }
    } catch (error) {
      console.error("Plant identification error:", error);
      res.status(500).json({ error: "Failed to process plant identification" });
    }
  });

  // Serve uploaded images
  app.use('/uploads', express.static(uploadDir));

  const httpServer = createServer(app);
  return httpServer;
}
