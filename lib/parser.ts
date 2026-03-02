/**
 * Postman Collection parser and validator
 */

import {
  PostmanCollection,
  PostmanItem,
  ProcessedCollection,
  ProcessedEndpoint,
} from "@/types/postman";

export function validatePostmanCollection(data: any): boolean {
  try {
    if (!data.info || typeof data.info !== "object") return false;
    if (!data.info.name || typeof data.info.name !== "string") return false;
    if (!Array.isArray(data.item)) return false;
    return true;
  } catch {
    return false;
  }
}

export function parsePostmanCollection(
  data: PostmanCollection,
  collectionId?: string,
): ProcessedCollection {
  const id = collectionId || generateId();

  // Extract base URL from first item if available
  const baseUrl = extractBaseUrl(data);

  // Extract global variables
  const variables = extractVariables(data.variable || []);

  // Process all endpoints (including nested ones in folders)
  const endpoints = processItems(data.item, variables, baseUrl);

  return {
    id,
    name: data.info.name,
    description: data.info.description || "",
    baseUrl,
    variables,
    endpoints,
    rawData: data,
  };
}

function findFirstRequest(item: PostmanItem): PostmanItem | null {
  // If this item has a request, return it
  if (item.request) {
    return item;
  }

  // If this is a folder, recursively search for first request
  if (item.item && item.item.length > 0) {
    for (const subItem of item.item) {
      const found = findFirstRequest(subItem);
      if (found) {
        return found;
      }
    }
  }

  return null;
}

function extractBaseUrl(collection: PostmanCollection): string {
  if (collection.variable) {
    const baseUrlVar = collection.variable.find(
      (v) => v.key === "base_url" || v.key === "baseUrl",
    );
    if (baseUrlVar && baseUrlVar.value) {
      return String(baseUrlVar.value);
    }
  }

  // Try to get from first request
  if (collection.item && collection.item.length > 0) {
    const firstRequest = findFirstRequest(collection.item[0]);
    if (firstRequest) {
      const url = firstRequest.request?.url;
      if (url) {
        return extractBaseUrlFromUrl(url);
      }
    }
  }

  return "";
}

function extractBaseUrlFromUrl(url: any): string {
  if (typeof url === "string") {
    try {
      const urlObj = new URL(url);
      return `${urlObj.protocol}//${urlObj.host}`;
    } catch {
      return "";
    }
  }

  if (typeof url === "object") {
    const protocol = url.protocol || "https";
    const host =
      typeof url.host === "string"
        ? url.host
        : Array.isArray(url.host)
          ? url.host.join(".")
          : "";

    if (!host) return "";

    const port = url.port ? `:${url.port}` : "";
    return `${protocol}://${host}${port}`;
  }

  return "";
}

function extractVariables(vars: any[]): Record<string, string> {
  const result: Record<string, string> = {};

  for (const variable of vars) {
    if (variable.key) {
      result[variable.key] = String(variable.value || "");
    }
  }

  return result;
}

function processItems(
  items: PostmanItem[],
  variables: Record<string, string>,
  baseUrl: string,
  parentFolder?: string,
): ProcessedEndpoint[] {
  const endpoints: ProcessedEndpoint[] = [];

  for (const item of items) {
    if (item.item && item.item.length > 0) {
      // This is a folder
      endpoints.push(...processItems(item.item, variables, baseUrl, item.name));
    } else if (item.request) {
      // This is an endpoint
      const endpoint = processEndpoint(item, variables, baseUrl, parentFolder);
      endpoints.push(endpoint);
    }
  }

  return endpoints;
}

