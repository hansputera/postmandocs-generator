/**
 * API route for proxying requests to bypass CORS restrictions
 */

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { method, url, headers, body: requestBody } = body;

    // Validate input
    if (!url || !method) {
      return Response.json({ error: "Missing url or method" }, { status: 400 });
    }

    // Make the actual request
    const fetchOptions: RequestInit = {
      method,
      headers: {
        "User-Agent": "PostmanDocGenerator/1.0",
        ...headers,
      },
    };

    if (requestBody && method !== "GET") {
      fetchOptions.body = requestBody;
    }

    const response = await fetch(url, fetchOptions);

    // Read response body
    const responseBody = await response.text();

    // Return response with headers
    return Response.json({
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries()),
      body: responseBody,
    });
  } catch (error) {
    console.error("Proxy error:", error);
    return Response.json(
      {
        error: error instanceof Error ? error.message : "Proxy request failed",
        status: 0,
        statusText: "Error",
        headers: {},
        body: "",
      },
      { status: 500 },
    );
  }
}
