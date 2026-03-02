'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  ProcessedCollection,
  PostmanCollection,
} from '@/types/postman';
import {
  parsePostmanCollection,
  validatePostmanCollection,
} from '@/lib/parser';
import {
  saveCollection,
  getAllCollections,
  deleteCollection,
  initDb,
} from '@/lib/storage';

export function useCollections() {
  const [collections, setCollections] = useState<ProcessedCollection[]>([]);
  const [currentCollection, setCurrentCollection] =
    useState<ProcessedCollection | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize database and load collections on mount
  useEffect(() => {
    const loadCollections = async () => {
      try {
        setIsLoading(true);
        await initDb();
        const loaded = await getAllCollections();
        setCollections(loaded);
        if (loaded.length > 0) {
          setCurrentCollection(loaded[0]);
        }
        setError(null);
      } catch (err) {
        console.error('[v0] Error loading collections:', err);
        setError('Failed to load collections');
      } finally {
        setIsLoading(false);
      }
    };

    loadCollections();
  }, []);

  const uploadCollection = useCallback(
    async (file: File): Promise<ProcessedCollection> => {
      try {
        setError(null);
        const fileContent = await file.text();
        const data = JSON.parse(fileContent);

        if (!validatePostmanCollection(data)) {
          throw new Error('Invalid Postman collection format');
        }

        const processed = parsePostmanCollection(
          data as PostmanCollection
        );
        await saveCollection(processed);

        setCollections((prev) => [...prev, processed]);
        setCurrentCollection(processed);

        return processed;
      } catch (err) {
        const errorMsg =
          err instanceof Error
            ? err.message
            : 'Failed to upload collection';
        setError(errorMsg);
        throw err;
      }
    },
    []
  );

  const removeCollection = useCallback(async (id: string) => {
    try {
      await deleteCollection(id);
      setCollections((prev) => prev.filter((c) => c.id !== id));

      if (currentCollection?.id === id) {
        const remaining = collections.filter((c) => c.id !== id);
        setCurrentCollection(remaining.length > 0 ? remaining[0] : null);
      }
    } catch (err) {
      console.error('[v0] Error deleting collection:', err);
      setError('Failed to delete collection');
    }
  }, [currentCollection, collections]);

  const selectCollection = useCallback((id: string) => {
    const selected = collections.find((c) => c.id === id);
    if (selected) {
      setCurrentCollection(selected);
    }
  }, [collections]);

  return {
    collections,
    currentCollection,
    isLoading,
    error,
    uploadCollection,
    removeCollection,
    selectCollection,
  };
}
