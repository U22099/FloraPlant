import { Plant, GrowthRecord, HealthAnalysis } from "@shared/schema";
import { format, differenceInDays, parseISO } from "date-fns";

// Health status utilities
export function getHealthStatusColor(status: string): string {
  switch (status?.toLowerCase()) {
    case "excellent":
      return "bg-green-500";
    case "good":
      return "bg-green-400";
    case "fair":
      return "bg-yellow-500";
    case "poor":
      return "bg-orange-500";
    case "critical":
      return "bg-red-500";
    default:
      return "bg-gray-400";
  }
}

export function getHealthStatusText(status: string): string {
  switch (status?.toLowerCase()) {
    case "excellent":
      return "Excellent";
    case "good":
      return "Good";
    case "fair":
      return "Fair";
    case "poor":
      return "Poor";
    case "critical":
      return "Critical";
    default:
      return "Unknown";
  }
}

export function getHealthStatusBadgeColor(status: string): string {
  switch (status?.toLowerCase()) {
    case "excellent":
      return "text-green-600 bg-green-50 border-green-200";
    case "good":
      return "text-green-500 bg-green-50 border-green-200";
    case "fair":
      return "text-yellow-600 bg-yellow-50 border-yellow-200";
    case "poor":
      return "text-orange-600 bg-orange-50 border-orange-200";
    case "critical":
      return "text-red-600 bg-red-50 border-red-200";
    default:
      return "text-gray-600 bg-gray-50 border-gray-200";
  }
}

// Growth calculation utilities
export function calculateGrowthRate(records: GrowthRecord[]): number {
  if (records.length < 2) return 0;
  
  const sortedRecords = records
    .filter(record => record.height && record.recordedAt)
    .sort((a, b) => new Date(b.recordedAt!).getTime() - new Date(a.recordedAt!).getTime());
  
  if (sortedRecords.length < 2) return 0;
  
  const latest = sortedRecords[0];
  const previous = sortedRecords[1];
  
  const heightDiff = latest.height! - previous.height!;
  const daysDiff = differenceInDays(
    new Date(latest.recordedAt!), 
    new Date(previous.recordedAt!)
  );
  
  if (daysDiff === 0) return 0;
  
  // Return growth rate per month
  return (heightDiff / daysDiff) * 30;
}

export function getTotalGrowth(records: GrowthRecord[]): number {
  if (records.length < 2) return 0;
  
  const sortedRecords = records
    .filter(record => record.height)
    .sort((a, b) => new Date(a.recordedAt!).getTime() - new Date(b.recordedAt!).getTime());
  
  if (sortedRecords.length < 2) return 0;
  
  const first = sortedRecords[0];
  const last = sortedRecords[sortedRecords.length - 1];
  
  return last.height! - first.height!;
}

export function getGrowthTrend(records: GrowthRecord[]): "up" | "down" | "stable" {
  if (records.length < 3) return "stable";
  
  const recentRecords = records
    .filter(record => record.height)
    .sort((a, b) => new Date(b.recordedAt!).getTime() - new Date(a.recordedAt!).getTime())
    .slice(0, 3);
  
  if (recentRecords.length < 3) return "stable";
  
  const [latest, middle, oldest] = recentRecords;
  const recentGrowth = latest.height! - middle.height!;
  const olderGrowth = middle.height! - oldest.height!;
  
  if (recentGrowth > olderGrowth + 1) return "up";
  if (recentGrowth < olderGrowth - 1) return "down";
  return "stable";
}

// Care schedule utilities
export function getNextWateringDate(plant: Plant): Date | null {
  if (!plant.lastWatered || !plant.wateringFrequency) return null;
  
  const lastWatered = new Date(plant.lastWatered);
  const frequency = plant.wateringFrequency;
  
  switch (frequency) {
    case "daily":
      return new Date(lastWatered.getTime() + 24 * 60 * 60 * 1000);
    case "every-2-days":
      return new Date(lastWatered.getTime() + 2 * 24 * 60 * 60 * 1000);
    case "weekly":
      return new Date(lastWatered.getTime() + 7 * 24 * 60 * 60 * 1000);
    case "bi-weekly":
      return new Date(lastWatered.getTime() + 14 * 24 * 60 * 60 * 1000);
    case "monthly":
      return new Date(lastWatered.getTime() + 30 * 24 * 60 * 60 * 1000);
    default:
      return null;
  }
}

