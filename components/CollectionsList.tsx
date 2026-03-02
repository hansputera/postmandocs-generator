"use client";

import { ProcessedCollection } from "@/types/postman";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface CollectionsListProps {
  collections: ProcessedCollection[];
  onSelect: (collectionId: string) => void;
}

export default function CollectionsList({
  collections,
  onSelect,
}: CollectionsListProps) {
  return (
    <div className="space-y-3">
      {collections.map((collection) => (
        <Card
          key={collection.id}
          className="p-4 hover:bg-accent/5 transition-colors cursor-pointer"
          onClick={() => onSelect(collection.id)}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground truncate">
                {collection.name}
              </h3>
              {collection.description && (
                <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                  {collection.description}
                </p>
              )}
              <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                <span>{collection.endpoints.length} endpoints</span>
                {collection.baseUrl && (
                  <span className="font-mono truncate">
                    {collection.baseUrl}
                  </span>
                )}
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(collection.id);
              }}
            >
              View
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
