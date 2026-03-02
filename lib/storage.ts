/**
 * IndexedDB storage utilities for Postman collections
 */

import { ProcessedCollection } from "@/types/postman";

const DB_NAME = "postman-docs-db";
const DB_VERSION = 1;
const COLLECTIONS_STORE = "collections";
const RESPONSES_STORE = "responses";

let db: IDBDatabase | null = null;

export async function initDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;

      // Create collections store
      if (!database.objectStoreNames.contains(COLLECTIONS_STORE)) {
        database.createObjectStore(COLLECTIONS_STORE, { keyPath: "id" });
      }

      // Create responses cache store
      if (!database.objectStoreNames.contains(RESPONSES_STORE)) {
        const responseStore = database.createObjectStore(RESPONSES_STORE, {
          keyPath: "id",
        });
        responseStore.createIndex("collectionId", "collectionId", {
          unique: false,
        });
        responseStore.createIndex("timestamp", "timestamp", { unique: false });
      }
    };
  });
}

async function getDb(): Promise<IDBDatabase> {
  if (db) return db;
  return initDb();
}

export async function saveCollection(
  collection: ProcessedCollection,
): Promise<void> {
  const database = await getDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([COLLECTIONS_STORE], "readwrite");
    const store = transaction.objectStore(COLLECTIONS_STORE);
    const request = store.put(collection);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

export async function getCollection(
  id: string,
): Promise<ProcessedCollection | null> {
  const database = await getDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([COLLECTIONS_STORE], "readonly");
    const store = transaction.objectStore(COLLECTIONS_STORE);
    const request = store.get(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result || null);
  });
}

export async function getAllCollections(): Promise<ProcessedCollection[]> {
  const database = await getDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([COLLECTIONS_STORE], "readonly");
    const store = transaction.objectStore(COLLECTIONS_STORE);
    const request = store.getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result || []);
  });
}

export async function deleteCollection(id: string): Promise<void> {
  const database = await getDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([COLLECTIONS_STORE], "readwrite");
    const store = transaction.objectStore(COLLECTIONS_STORE);
    const request = store.delete(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

export async function cacheResponse(
  collectionId: string,
  endpointId: string,
  response: any,
): Promise<void> {
  const database = await getDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([RESPONSES_STORE], "readwrite");
    const store = transaction.objectStore(RESPONSES_STORE);
    const cacheEntry = {
      id: `${collectionId}-${endpointId}-${Date.now()}`,
      collectionId,
      endpointId,
      response,
      timestamp: Date.now(),
    };
    const request = store.put(cacheEntry);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

export async function getCachedResponses(
  collectionId: string,
  endpointId?: string,
): Promise<any[]> {
  const database = await getDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([RESPONSES_STORE], "readonly");
    const store = transaction.objectStore(RESPONSES_STORE);
    const index = store.index("collectionId");
    const range = IDBKeyRange.only(collectionId);
    const request = index.getAll(range);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      let results = request.result || [];
      if (endpointId) {
        results = results.filter((r) => r.endpointId === endpointId);
      }
      // Return most recent first, limit to 50
      resolve(results.sort((a, b) => b.timestamp - a.timestamp).slice(0, 50));
    };
  });
}

export async function clearResponseCache(collectionId: string): Promise<void> {
  const database = await getDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([RESPONSES_STORE], "readwrite");
    const store = transaction.objectStore(RESPONSES_STORE);
    const index = store.index("collectionId");
    const range = IDBKeyRange.only(collectionId);
    const request = index.openCursor(range);

    request.onerror = () => reject(request.error);
    request.onsuccess = (event) => {
      const cursor = (event.target as IDBRequest).result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      } else {
        resolve();
      }
    };
  });
}
