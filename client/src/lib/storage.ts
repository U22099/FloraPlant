// Local storage utilities for plant data persistence
export interface LocalPlantData {
  plants: any[];
  growthRecords: any[];
  healthAnalyses: any[];
  lastSync: string;
}

const STORAGE_KEY = "plantcare_data";

export function saveToLocalStorage(data: Partial<LocalPlantData>) {
  try {
    const existing = getFromLocalStorage();
    const updated = {
      ...existing,
      ...data,
      lastSync: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error("Failed to save to localStorage:", error);
  }
}

export function getFromLocalStorage(): LocalPlantData {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Failed to load from localStorage:", error);
  }
  
  return {
    plants: [],
    growthRecords: [],
    healthAnalyses: [],
    lastSync: new Date().toISOString(),
  };
}

export function clearLocalStorage() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Failed to clear localStorage:", error);
  }
}

// IndexedDB utilities for storing images and larger data
export class PlantDB {
  private dbName = "PlantCareDB";
  private version = 1;
  private db: IDBDatabase | null = null;

  async init() {
    return new Promise<void>((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create object stores
        if (!db.objectStoreNames.contains("images")) {
          db.createObjectStore("images", { keyPath: "id" });
        }
        
        if (!db.objectStoreNames.contains("backups")) {
          db.createObjectStore("backups", { keyPath: "timestamp" });
        }
      };
    });
  }

  async storeImage(id: string, file: File): Promise<string> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["images"], "readwrite");
      const store = transaction.objectStore("images");
      
      const reader = new FileReader();
      reader.onload = () => {
        const imageData = {
          id,
          data: reader.result,
          type: file.type,
          timestamp: Date.now(),
        };
        
        const request = store.put(imageData);
        request.onsuccess = () => resolve(`indexeddb://${id}`);
        request.onerror = () => reject(request.error);
      };
      
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  async getImage(id: string): Promise<string | null> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["images"], "readonly");
      const store = transaction.objectStore("images");
      const request = store.get(id);
      
      request.onsuccess = () => {
        const result = request.result;
        resolve(result ? result.data : null);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async createBackup(): Promise<void> {
    if (!this.db) await this.init();
    
    const data = getFromLocalStorage();
    const backup = {
      timestamp: Date.now(),
      data,
    };
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["backups"], "readwrite");
      const store = transaction.objectStore("backups");
      const request = store.put(backup);
      
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getBackups(): Promise<any[]> {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["backups"], "readonly");
      const store = transaction.objectStore("backups");
      const request = store.getAll();
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
}

export const plantDB = new PlantDB();
