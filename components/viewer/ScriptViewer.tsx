"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getScriptWarnings } from "@/lib/script-transformer";
import CodeBlock from "../CodeBlock";

interface ScriptViewerProps {
  type: "pre-request" | "test";
  script: string;
  onExecute?: (script: string) => Promise<void>;
  isLoading?: boolean;
}

export default function ScriptViewer({
  type,
  script,
  onExecute,
  isLoading = false,
}: ScriptViewerProps) {
  const [showWarnings, setShowWarnings] = useState(true);
  const warnings = getScriptWarnings(script);

  const handleExecute = async () => {
    if (onExecute) {
      try {
        await onExecute(script);
      } catch (error) {
        console.error("[v0] Script execution error:", error);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Warnings */}
      {warnings.length > 0 && showWarnings && (
        <Card className="p-4 bg-amber-500/10 border border-amber-500/30">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-semibold text-amber-700 dark:text-amber-400 mb-2">
                Script Warnings
              </h3>
              <ul className="space-y-1">
                {warnings.map((warning, i) => (
                  <li
                    key={i}
                    className="text-sm text-amber-600 dark:text-amber-300"
                  >
                    • {warning}
                  </li>
                ))}
              </ul>
            </div>
            <button
              onClick={() => setShowWarnings(false)}
              className="text-amber-500 hover:text-amber-700"
            >
              ×
            </button>
          </div>
        </Card>
      )}

      {/* Script Code */}
      <CodeBlock language="javascript" code={script} />

      {/* Information */}
      <Card className="p-4 bg-blue-500/10 border border-blue-500/30">
        <h3 className="font-semibold text-blue-700 dark:text-blue-400 mb-2">
          {type === "pre-request" ? "Pre-Request Script" : "Test Script"}
        </h3>
        <p className="text-sm text-blue-600 dark:text-blue-300 mb-3">
          {type === "pre-request"
            ? "This script runs before the request is sent. It can modify the request, set variables, and prepare data."
            : "This script runs after the response is received. It can validate the response and set variables based on the response data."}
        </p>
        {onExecute && (
          <Button size="sm" onClick={handleExecute} disabled={isLoading}>
            {isLoading ? "Executing..." : "Execute Script"}
          </Button>
        )}
      </Card>

      {/* Script Sandbox Info */}
      <Card className="p-4">
        <h3 className="font-semibold text-foreground mb-2">Script Sandbox</h3>
        <p className="text-sm text-muted-foreground mb-3">
          Scripts are transformed to be compatible with the browser and executed
          in a sandboxed environment. The following APIs are available:
        </p>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div>
            <h4 className="font-mono text-xs text-accent mb-2">globals</h4>
            <ul className="text-muted-foreground space-y-1 text-xs">
              <li>• globals.get(key)</li>
              <li>• globals.set(key, value)</li>
              <li>• globals.unset(key)</li>
              <li>• globals.clear()</li>
            </ul>
          </div>
          <div>
            <h4 className="font-mono text-xs text-accent mb-2">environment</h4>
            <ul className="text-muted-foreground space-y-1 text-xs">
              <li>• environment.get(key)</li>
              <li>• environment.set(key, value)</li>
              <li>• environment.unset(key)</li>
              <li>• environment.clear()</li>
            </ul>
          </div>
          <div>
            <h4 className="font-mono text-xs text-accent mb-2">variables</h4>
            <ul className="text-muted-foreground space-y-1 text-xs">
              <li>• variables.get(key)</li>
              <li>• variables.set(key, value)</li>
            </ul>
          </div>
          <div>
            <h4 className="font-mono text-xs text-accent mb-2">
              request/response
            </h4>
            <ul className="text-muted-foreground space-y-1 text-xs">
              <li>• requestData.url</li>
              <li>• requestData.headers</li>
              <li>• responseData.status</li>
              <li>• responseData.body</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
