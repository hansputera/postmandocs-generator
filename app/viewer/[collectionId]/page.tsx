'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ProcessedCollection } from '@/types/postman';
import { getCollection } from '@/lib/storage';
import ViewerLayout from '@/components/viewer/ViewerLayout';

export default function ViewerPage() {
  const params = useParams();
  const collectionId = params.collectionId as string;
  const [collection, setCollection] = useState<ProcessedCollection | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadCollection = async () => {
      try {
        setIsLoading(true);
        const loaded = await getCollection(collectionId);
        if (!loaded) {
          setError('Collection not found');
        } else {
          setCollection(loaded);
        }
      } catch (err) {
        console.error('[v0] Error loading collection:', err);
        setError('Failed to load collection');
      } finally {
        setIsLoading(false);
      }
    };

    loadCollection();
  }, [collectionId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading collection...</div>
      </div>
    );
  }

  if (error || !collection) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-destructive">{error || 'Collection not found'}</div>
      </div>
    );
  }

  return <ViewerLayout collection={collection} />;
}
