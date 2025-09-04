import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const plants = pgTable("plants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  scientificName: text("scientific_name"),
  species: text("species"),
  currentHeight: real("current_height"),
  age: text("age"),
  location: text("location"),
  notes: text("notes"),
  imageUrl: text("image_url"),
  healthStatus: text("health_status").default("unknown"),
  healthScore: integer("health_score"),
  lastWatered: timestamp("last_watered"),
  lastFertilized: timestamp("last_fertilized"),
  wateringFrequency: text("watering_frequency").default("weekly"),
  fertilizingFrequency: text("fertilizing_frequency").default("monthly"),
  repottingFrequency: text("repotting_frequency").default("annually"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const growthRecords = pgTable("growth_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  plantId: varchar("plant_id").notNull().references(() => plants.id, { onDelete: "cascade" }),
  height: real("height"),
  imageUrl: text("image_url"),
  notes: text("notes"),
  recordedAt: timestamp("recorded_at").defaultNow(),
});

export const healthAnalyses = pgTable("health_analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  plantId: varchar("plant_id").notNull().references(() => plants.id, { onDelete: "cascade" }),
  imageUrl: text("image_url").notNull(),
  analysis: json("analysis").$type<{
    healthScore: number;
    status: string;
    observations: string[];
    recommendations: string[];
    issues: string[];
  }>(),
  confidence: real("confidence"),
  analyzedAt: timestamp("analyzed_at").defaultNow(),
});

export const insertPlantSchema = createInsertSchema(plants).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertGrowthRecordSchema = createInsertSchema(growthRecords).omit({
  id: true,
  recordedAt: true,
});

export const insertHealthAnalysisSchema = createInsertSchema(healthAnalyses).omit({
  id: true,
  analyzedAt: true,
});

export type InsertPlant = z.infer<typeof insertPlantSchema>;
export type Plant = typeof plants.$inferSelect;
export type InsertGrowthRecord = z.infer<typeof insertGrowthRecordSchema>;
export type GrowthRecord = typeof growthRecords.$inferSelect;
export type InsertHealthAnalysis = z.infer<typeof insertHealthAnalysisSchema>;
export type HealthAnalysis = typeof healthAnalyses.$inferSelect;

// Keep existing user schema for compatibility
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