export function getNextFertilizingDate(plant: Plant): Date | null {
  if (!plant.lastFertilized || !plant.fertilizingFrequency) return null;
  
  const lastFertilized = new Date(plant.lastFertilized);
  const frequency = plant.fertilizingFrequency;
  
  switch (frequency) {
    case "weekly":
      return new Date(lastFertilized.getTime() + 7 * 24 * 60 * 60 * 1000);
    case "bi-weekly":
      return new Date(lastFertilized.getTime() + 14 * 24 * 60 * 60 * 1000);
    case "monthly":
      return new Date(lastFertilized.getTime() + 30 * 24 * 60 * 60 * 1000);
    case "seasonal":
      return new Date(lastFertilized.getTime() + 90 * 24 * 60 * 60 * 1000);
    default:
      return null;
  }
}

export function isTaskOverdue(dueDate: Date): boolean {
  return new Date() > dueDate;
}

export function getDaysUntilTask(dueDate: Date): number {
  return differenceInDays(dueDate, new Date());
}

// Plant age utilities
export function getPlantAgeInDays(plant: Plant): number {
  if (!plant.createdAt) return 0;
  return differenceInDays(new Date(), new Date(plant.createdAt));
}

export function formatPlantAge(ageInDays: number): string {
  if (ageInDays < 30) {
    return `${ageInDays} days`;
  } else if (ageInDays < 365) {
    const months = Math.floor(ageInDays / 30);
    return `${months} month${months > 1 ? 's' : ''}`;
  } else {
    const years = Math.floor(ageInDays / 365);
    const remainingMonths = Math.floor((ageInDays % 365) / 30);
    return `${years} year${years > 1 ? 's' : ''}${remainingMonths > 0 ? ` ${remainingMonths} month${remainingMonths > 1 ? 's' : ''}` : ''}`;
  }
}

// Health analysis utilities
export function getLatestHealthScore(analyses: HealthAnalysis[]): number {
  if (analyses.length === 0) return 0;
  
  const sorted = analyses.sort((a, b) => 
    new Date(b.analyzedAt!).getTime() - new Date(a.analyzedAt!).getTime()
  );
  
  return sorted[0].analysis?.healthScore || 0;
}

export function getHealthTrend(analyses: HealthAnalysis[]): "improving" | "declining" | "stable" {
  if (analyses.length < 2) return "stable";
  
  const sorted = analyses
    .filter(analysis => analysis.analysis?.healthScore)
    .sort((a, b) => new Date(b.analyzedAt!).getTime() - new Date(a.analyzedAt!).getTime())
    .slice(0, 2);
  
  if (sorted.length < 2) return "stable";
  
  const [latest, previous] = sorted;
  const latestScore = latest.analysis!.healthScore;
  const previousScore = previous.analysis!.healthScore;
  
  const diff = latestScore - previousScore;
  
  if (diff > 5) return "improving";
  if (diff < -5) return "declining";
  return "stable";
}

// Image utilities
export function isValidImageFile(file: File): boolean {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const maxSize = 10 * 1024 * 1024; // 10MB
  
  return validTypes.includes(file.type) && file.size <= maxSize;
}

export function compressImage(file: File, maxWidth: number = 1024, quality: number = 0.8): Promise<File> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      const ratio = Math.min(maxWidth / img.width, maxWidth / img.height);
      canvas.width = img.width * ratio;
      canvas.height = img.height * ratio;
      
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob((blob) => {
        const compressedFile = new File([blob!], file.name, {
          type: file.type,
          lastModified: Date.now(),
        });
        resolve(compressedFile);
      }, file.type, quality);
    };
    
    img.src = URL.createObjectURL(file);
  });
}

// Data validation utilities
export function validatePlantData(data: any): string[] {
  const errors: string[] = [];
  
  if (!data.name || data.name.trim().length === 0) {
    errors.push("Plant name is required");
  }
  
  if (data.currentHeight && (isNaN(data.currentHeight) || data.currentHeight <= 0)) {
    errors.push("Height must be a positive number");
  }
  
  if (data.healthScore && (isNaN(data.healthScore) || data.healthScore < 0 || data.healthScore > 100)) {
    errors.push("Health score must be between 0 and 100");
  }
  
  return errors;
}

// Formatting utilities
export function formatDate(date: string | Date): string {
  return format(new Date(date), "MMM d, yyyy");
}

export function formatDateTime(date: string | Date): string {
  return format(new Date(date), "MMM d, yyyy 'at' h:mm a");
}

export function formatHeight(height: number | null | undefined): string {
  if (!height) return "Not recorded";
  return `${height}cm`;
}