function processEndpoint(
  item: PostmanItem,
  variables: Record<string, string>,
  baseUrl: string,
  parentFolder?: string,
): ProcessedEndpoint {
  const request = item.request!;
  const id = generateId();

  // Parse URL
  let url = baseUrl;
  let path = "";

  if (request.url) {
    if (typeof request.url === "string") {
      url = request.url;
      path = extractPathFromUrl(request.url);
    } else {
      path =
        typeof request.url.path === "string"
          ? request.url.path
          : Array.isArray(request.url.path)
            ? "/" + request.url.path.join("/")
            : "";

      if (!baseUrl && request.url.host) {
        const baseUrlFromUrl = extractBaseUrlFromUrl(request.url);
        url = baseUrlFromUrl + path;
      } else {
        url = baseUrl + path;
      }
    }
  }

  // Extract headers
  const headers: Record<string, string> = {};
  if (request.header) {
    for (const header of request.header) {
      if (!header.disabled) {
        headers[header.key] = header.value;
      }
    }
  }

  // Extract query parameters
  const queryParams: Record<string, string> = {};
  if (request.url && typeof request.url === "object" && request.url.query) {
    for (const query of request.url.query) {
      if (!query.disabled) {
        queryParams[query.key] = query.value || "";
      }
    }
  }

  // Extract body
  let body: { mode: string; content: string } | undefined;
  if (request.body) {
    const mode = request.body.mode || "raw";
    let content = "";

    if (mode === "raw" && request.body.raw) {
      content = request.body.raw;
    } else if (mode === "urlencoded" && request.body.urlencoded) {
      content = request.body.urlencoded
        .map((p) => `${p.key}=${encodeURIComponent(p.value || "")}`)
        .join("&");
    } else if (mode === "formdata" && request.body.formdata) {
      content = request.body.formdata
        .map((p) => `${p.key}=${p.value || ""}`)
        .join("&");
    }

    if (content) {
      body = { mode, content };
    }
  }

  // Extract scripts
  let preRequestScript: string | undefined;
  let testScript: string | undefined;

  if (item.event) {
    for (const event of item.event) {
      if (event.listen === "prerequest" && event.script) {
        preRequestScript = formatScript(event.script.exec);
      } else if (event.listen === "test" && event.script) {
        testScript = formatScript(event.script.exec);
      }
    }
  }

  return {
    id,
    name: item.name,
    description: request.description || item.description,
    method: request.method || "GET",
    url,
    path,
    headers,
    queryParams,
    body,
    variables: item.variable,
    preRequestScript,
    testScript,
    auth: request.auth,
    parentFolder,
  };
}

function extractPathFromUrl(urlString: string): string {
  try {
    const url = new URL(urlString);
    return url.pathname;
  } catch {
    // Try to extract path from relative URL
    const match = urlString.match(/^[^?#]*\/(.*?)(?:\?|#|$)/);
    return match ? "/" + match[1] : urlString;
  }
}

function formatScript(exec: any): string {
  if (Array.isArray(exec)) {
    return exec.join("\n");
  }
  if (typeof exec === "string") {
    return exec;
  }
  return "";
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function interpolateVariables(
  text: string,
  variables: Record<string, any>,
): string {
  let result = text;

  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`{{\\s*${key}\\s*}}`, "g");
    result = result.replace(regex, String(value || ""));
  }

  return result;
}

export function buildRequestUrl(
  baseUrl: string,
  path: string,
  queryParams: Record<string, string>,
  variables: Record<string, any>,
): string {
  // Interpolate variables in base URL and path
  const interpolatedBase = interpolateVariables(baseUrl, variables);
  const interpolatedPath = interpolateVariables(path, variables);

  // Build URL
  let url = interpolatedBase + interpolatedPath;

  // Add query parameters
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(queryParams)) {
    const interpolatedValue = interpolateVariables(value, variables);
    params.append(key, interpolatedValue);
  }

  if (params.toString()) {
    url += "?" + params.toString();
  }

  return url;
}

export function buildRequestHeaders(
  headers: Record<string, string>,
  variables: Record<string, any>,
): Record<string, string> {
  const result: Record<string, string> = {};

  for (const [key, value] of Object.entries(headers)) {
    result[key] = interpolateVariables(value, variables);
  }

  return result;
}

export function buildRequestBody(
  body: string,
  variables: Record<string, any>,
): string {
  if (!body) return "";
  return interpolateVariables(body, variables);
}
