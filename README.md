# API Documentation Generator

A powerful web application that transforms Postman collection JSON files into beautiful, interactive API documentation. Explore, test, and share your APIs instantly without leaving the browser.

## Features

### Core Capabilities

- **📁 Postman Collection Upload**: Upload your Postman v2.1 collection JSON files with simple drag-and-drop interface
- **📋 Interactive Documentation**: View all API endpoints organized by folders with clear descriptions, methods, and parameters
- **🧪 Request Testing**: Execute API requests directly from the browser with real-time responses
- **⚙️ Environment Variables**: Manage base URLs and custom variables with real-time interpolation
- **💾 Client-Side Storage**: Collections stored in IndexedDB for persistent access without backend
- **🔄 Dual Request Modes**: Execute requests directly from the browser or route through a backend proxy to bypass CORS

### Advanced Features

- **Script Transformation**: Converts Postman pre-request and test scripts to browser-safe JavaScript
- **Request Builder**: Build and customize requests with headers, query parameters, and request bodies
- **Response Formatting**: Beautiful JSON response formatting with syntax highlighting
- **cURL Command Generation**: Generate cURL commands for any API request
- **Request History**: Cache and review previous API responses
- **Variable Interpolation**: Support for {{variable}} syntax in URLs, headers, and bodies

## Technology Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Storage**: IndexedDB for client-side persistence
- **Code Display**: Syntax-highlighted code blocks
- **API Proxying**: Next.js API routes for CORS-free requests

## Project Structure

```
├── app/
│   ├── layout.tsx              # Root layout with dark mode
│   ├── page.tsx                # Landing page with upload
│   ├── globals.css             # Theme configuration
│   ├── viewer/                 # Collection viewer routes
│   │   └── [collectionId]/
│   │       └── page.tsx        # Viewer page
│   └── api/
│       └── proxy/
│           └── route.ts        # CORS proxy endpoint
├── components/
│   ├── FileUploadArea.tsx      # Upload UI
│   ├── CollectionsList.tsx     # Collections list
│   ├── CodeBlock.tsx           # Code display component
│   └── viewer/
│       ├── ViewerLayout.tsx    # Main viewer layout
│       ├── Sidebar.tsx         # Endpoint navigation
│       ├── EndpointViewer.tsx  # Endpoint details
│       ├── RequestBuilder.tsx  # Request building UI
│       ├── ResponseViewer.tsx  # Response display
│       ├── VariableManager.tsx # Environment setup
│       └── ScriptViewer.tsx    # Script display & execution
├── hooks/
│   └── useCollections.ts       # Collection management hook
├── lib/
│   ├── parser.ts               # Postman collection parsing
│   ├── storage.ts              # IndexedDB utilities
│   └── script-transformer.ts   # Script sandboxing
└── types/
    └── postman.ts              # TypeScript definitions
```

## Getting Started

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Run the development server:
   ```bash
   pnpm dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Uploading a Collection

1. Navigate to the home page
2. Click the upload area or drag-and-drop your Postman collection JSON file
3. The collection is automatically parsed and stored in your browser

### Exploring Endpoints

1. Collections appear in the sidebar, organized by folders
2. Click any endpoint to view its details
3. See request structure, headers, parameters, and documentation

### Testing Endpoints

1. Go to the **Request** tab in the endpoint viewer
2. Configure request mode (direct or proxy)
3. Set variables and headers as needed
4. Click **Execute Request** to send the request
5. View the response in the **Response** tab

### Managing Variables

1. Click the **⚙️ Variables** button in the sidebar
2. Set the base URL for your API
3. Add custom environment variables
4. Use {{variable_name}} syntax in URLs, headers, and bodies

### Request Execution Modes

- **Direct (Browser)**: Makes requests directly from your browser. Works with CORS-enabled APIs.
- **Proxy**: Routes requests through the backend to bypass CORS restrictions.

## Postman Collection Format

This tool supports Postman Collection Format v2.1. To export your collection:

1. In Postman, right-click on a collection
2. Select "Export"
3. Choose "Collection v2.1"
4. Save the JSON file
5. Upload it to this application

## Script Execution

Pre-request and test scripts are transformed to browser-safe JavaScript. The following APIs are available:

### Globals API
```javascript
pm.globals.get('key')       // Get a global variable
pm.globals.set('key', val)  // Set a global variable
pm.globals.unset('key')     // Delete a global variable
pm.globals.clear()          // Clear all globals
```

### Environment API
```javascript
pm.environment.get('key')       // Get environment variable
pm.environment.set('key', val)  // Set environment variable
pm.environment.unset('key')     // Delete environment variable
pm.environment.clear()          // Clear all environment vars
```

### Variables API
```javascript
pm.variables.get('key')    // Get a variable
pm.variables.set('key', val) // Set a variable
```

### Request/Response Access
```javascript
pm.request.url              // Current request URL
pm.request.headers          // Request headers
pm.request.method           // HTTP method
pm.response.code            // Response status code
pm.response.status          // Response status text
pm.response.headers         // Response headers
pm.response.text()          // Response body
```

## Browser Storage

Collections are stored locally in your browser using IndexedDB. This provides:

- Offline access to your collections
- No data sent to external servers
- Persistent storage across sessions
- Easy management of multiple collections

To clear collections, use your browser's storage settings.

## API Proxy

The `/api/proxy` endpoint allows bypassing CORS restrictions when testing APIs. It:

- Accepts POST requests with API details
- Forwards requests to the target API
- Returns response status, headers, and body
- Useful for testing APIs with CORS restrictions

## Limitations

- Script execution is sandboxed and doesn't support all Postman pm.* APIs
- Some advanced Postman features may not be fully supported
- Collections are stored client-side only; no backend persistence
- Request/response history limited to 50 most recent responses per endpoint

## Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Requires IndexedDB support

## Security

- Collections are stored locally in your browser
- No data is sent to external servers (except target APIs)
- Scripts are executed in a sandboxed environment with limited access
- Request proxy doesn't store or log request data

## Development

### Key Libraries

- `next`: React framework with API routes
- `tailwindcss`: Utility-first CSS
- `shadcn/ui`: High-quality React components
- `zod`: TypeScript-first schema validation (for future use)

### Architecture Decisions

- **IndexedDB**: Client-side storage for scalability and offline access
- **Script Transformation**: Converts Postman scripts to browser-safe JavaScript
- **Proxy Route**: Backend endpoint to handle CORS issues
- **Component-Based**: Modular, reusable React components

## Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

## License

MIT
