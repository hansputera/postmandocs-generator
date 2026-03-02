"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useCollections } from "@/hooks/useCollections";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import FileUploadArea from "@/components/FileUploadArea";
import CollectionsList from "@/components/CollectionsList";

export default function HomePage() {
  const router = useRouter();
  const { collections, uploadCollection, isLoading } = useCollections();
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (file: File) => {
    try {
      setIsUploading(true);
      const collection = await uploadCollection(file);
      router.push(`/viewer/${collection.id}`);
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleOpenCollection = (collectionId: string) => {
    router.push(`/viewer/${collectionId}`);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-background to-secondary">
      <div className="container mx-auto px-4 py-12 md:py-20">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-4">
            API Documentation Generator
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Transform your Postman collections into beautiful, interactive API
            documentation. Upload your collection and start exploring your API
            endpoints instantly.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Upload Section */}
          <div>
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-foreground mb-4">
                Get Started
              </h2>
            </div>
            <FileUploadArea
              onFileSelect={handleFileSelect}
              isLoading={isUploading}
            />
            <div className="mt-6 p-4 bg-card rounded-lg border border-border">
              <h3 className="font-medium text-foreground mb-2">
                How it works:
              </h3>
              <ol className="space-y-2 text-sm text-muted-foreground">
                <li className="flex gap-2">
                  <span className="font-semibold text-accent">1.</span>
                  <span>Export your Postman collection as JSON</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-semibold text-accent">2.</span>
                  <span>Upload the file here</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-semibold text-accent">3.</span>
                  <span>Explore and test your API endpoints</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-semibold text-accent">4.</span>
                  <span>Share interactive documentation</span>
                </li>
              </ol>
            </div>
          </div>

          {/* Collections List Section */}
          <div>
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-foreground mb-4">
                Your Collections
              </h2>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-muted-foreground">
                  Loading collections...
                </div>
              </div>
            ) : collections.length > 0 ? (
              <CollectionsList
                collections={collections}
                onSelect={handleOpenCollection}
              />
            ) : (
              <Card className="p-8 text-center">
                <div className="text-muted-foreground mb-4">
                  <p className="text-sm">No collections yet</p>
                  <p className="text-xs mt-2">
                    Upload your first Postman collection to get started
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-16 pt-12 border-t border-border">
          <h2 className="text-2xl font-bold text-foreground text-center mb-8">
            Features
          </h2>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Card className="p-6">
              <div className="text-2xl font-bold text-accent mb-2">📋</div>
              <h3 className="font-semibold text-foreground mb-2">
                Interactive Docs
              </h3>
              <p className="text-sm text-muted-foreground">
                Explore all endpoints with clear descriptions, methods, and
                parameters
              </p>
            </Card>

            <Card className="p-6">
              <div className="text-2xl font-bold text-accent mb-2">⚡</div>
              <h3 className="font-semibold text-foreground mb-2">
                Test Requests
              </h3>
              <p className="text-sm text-muted-foreground">
                Execute API requests directly from the browser with real
                responses
              </p>
            </Card>

            <Card className="p-6">
              <div className="text-2xl font-bold text-accent mb-2">⚙️</div>
              <h3 className="font-semibold text-foreground mb-2">
                Manage Variables
              </h3>
              <p className="text-sm text-muted-foreground">
                Set base URLs and environment variables with real-time updates
              </p>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
