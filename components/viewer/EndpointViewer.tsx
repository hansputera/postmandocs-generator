"use client";

import { useState, useMemo } from "react";
import {
  ProcessedCollection,
  ProcessedEndpoint,
  ApiResponse,
} from "@/types/postman";
import {
  buildRequestUrl,
  buildRequestHeaders,
  interpolateVariables,
} from "@/lib/parser";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import RequestBuilder from "./RequestBuilder";
import ResponseViewer from "./ResponseViewer";
import CodeBlock from "../CodeBlock";

interface EndpointViewerProps {
  endpoint: ProcessedEndpoint;
  collection: ProcessedCollection;
  baseUrl: string;
  variables: Record<string, string>;
}

export default function EndpointViewer({
  endpoint,
  collection,
  baseUrl,
  variables,
}: EndpointViewerProps) {
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requestMode, setRequestMode] = useState<"direct" | "proxy">("direct");
  const [customVariables, setCustomVariables] = useState<
    Record<string, string>
  >({});
  const [customHeaders, setCustomHeaders] = useState<Record<string, string>>(
    endpoint.headers,
  );
  const [customBody, setCustomBody] = useState<string>(
    endpoint.body?.content || "",
  );

  const mergedVariables = useMemo(
    () => ({ ...variables, ...customVariables }),
    [variables, customVariables],
  );

  const finalBaseUrl = useMemo(
    () => baseUrl || collection.baseUrl || "",
    [baseUrl, collection.baseUrl],
  );

  const finalUrl = useMemo(
    () =>
      buildRequestUrl(
        finalBaseUrl,
        endpoint.path,
        endpoint.queryParams,
        mergedVariables,
      ),
    [finalBaseUrl, endpoint.path, endpoint.queryParams, mergedVariables],
  );

  const finalHeaders = useMemo(
    () => buildRequestHeaders(customHeaders, mergedVariables),
    [customHeaders, mergedVariables],
  );

  const handleExecuteRequest = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setResponse(null);

      const startTime = performance.now();

      if (requestMode === "proxy") {
        // Use proxy route
        const proxyResponse = await fetch("/api/proxy", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            method: endpoint.method,
            url: finalUrl,
            headers: finalHeaders,
            body: customBody,
          }),
        });

        const data = await proxyResponse.json();
        const endTime = performance.now();

        setResponse({
          status: data.status,
          statusText: data.statusText,
          headers: data.headers || {},
          body: data.body || "",
          time: endTime - startTime,
          size: new Blob([data.body || ""]).size,
        });
      } else {
        // Direct request from browser
        const requestInit: RequestInit = {
          method: endpoint.method,
          headers: {
            "Content-Type": "application/json",
            ...finalHeaders,
          },
        };

        if (customBody && endpoint.method !== "GET") {
          requestInit.body = customBody;
        }

        const proxyResponse = await fetch(finalUrl, requestInit);
        const endTime = performance.now();

        const contentType = proxyResponse.headers.get("content-type");
        let body = "";

        if (contentType?.includes("application/json")) {
          body = JSON.stringify(await proxyResponse.json(), null, 2);
        } else {
          body = await proxyResponse.text();
        }

        setResponse({
          status: proxyResponse.status,
          statusText: proxyResponse.statusText,
          headers: Object.fromEntries(proxyResponse.headers.entries()),
          body,
          time: endTime - startTime,
          size: new Blob([body]).size,
        });
      }
    } catch (err) {
      console.error("Request error:", err);
      setError(
        err instanceof Error ? err.message : "Failed to execute request",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-card border-b border-border px-6 py-4">
        <div className="flex items-center gap-3 mb-4">
          <span
            className={`font-bold text-sm px-2 py-1 rounded ${getMethodColor(endpoint.method)}`}
          >
            {endpoint.method}
          </span>
          <code className="text-sm bg-secondary px-3 py-1 rounded flex-1 overflow-auto">
            {endpoint.path}
          </code>
        </div>
        {endpoint.description && (
          <p className="text-sm text-muted-foreground">
            {endpoint.description}
          </p>
        )}
      </div>

      {/* Content Tabs */}
      <div className="flex-1 overflow-auto">
        <Tabs defaultValue="details" className="h-full">
          <TabsList className="w-full justify-start rounded-none border-b bg-card px-6">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="request">Request</TabsTrigger>
            <TabsTrigger value="response">Response</TabsTrigger>
            {endpoint.preRequestScript && (
              <TabsTrigger value="pre-request">Pre-Request</TabsTrigger>
            )}
            {endpoint.testScript && (
              <TabsTrigger value="test">Test</TabsTrigger>
            )}
          </TabsList>

          <div className="p-6 h-[calc(100%-3rem)]">
            {/* Details Tab */}
            <TabsContent value="details" className="h-full overflow-auto">
              <div className="space-y-6 max-w-3xl">
                {endpoint.description && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">
                      Description
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {endpoint.description}
                    </p>
                  </div>
                )}

                {Object.keys(endpoint.headers).length > 0 && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-3">
                      Headers
                    </h3>
                    <div className="space-y-2">
                      {Object.entries(endpoint.headers).map(([key, value]) => (
                        <div
                          key={key}
                          className="text-sm bg-secondary px-3 py-2 rounded border border-border"
                        >
                          <div className="font-mono font-semibold text-accent">
                            {key}
                          </div>
                          <div className="text-muted-foreground mt-1">
                            {value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {Object.keys(endpoint.queryParams).length > 0 && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-3">
                      Query Parameters
                    </h3>
                    <div className="space-y-2">
                      {Object.entries(endpoint.queryParams).map(
                        ([key, value]) => (
                          <div
                            key={key}
                            className="text-sm bg-secondary px-3 py-2 rounded border border-border"
                          >
                            <div className="font-mono font-semibold text-accent">
                              {key}
                            </div>
                            <div className="text-muted-foreground mt-1">
                              {value || "(empty)"}
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                )}

                {endpoint.body && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-3">
                      Request Body
                    </h3>
                    <CodeBlock language="json" code={endpoint.body.content} />
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Request Tab */}
            <TabsContent value="request" className="h-full overflow-auto">
              <RequestBuilder
                endpoint={endpoint}
                finalUrl={finalUrl}
                finalHeaders={finalHeaders}
                baseUrl={finalBaseUrl}
                variables={mergedVariables}
                requestMode={requestMode}
                onModeChange={setRequestMode}
                onVariablesChange={setCustomVariables}
                onHeadersChange={setCustomHeaders}
                onBodyChange={setCustomBody}
                onExecute={handleExecuteRequest}
                isLoading={isLoading}
                error={error}
              />
            </TabsContent>

            {/* Response Tab */}
            <TabsContent value="response" className="h-full overflow-auto">
              {response ? (
                <ResponseViewer response={response} />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center text-muted-foreground">
                    <p className="text-lg mb-2">No response yet</p>
                    <p className="text-sm">
                      Execute a request to see the response
                    </p>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Pre-Request Script Tab */}
            {endpoint.preRequestScript && (
              <TabsContent value="pre-request" className="h-full overflow-auto">
                <CodeBlock
                  language="javascript"
                  code={endpoint.preRequestScript}
                />
              </TabsContent>
            )}

            {/* Test Script Tab */}
            {endpoint.testScript && (
              <TabsContent value="test" className="h-full overflow-auto">
                <CodeBlock language="javascript" code={endpoint.testScript} />
              </TabsContent>
            )}
          </div>
        </Tabs>
      </div>
    </div>
  );
}

function getMethodColor(method: string): string {
  const colors: Record<string, string> = {
    GET: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
    POST: "bg-green-500/20 text-green-600 dark:text-green-400",
    PUT: "bg-orange-500/20 text-orange-600 dark:text-orange-400",
    PATCH: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
    DELETE: "bg-red-500/20 text-red-600 dark:text-red-400",
  };
  return colors[method] || "bg-gray-500/20 text-gray-600 dark:text-gray-400";
}
