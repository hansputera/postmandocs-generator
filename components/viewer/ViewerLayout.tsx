"use client";

import { useState } from "react";
import { ProcessedCollection, ProcessedEndpoint } from "@/types/postman";
import { Button } from "@/components/ui/button";
import Sidebar from "./Sidebar";
import EndpointViewer from "./EndpointViewer";
import VariableManager from "./VariableManager";

interface ViewerLayoutProps {
  collection: ProcessedCollection;
}

export default function ViewerLayout({ collection }: ViewerLayoutProps) {
  const [selectedEndpoint, setSelectedEndpoint] =
    useState<ProcessedEndpoint | null>(
      collection.endpoints.length > 0 ? collection.endpoints[0] : null,
    );
  const [baseUrl, setBaseUrl] = useState(collection.baseUrl || "");
  const [variables, setVariables] = useState(collection.variables);
  const [showVariableManager, setShowVariableManager] = useState(false);

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="w-64 border-r border-border overflow-y-auto">
        <div className="sticky top-0 z-10 bg-sidebar border-b border-border p-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-lg font-bold text-sidebar-foreground truncate">
              {collection.name}
            </h1>
            {collection.description && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                {collection.description}
              </p>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowVariableManager(true)}
              className="w-full mt-2"
            >
              ⚙️ Variables
            </Button>
            <a href="/">
              <Button size="sm" variant="ghost" className="w-full">
                ← Back
              </Button>
            </a>
          </div>
        </div>

        <Sidebar
          endpoints={collection.endpoints}
          selectedEndpoint={selectedEndpoint}
          onSelectEndpoint={setSelectedEndpoint}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {selectedEndpoint ? (
          <EndpointViewer
            endpoint={selectedEndpoint}
            collection={collection}
            baseUrl={baseUrl}
            variables={variables}
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-muted-foreground">
              <p className="text-lg mb-2">No endpoint selected</p>
              <p className="text-sm">
                Select an endpoint from the sidebar to view details
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Variable Manager Modal */}
      {showVariableManager && (
        <VariableManager
          baseUrl={baseUrl}
          variables={variables}
          onBaseUrlChange={setBaseUrl}
          onVariablesChange={setVariables}
          onClose={() => setShowVariableManager(false)}
        />
      )}
    </div>
  );
}
