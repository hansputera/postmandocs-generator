"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface VariableManagerProps {
  baseUrl: string;
  variables: Record<string, string>;
  onBaseUrlChange: (baseUrl: string) => void;
  onVariablesChange: (variables: Record<string, string>) => void;
  onClose: () => void;
}

export default function VariableManager({
  baseUrl,
  variables,
  onBaseUrlChange,
  onVariablesChange,
  onClose,
}: VariableManagerProps) {
  const [localBaseUrl, setLocalBaseUrl] = useState(baseUrl);
  const [localVariables, setLocalVariables] = useState(variables);
  const [newVarName, setNewVarName] = useState("");
  const [newVarValue, setNewVarValue] = useState("");

  const handleAddVariable = () => {
    if (newVarName.trim()) {
      setLocalVariables({
        ...localVariables,
        [newVarName]: newVarValue,
      });
      setNewVarName("");
      setNewVarValue("");
    }
  };

  const handleRemoveVariable = (key: string) => {
    const { [key]: _, ...rest } = localVariables;
    setLocalVariables(rest);
  };

  const handleUpdateVariable = (key: string, value: string) => {
    setLocalVariables({
      ...localVariables,
      [key]: value,
    });
  };

  const handleSave = () => {
    onBaseUrlChange(localBaseUrl);
    onVariablesChange(localVariables);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="sticky top-0 bg-card border-b border-border p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-foreground">
            Environment Variables
          </h2>
          <button
            onClick={onClose}
            className="text-2xl text-muted-foreground hover:text-foreground"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Base URL */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">
              Base URL
            </label>
            <input
              type="text"
              value={localBaseUrl}
              onChange={(e) => setLocalBaseUrl(e.target.value)}
              placeholder="https://api.example.com"
              className="w-full px-3 py-2 rounded border border-border bg-input text-foreground text-sm"
            />
            <p className="text-xs text-muted-foreground mt-1">
              The base URL for all API requests. Leave empty if URLs are
              absolute.
            </p>
          </div>

          {/* Variables */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-4">
              Variables
            </h3>

            {/* Existing Variables */}
            <div className="space-y-3 mb-6">
              {Object.entries(localVariables).map(([key, value]) => (
                <div key={key} className="flex gap-3 items-start">
                  <input
                    type="text"
                    value={key}
                    disabled
                    className="flex-1 px-3 py-2 rounded border border-border bg-muted text-foreground text-sm font-mono"
                  />
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => handleUpdateVariable(key, e.target.value)}
                    placeholder="Variable value"
                    className="flex-1 px-3 py-2 rounded border border-border bg-input text-foreground text-sm"
                  />
                  <button
                    onClick={() => handleRemoveVariable(key)}
                    className="px-3 py-2 text-destructive hover:bg-destructive/10 rounded transition-colors"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            {/* Add New Variable */}
            <div className="bg-secondary border border-border rounded p-4">
              <h4 className="text-sm font-semibold text-foreground mb-3">
                Add New Variable
              </h4>
              <div className="flex gap-3 items-end">
                <div className="flex-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">
                    Name
                  </label>
                  <input
                    type="text"
                    value={newVarName}
                    onChange={(e) => setNewVarName(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleAddVariable()}
                    placeholder="Variable name"
                    className="w-full px-3 py-2 rounded border border-border bg-input text-foreground text-sm font-mono"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">
                    Value
                  </label>
                  <input
                    type="text"
                    value={newVarValue}
                    onChange={(e) => setNewVarValue(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleAddVariable()}
                    placeholder="Variable value"
                    className="w-full px-3 py-2 rounded border border-border bg-input text-foreground text-sm"
                  />
                </div>
                <Button onClick={handleAddVariable} size="sm">
                  Add
                </Button>
              </div>
            </div>
          </div>

          {/* Help Text */}
          <div className="bg-accent/10 border border-accent/30 rounded p-4">
            <h4 className="text-sm font-semibold text-accent mb-2">
              Using Variables
            </h4>
            <p className="text-xs text-muted-foreground">
              Reference variables in URLs, headers, and request bodies using the
              syntax: <code className="bg-secondary px-1 rounded">{"{{"}</code>
              <code className="bg-secondary px-1 rounded font-mono">
                variable_name
              </code>
              <code className="bg-secondary px-1 rounded">{"}}"}</code>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-card border-t border-border p-4 flex gap-3 justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </div>
      </Card>
    </div>
  );
}
