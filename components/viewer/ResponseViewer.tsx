"use client";

import { useState } from "react";
import { ApiResponse } from "@/types/postman";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import CodeBlock from "../CodeBlock";

interface ResponseViewerProps {
  response: ApiResponse;
}

export default function ResponseViewer({ response }: ResponseViewerProps) {
  const [formattedBody, setFormattedBody] = useState(() => {
    try {
      const parsed = JSON.parse(response.body);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return response.body;
    }
  });

  const getStatusColor = (status: number): string => {
    if (status >= 200 && status < 300)
      return "bg-green-500/20 text-green-600 dark:text-green-400";
    if (status >= 300 && status < 400)
      return "bg-blue-500/20 text-blue-600 dark:text-blue-400";
    if (status >= 400 && status < 500)
      return "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400";
    if (status >= 500) return "bg-red-500/20 text-red-600 dark:text-red-400";
    return "bg-gray-500/20 text-gray-600 dark:text-gray-400";
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Status Bar */}
      <Card className="p-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <span
              className={`font-bold text-sm px-3 py-1 rounded ${getStatusColor(response.status)}`}
            >
              {response.status} {response.statusText}
            </span>
          </div>
          <div className="flex gap-6 text-sm">
            <div>
              <span className="text-muted-foreground">Time:</span>
              <span className="ml-2 font-mono text-foreground">
                {response.time.toFixed(2)}ms
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Size:</span>
              <span className="ml-2 font-mono text-foreground">
                {formatBytes(response.size)}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Response Tabs */}
      <Tabs defaultValue="body">
        <TabsList>
          <TabsTrigger value="body">Body</TabsTrigger>
          <TabsTrigger value="headers">
            Headers ({Object.keys(response.headers).length})
          </TabsTrigger>
        </TabsList>

        {/* Body Tab */}
        <TabsContent value="body">
          <CodeBlock
            language={response.body.trim().startsWith("{") ? "json" : "text"}
            code={formattedBody}
          />
        </TabsContent>

        {/* Headers Tab */}
        <TabsContent value="headers">
          <div className="space-y-2">
            {Object.entries(response.headers).map(([key, value]) => (
              <div
                key={key}
                className="text-sm bg-secondary px-3 py-2 rounded border border-border"
              >
                <div className="font-mono font-semibold text-accent">{key}</div>
                <div className="text-muted-foreground mt-1 break-all">
                  {String(value)}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}
