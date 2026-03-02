/**
 * Type definitions for Postman Collection v2.1 format
 */

export interface PostmanCollection {
  info: {
    name: string;
    description?: string;
    schema: string;
  };
  item: PostmanItem[];
  variable?: PostmanVariable[];
  auth?: PostmanAuth;
}

export interface PostmanItem {
  name: string;
  description?: string;
  item?: PostmanItem[]; // For folders
  request?: PostmanRequest;
  event?: PostmanEvent[];
  variable?: PostmanVariable[];
}

export interface PostmanRequest {
  url: PostmanUrl | string;
  method: string;
  header?: PostmanHeader[];
  body?: PostmanBody;
  auth?: PostmanAuth;
  description?: string;
}

export interface PostmanUrl {
  raw?: string;
  protocol?: string;
  host?: string[] | string;
  port?: string | number;
  path?: string[] | string;
  query?: PostmanQueryParam[];
  variable?: PostmanVariable[];
  hash?: string;
}

export interface PostmanHeader {
  key: string;
  value: string;
  disabled?: boolean;
  description?: string;
}

export interface PostmanBody {
  mode?: "raw" | "urlencoded" | "formdata" | "file" | "graphql";
  raw?: string;
  urlencoded?: PostmanBodyParam[];
  formdata?: PostmanBodyParam[];
  graphql?: any;
  file?: any;
  options?: any;
}

export interface PostmanBodyParam {
  key: string;
  value?: string;
  disabled?: boolean;
  type?: "text" | "file";
  description?: string;
}

export interface PostmanQueryParam {
  key: string;
  value?: string;
  disabled?: boolean;
  description?: string;
}

export interface PostmanVariable {
  id?: string;
  key: string;
  value?: string | number | boolean | any;
  type?: string;
  description?: string;
  disabled?: boolean;
}

export interface PostmanAuth {
  type?: string;
  [key: string]: any;
}

export interface PostmanEvent {
  listen: "prerequest" | "test";
  script: PostmanScript;
}

export interface PostmanScript {
  id?: string;
  exec?: string[] | string;
  type?: string;
  packages?: any;
}

// Internal representation
export interface ProcessedCollection {
  id: string;
  name: string;
  description?: string;
  baseUrl?: string;
  variables: Record<string, string>;
  endpoints: ProcessedEndpoint[];
  rawData: PostmanCollection;
}

export interface ProcessedEndpoint {
  id: string;
  name: string;
  description?: string;
  method: string;
  url: string;
  path: string;
  headers: Record<string, string>;
  queryParams: Record<string, string>;
  body?: {
    mode: string;
    content: string;
  };
  variables?: PostmanVariable[];
  preRequestScript?: string;
  testScript?: string;
  auth?: PostmanAuth;
  parentFolder?: string;
}

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  time: number;
  size: number;
}

export interface ExecutionContext {
  variables: Record<string, any>;
  headers: Record<string, string>;
  globals?: Record<string, any>;
  environment?: Record<string, any>;
}
