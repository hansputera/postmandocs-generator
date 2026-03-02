"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface FileUploadAreaProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
}

export default function FileUploadArea({
  onFileSelect,
  isLoading = false,
}: FileUploadAreaProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = (file: File): boolean => {
    if (!file.name.endsWith(".json")) {
      setError("Please upload a JSON file");
      return false;
    }

    if (file.size > 10 * 1024 * 1024) {
      // 10MB limit
      setError("File is too large (max 10MB)");
      return false;
    }

    setError(null);
    return true;
  };

  const handleFile = (file: File) => {
    if (validateFile(file)) {
      onFileSelect(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div>
      <Card
        className={`border-2 border-dashed transition-all cursor-pointer ${
          isDragActive
            ? "border-accent bg-accent/5"
            : "border-border hover:border-accent/50"
        } ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !isLoading && fileInputRef.current?.click()}
      >
        <div className="p-8 text-center">
          <div className="text-4xl mb-3">📁</div>
          <h3 className="font-semibold text-foreground mb-2">
            {isLoading ? "Uploading..." : "Upload Postman Collection"}
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            Drag and drop your JSON file here, or click to browse
          </p>
          <Button
            disabled={isLoading}
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
          >
            {isLoading ? "Processing..." : "Select File"}
          </Button>
        </div>
      </Card>

      {error && (
        <div className="mt-3 p-3 bg-destructive/10 border border-destructive/30 rounded text-destructive text-sm">
          {error}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleInputChange}
        className="hidden"
        disabled={isLoading}
      />
    </div>
  );
}
