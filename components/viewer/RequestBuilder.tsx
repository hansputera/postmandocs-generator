"use client";

import { useState, useMemo } from "react";
import { ProcessedEndpoint } from "@/types/postman";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import CodeBlock from "../CodeBlock";

interface RequestBuilderProps {
  endpoint: ProcessedEndpoint;
  finalUrl: string;
  finalHeaders: Record<string, string>;
  baseUrl: string;
  variables: Record<string, string>;
  requestMode: "direct" | "proxy";
  onModeChange: (mode: "direct" | "proxy") => void;
  onVariablesChange: (variables: Record<string, string>) => void;
  onHeadersChange: (headers: Record<string, string>) => void;
  onBodyChange: (body: string) => void;
  onExecute: () => void;
  isLoading: boolean;
  error: string | null;
}

export default function RequestBuilder({
  endpoint,
  finalUrl,
  finalHeaders,
  baseUrl,
  variables,
  requestMode,
  onModeChange,
  onVariablesChange,
  onHeadersChange,
  onBodyChange,
  onExecute,
  isLoading,
  error,
}: RequestBuilderProps) {
  const [expandedSections, setExpandedSections] = useState({
    url: true,
    headers: true,
    body: !!endpoint.body,
    variables: false,
  });

  const [editableHeaders, setEditableHeaders] =
    useState<Record<string, string>>(finalHeaders);
  const [editableBody, setEditableBody] = useState<string>(
    endpoint.body?.content || "",
  );

  const curlCommand = useMemo(
    () => generateCurlCommand(endpoint, finalUrl, finalHeaders),
    [endpoint, finalUrl, finalHeaders],
  );

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Request Mode */}
      <Card className="p-4">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-foreground">
            Request Mode:
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={requestMode === "direct" ? "default" : "outline"}
              onClick={() => onModeChange("direct")}
            >
              Direct (Browser)
            </Button>
            <Button
              size="sm"
              variant={requestMode === "proxy" ? "default" : "outline"}
              onClick={() => onModeChange("proxy")}
            >
              Proxy
            </Button>
          </div>
          <span className="text-xs text-muted-foreground">
            {requestMode === "direct"
              ? "Request executed directly from browser. May have CORS restrictions."
              : "Request routed through backend proxy."}
          </span>
        </div>
      </Card>

      {/* URL Section */}
      <div>
        <button
          onClick={() => toggleSection("url")}
          className="flex items-center gap-2 font-semibold text-foreground mb-3 hover:text-accent"
        >
          <span>{expandedSections.url ? "▼" : "▶"}</span>
          URL
        </button>

        {expandedSections.url && (
          <div className="space-y-3">
            {baseUrl && (
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase">
                  Base URL
                </label>
                <div className="text-sm bg-secondary px-3 py-2 rounded border border-border font-mono overflow-auto">
                  {baseUrl}
                </div>
              </div>
            )}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Full URL
              </label>
              <div className="text-sm bg-secondary px-3 py-2 rounded border border-border font-mono overflow-auto">
                {finalUrl}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Headers Section */}
      {(Object.keys(finalHeaders).length > 0 || true) && (
        <div>
          <button
            onClick={() => toggleSection("headers")}
            className="flex items-center gap-2 font-semibold text-foreground mb-3 hover:text-accent"
          >
            <span>{expandedSections.headers ? "▼" : "▶"}</span>
            Headers ({Object.keys(editableHeaders).length})
          </button>

          {expandedSections.headers && (
            <div className="space-y-3">
              {Object.entries(editableHeaders).map(([key, value]) => (
                <div key={key} className="space-y-1">
                  <div className="flex gap-2 items-center">
                    <input
                      type="text"
                      value={key}
                      disabled
                      className="flex-1 text-xs font-mono bg-secondary px-2 py-1 rounded border border-border text-accent"
                    />
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => {
                        const newHeaders = {
                          ...editableHeaders,
                          [key]: e.target.value,
                        };
                        setEditableHeaders(newHeaders);
                        onHeadersChange(newHeaders);
                      }}
                      placeholder="Header value"
                      className="flex-1 text-xs bg-input px-2 py-1 rounded border border-border text-foreground"
                    />
                    <button
                      onClick={() => {
                        const newHeaders = { ...editableHeaders };
                        delete newHeaders[key];
                        setEditableHeaders(newHeaders);
                        onHeadersChange(newHeaders);
                      }}
                      className="px-2 py-1 text-xs bg-destructive text-destructive-foreground rounded hover:opacity-80"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
              <button
                onClick={() => {
                  const headerName = `Custom-Header-${Date.now()}`;
                  const newHeaders = { ...editableHeaders, [headerName]: "" };
                  setEditableHeaders(newHeaders);
                  onHeadersChange(newHeaders);
                }}
                className="text-xs bg-accent text-accent-foreground px-3 py-1 rounded hover:opacity-80"
              >
                + Add Header
              </button>
            </div>
          )}
        </div>
      )}

      {/* Body Section */}
      {(endpoint.body || endpoint.method !== "GET") && (
        <div>
          <button
            onClick={() => toggleSection("body")}
            className="flex items-center gap-2 font-semibold text-foreground mb-3 hover:text-accent"
          >
            <span>{expandedSections.body ? "▼" : "▶"}</span>
            Request Body
          </button>

          {expandedSections.body && (
            <div className="space-y-2">
              <textarea
                value={editableBody}
                onChange={(e) => {
                  setEditableBody(e.target.value);
                  onBodyChange(e.target.value);
                }}
                placeholder="Enter request body (JSON, form data, etc.)"
                className="w-full h-48 font-mono text-sm bg-input px-3 py-2 rounded border border-border text-foreground"
              />
              <div className="text-xs text-muted-foreground">
                {editableBody
                  ? `${new Blob([editableBody]).size} bytes`
                  : "Empty"}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Variables Section */}
      {Object.keys(variables).length > 0 && (
        <div>
          <button
            onClick={() => toggleSection("variables")}
            className="flex items-center gap-2 font-semibold text-foreground mb-3 hover:text-accent"
          >
            <span>{expandedSections.variables ? "▼" : "▶"}</span>
            Variables ({Object.keys(variables).length})
          </button>

          {expandedSections.variables && (
            <div className="space-y-3">
              {Object.entries(variables).map(([key, value]) => (
                <div key={key}>
                  <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">
                    {key}
                  </label>
                  <input
                    type="text"
                    value={value}
                    onChange={(e) =>
                      onVariablesChange({
                        ...variables,
                        [key]: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded border border-border bg-input text-foreground text-sm"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* cURL Command */}
      <div>
        <h3 className="font-semibold text-foreground mb-3">cURL Command</h3>
        <CodeBlock language="bash" code={curlCommand} />
      </div>

      {/* Execute Button */}
      <div className="flex gap-3 items-start">
        <Button
          size="lg"
          onClick={onExecute}
          disabled={isLoading}
          className="flex-1"
        >
          {isLoading ? "Executing..." : "Execute Request"}
        </Button>
        {error && <div className="text-destructive text-sm mt-1">{error}</div>}
      </div>
    </div>
  );
}

function generateCurlCommand(
  endpoint: ProcessedEndpoint,
  url: string,
  headers: Record<string, string>,
): string {
  let command = `curl -X ${endpoint.method} "${url}"`;

  for (const [key, value] of Object.entries(headers)) {
    command += ` \\\n  -H "${key}: ${value}"`;
  }

  if (endpoint.body?.content) {
    const bodyStr = endpoint.body.content
      .replace(/"/g, '\\"')
      .split("\n")
      .join("\\n");
    command += ` \\\n  -d "${bodyStr}"`;
  }

  return command;
}
