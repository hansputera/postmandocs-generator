/**
 * Transforms Postman scripts (using pm.* APIs) to browser-safe JavaScript
 */

import { ExecutionContext } from "@/types/postman";

export interface TransformedScript {
  code: string;
  warnings: string[];
}

// Postman pm object API mappings to browser equivalents
const PM_MAPPINGS: Record<string, string> = {
  "pm.globals.get": "globals.get",
  "pm.globals.set": "globals.set",
  "pm.globals.unset": "globals.unset",
  "pm.globals.clear": "globals.clear",
  "pm.environment.get": "environment.get",
  "pm.environment.set": "environment.set",
  "pm.environment.unset": "environment.unset",
  "pm.environment.clear": "environment.clear",
  "pm.variables.get": "variables.get",
  "pm.variables.set": "variables.set",
  "pm.request.url": "requestData.url",
  "pm.request.headers": "requestData.headers",
  "pm.request.method": "requestData.method",
  "pm.request.body": "requestData.body",
  "pm.response.code": "responseData.status",
  "pm.response.status": "responseData.statusText",
  "pm.response.headers": "responseData.headers",
  "pm.response.text": "responseData.body",
  "pm.response.json": "responseData.json",
  "pm.expect": "expect",
};

export function transformPostmanScript(script: string): TransformedScript {
  const warnings: string[] = [];
  let transformed = script;

  // Replace pm.* API calls
  for (const [pmApi, browserApi] of Object.entries(PM_MAPPINGS)) {
    const regex = new RegExp(`\\b${pmApi.replace(/\./g, "\\.")}\\b`, "g");
    transformed = transformed.replace(regex, browserApi);
  }

  // Detect and warn about unsupported APIs
  const unsupportedPatterns = [
    {
      pattern: /pm\.sendRequest/g,
      warning:
        "pm.sendRequest() is not supported in browser. Use fetch() instead.",
    },
    {
      pattern: /pm\.iterationData/g,
      warning: "pm.iterationData is not available in browser environment.",
    },
    {
      pattern: /postman\./g,
      warning: "postman.* APIs are deprecated. Use pm.* instead.",
    },
    {
      pattern: /console\.log/g,
      warning: "console.log() is allowed but output may not be visible.",
    },
  ];

  for (const { pattern, warning } of unsupportedPatterns) {
    if (pattern.test(transformed)) {
      warnings.push(warning);
    }
  }

  // Add sandbox utilities
  const utilities = generateSandboxUtilities();

  // Wrap script in async function for execution
  const wrappedScript = `
async function executeScript() {
  ${utilities}

  try {
    ${transformed}
  } catch (error) {
    console.error('Script error:', error.message);
    throw error;
  }
}
`;

  return {
    code: wrappedScript,
    warnings,
  };
}

function generateSandboxUtilities(): string {
  return `
    // Sandbox utilities for script execution
    const globals = {
      values: {},
      get(key) {
        return this.values[key];
      },
      set(key, value) {
        this.values[key] = value;
      },
      unset(key) {
        delete this.values[key];
      },
      clear() {
        this.values = {};
      },
    };

    const environment = {
      values: {},
      get(key) {
        return this.values[key];
      },
      set(key, value) {
        this.values[key] = value;
      },
      unset(key) {
        delete this.values[key];
      },
      clear() {
        this.values = {};
      },
    };

    const variables = {
      values: executionContext?.variables || {},
      get(key) {
        return this.values[key];
      },
      set(key, value) {
        this.values[key] = value;
      },
    };

    const requestData = executionContext?.requestData || {};
    const responseData = executionContext?.responseData || {};

    // Basic assertion helper
    const expect = (value) => ({
      to: {
        equal: (expected) => {
          if (value !== expected) {
            throw new Error(\`Expected \${expected}, got \${value}\`);
          }
        },
        include: (substr) => {
          if (!String(value).includes(String(substr))) {
            throw new Error(\`Expected to include \${substr}\`);
          }
        },
        be: {
          ok: () => {
            if (!value) throw new Error('Expected to be ok');
          },
          empty: () => {
            if (value && value.length > 0) throw new Error('Expected to be empty');
          },
        },
      },
      equal: (expected) => {
        if (value !== expected) {
          throw new Error(\`Expected \${expected}, got \${value}\`);
        }
      },
    });
  `;
}

export async function executeScript(
  script: string,
  context: ExecutionContext,
): Promise<{ globals: any; environment: any; variables: any }> {
  const transformed = transformPostmanScript(script);

  // Create execution context
  const executionContext = {
    variables: context.variables || {},
    globals: context.globals || {},
    environment: context.environment || {},
    requestData: {
      url: context.variables?.["request_url"] || "",
      method: context.variables?.["request_method"] || "GET",
      headers: context.headers || {},
      body: context.variables?.["request_body"] || "",
    },
    responseData: context.variables?.["response_data"] || {},
  };

  try {
    // Create a function that will execute the script
    const asyncFn = new Function("executionContext", transformed.code);
    await asyncFn(executionContext);

    // Return updated context
    return {
      globals: executionContext.globals,
      environment: executionContext.environment,
      variables: executionContext.variables,
    };
  } catch (error) {
    console.error("[v0] Script execution error:", error);
    throw error;
  }
}

export function getScriptWarnings(script: string): string[] {
  const transformed = transformPostmanScript(script);
  return transformed.warnings;
}

/**
 * Create a simple test runner for post-request scripts
 */
export function createTestRunner() {
  return {
    tests: [] as any[],
    addTest: function (name: string, fn: () => boolean) {
      this.tests.push({ name, fn });
    },
    run: function () {
      const results = this.tests.map((test) => ({
        name: test.name,
        passed: false,
        error: null as string | null,
      }));

      for (let i = 0; i < this.tests.length; i++) {
        try {
          this.tests[i].fn();
          results[i].passed = true;
        } catch (error) {
          results[i].error = String(error);
        }
      }

      return results;
    },
  };
}