export function formatHealthScore(score: number | null | undefined): string {
  if (!score) return "Not analyzed";
  return `${score}%`;
}

// Care recommendations utilities
export function generateCareReminders(plant: Plant): Array<{
  type: "watering" | "fertilizing" | "repotting" | "health_check";
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  dueDate?: Date;
}> {
  const reminders = [];
  
  // Watering reminder
  const nextWatering = getNextWateringDate(plant);
  if (nextWatering) {
    const daysUntil = getDaysUntilTask(nextWatering);
    reminders.push({
      type: "watering" as const,
      title: "Water Plant",
      description: daysUntil <= 0 ? "Watering overdue" : `Water in ${daysUntil} days`,
      priority: daysUntil <= 0 ? "high" as const : daysUntil <= 1 ? "medium" as const : "low" as const,
      dueDate: nextWatering,
    });
  }
  
  // Fertilizing reminder
  const nextFertilizing = getNextFertilizingDate(plant);
  if (nextFertilizing) {
    const daysUntil = getDaysUntilTask(nextFertilizing);
    reminders.push({
      type: "fertilizing" as const,
      title: "Fertilize Plant",
      description: daysUntil <= 0 ? "Fertilizing overdue" : `Fertilize in ${daysUntil} days`,
      priority: daysUntil <= 0 ? "high" as const : daysUntil <= 3 ? "medium" as const : "low" as const,
      dueDate: nextFertilizing,
    });
  }
  
  // Health check reminder (weekly)
  if (plant.createdAt) {
    const daysSinceAdded = getPlantAgeInDays(plant);
    if (daysSinceAdded % 7 === 0) {
      reminders.push({
        type: "health_check" as const,
        title: "Health Check",
        description: "Take a photo to analyze plant health",
        priority: "medium" as const,
      });
    }
  }
  
  return reminders.sort((a, b) => {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    return priorityOrder[b.priority] - priorityOrder[a.priority];
  });
}

// Plant statistics utilities
export function calculatePlantStats(plants: Plant[]): {
  totalPlants: number;
  healthyPlants: number;
  plantsNeedingCare: number;
  averageHeight: number;
  averageHealthScore: number;
  averageAge: number;
} {
  const totalPlants = plants.length;
  
  const healthyPlants = plants.filter(plant => 
    plant.healthStatus === "excellent" || plant.healthStatus === "good"
  ).length;
  
  const plantsNeedingCare = plants.filter(plant => 
    plant.healthStatus === "fair" || plant.healthStatus === "poor" || plant.healthStatus === "critical"
  ).length;
  
  const averageHeight = totalPlants > 0 
    ? Math.round(plants.reduce((sum, plant) => sum + (plant.currentHeight || 0), 0) / totalPlants)
    : 0;
  
  const averageHealthScore = totalPlants > 0
    ? Math.round(plants.reduce((sum, plant) => sum + (plant.healthScore || 0), 0) / totalPlants)
    : 0;
  
  const averageAge = totalPlants > 0
    ? Math.round(plants.reduce((sum, plant) => sum + getPlantAgeInDays(plant), 0) / totalPlants)
    : 0;
  
  return {
    totalPlants,
    healthyPlants,
    plantsNeedingCare,
    averageHeight,
    averageHealthScore,
    averageAge,
  };
}

// Search and filter utilities
export function filterPlantsByHealth(plants: Plant[], healthStatus: string[]): Plant[] {
  return plants.filter(plant => 
    healthStatus.includes(plant.healthStatus || "unknown")
  );
}

export function filterPlantsByAge(plants: Plant[], ageCategory: string): Plant[] {
  return plants.filter(plant => {
    const ageInDays = getPlantAgeInDays(plant);
    
    switch (ageCategory) {
      case "seedling":
        return ageInDays <= 90;
      case "young":
        return ageInDays > 90 && ageInDays <= 365;
      case "mature":
        return ageInDays > 365 && ageInDays <= 1095;
      case "established":
        return ageInDays > 1095;
      default:
        return true;
    }
  });
}

export function searchPlants(plants: Plant[], query: string): Plant[] {
  const lowercaseQuery = query.toLowerCase();
  
  return plants.filter(plant =>
    plant.name.toLowerCase().includes(lowercaseQuery) ||
    plant.scientificName?.toLowerCase().includes(lowercaseQuery) ||
    plant.location?.toLowerCase().includes(lowercaseQuery) ||
    plant.notes?.toLowerCase().includes(lowercaseQuery)
  );
}
