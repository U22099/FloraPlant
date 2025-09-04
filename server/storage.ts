import { type User, type InsertUser, type Plant, type InsertPlant, type GrowthRecord, type InsertGrowthRecord, type HealthAnalysis, type InsertHealthAnalysis } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Plant methods
  getPlants(): Promise<Plant[]>;
  getPlant(id: string): Promise<Plant | undefined>;
  createPlant(plant: InsertPlant): Promise<Plant>;
  updatePlant(id: string, updates: Partial<InsertPlant>): Promise<Plant | undefined>;
  deletePlant(id: string): Promise<boolean>;
  
  // Growth record methods
  getGrowthRecords(plantId: string): Promise<GrowthRecord[]>;
  createGrowthRecord(record: InsertGrowthRecord): Promise<GrowthRecord>;
  
  // Health analysis methods
  getHealthAnalyses(plantId: string): Promise<HealthAnalysis[]>;
  createHealthAnalysis(analysis: InsertHealthAnalysis): Promise<HealthAnalysis>;
  getLatestHealthAnalysis(plantId: string): Promise<HealthAnalysis | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private plants: Map<string, Plant>;
  private growthRecords: Map<string, GrowthRecord>;
  private healthAnalyses: Map<string, HealthAnalysis>;

  constructor() {
    this.users = new Map();
    this.plants = new Map();
    this.growthRecords = new Map();
    this.healthAnalyses = new Map();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Plant methods
  async getPlants(): Promise<Plant[]> {
    return Array.from(this.plants.values()).sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async getPlant(id: string): Promise<Plant | undefined> {
    return this.plants.get(id);
  }

  async createPlant(insertPlant: InsertPlant): Promise<Plant> {
    const id = randomUUID();
    const now = new Date();
    const plant: Plant = {
      name: insertPlant.name,
      scientificName: insertPlant.scientificName || null,
      species: insertPlant.species || null,
      currentHeight: insertPlant.currentHeight || null,
      age: insertPlant.age || null,
      location: insertPlant.location || null,
      notes: insertPlant.notes || null,
      imageUrl: insertPlant.imageUrl || null,
      healthStatus: insertPlant.healthStatus || "unknown",
      healthScore: insertPlant.healthScore || null,
      lastWatered: insertPlant.lastWatered || null,
      lastFertilized: insertPlant.lastFertilized || null,
      wateringFrequency: insertPlant.wateringFrequency || "weekly",
      fertilizingFrequency: insertPlant.fertilizingFrequency || "monthly",
      repottingFrequency: insertPlant.repottingFrequency || "annually",
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.plants.set(id, plant);
    return plant;
  }

  async updatePlant(id: string, updates: Partial<InsertPlant>): Promise<Plant | undefined> {
    const plant = this.plants.get(id);
    if (!plant) return undefined;
    
    const updatedPlant: Plant = {
      ...plant,
      ...updates,
      updatedAt: new Date(),
    };
    this.plants.set(id, updatedPlant);
    return updatedPlant;
  }

  async deletePlant(id: string): Promise<boolean> {
    const deleted = this.plants.delete(id);
    if (deleted) {
      // Also delete related records
      Array.from(this.growthRecords.entries()).forEach(([recordId, record]) => {
        if (record.plantId === id) {
          this.growthRecords.delete(recordId);
        }
      });
      Array.from(this.healthAnalyses.entries()).forEach(([analysisId, analysis]) => {
        if (analysis.plantId === id) {
          this.healthAnalyses.delete(analysisId);
        }
      });
    }
    return deleted;
  }

  // Growth record methods
  async getGrowthRecords(plantId: string): Promise<GrowthRecord[]> {
    return Array.from(this.growthRecords.values())
      .filter(record => record.plantId === plantId)
      .sort((a, b) => new Date(b.recordedAt || 0).getTime() - new Date(a.recordedAt || 0).getTime());
  }

  async createGrowthRecord(insertRecord: InsertGrowthRecord): Promise<GrowthRecord> {
    const id = randomUUID();
    const record: GrowthRecord = {
      plantId: insertRecord.plantId,
      height: insertRecord.height || null,
      imageUrl: insertRecord.imageUrl || null,
      notes: insertRecord.notes || null,
      id,
      recordedAt: new Date(),
    };
    this.growthRecords.set(id, record);
    return record;
  }

  // Health analysis methods
  async getHealthAnalyses(plantId: string): Promise<HealthAnalysis[]> {
    return Array.from(this.healthAnalyses.values())
      .filter(analysis => analysis.plantId === plantId)
      .sort((a, b) => new Date(b.analyzedAt || 0).getTime() - new Date(a.analyzedAt || 0).getTime());
  }

  async createHealthAnalysis(insertAnalysis: InsertHealthAnalysis): Promise<HealthAnalysis> {
    const id = randomUUID();
    const analysis: HealthAnalysis = {
      plantId: insertAnalysis.plantId,
      imageUrl: insertAnalysis.imageUrl,
      analysis: insertAnalysis.analysis ? {
        healthScore: insertAnalysis.analysis.healthScore,
        status: insertAnalysis.analysis.status,
        observations: Array.isArray(insertAnalysis.analysis.observations) ? insertAnalysis.analysis.observations as string[] : [],
        recommendations: Array.isArray(insertAnalysis.analysis.recommendations) ? insertAnalysis.analysis.recommendations as string[] : [],
        issues: Array.isArray(insertAnalysis.analysis.issues) ? insertAnalysis.analysis.issues as string[] : [],
      } : null,
      confidence: insertAnalysis.confidence || null,
      id,
      analyzedAt: new Date(),
    };
    this.healthAnalyses.set(id, analysis);
    return analysis;
  }

  async getLatestHealthAnalysis(plantId: string): Promise<HealthAnalysis | undefined> {
    const analyses = await this.getHealthAnalyses(plantId);
    return analyses[0];
  }
}

export const storage = new MemStorage();
