/**
 * Generates a minimal Cloudflare Worker script that proxies to an API
 * and exposes MCP-style endpoints.
 * This generates JavaScript that can be deployed directly without compilation.
 */
export function generateWorkerCode(input) {
    const title = input.serverName?.trim() || "Generated MCP Server";
    const apiBaseUrl = input.parsedSpec.baseUrl ?? "https://api.example.com";
    const tools = input.selectedTools ?? input.parsedSpec.tools ?? [];
    const securitySchemes = input.parsedSpec.securitySchemes ?? [];
    const toolsJson = JSON.stringify(tools.map((t) => ({
        id: t.id,
        name: t.name,
        description: t.description,
        method: t.method,
        path: t.path,
    })));
    return `/*
 * Generated Cloudflare Worker - MCP Proxy
 * Server: ${title}
 * Upstream API: ${apiBaseUrl}
 *
 * This worker provides MCP-compatible endpoints that proxy to your upstream API.
 * Supports modern /mcp endpoint and legacy SSE endpoints (/sse, /messages).
 */

const DEFAULT_API_BASE_URL = "${apiBaseUrl}";
const TOOLS = ${toolsJson};

// Session storage for SSE connections
const sseCache = new Map();

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    try {
      // Modern MCP endpoint
      if (url.pathname === "/mcp") {
        return await handleMcp(request, env);
      }

      // Legacy SSE endpoint
      if (url.pathname === "/sse") {
        return await handleSse(request, env);
      }

      // Legacy message endpoint
      if (url.pathname === "/messages") {
        return await handleMessages(request, env);
      }

      // Health check
      if (url.pathname === "/health") {
        return new Response(JSON.stringify({ status: "ok", timestamp: new Date().toISOString() }), {
          headers: { "Content-Type": "application/json" }
        });
      }

      return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { "Content-Type": "application/json" } });
    } catch (error) {
      console.error("Worker error:", error);
      return new Response(
        JSON.stringify({ error: error.message || "Internal server error" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }
};

async function handleMcp(request, env) {
  // Streamable HTTP MCP endpoint
  const body = await request.text();
  const contentType = request.headers.get("content-type") || "application/json";

  // For now, return a simple MCP response
  // In production, this would handle the full MCP protocol
  return new Response(JSON.stringify({
    jsonrpc: "2.0",
    result: { tools: TOOLS }
  }), {
    headers: { "Content-Type": "application/json" }
  });
}

async function handleSse(request, env) {
  // SSE endpoint - return event stream with session ID
  const sessionId = generateSessionId();

  const sseStream = new ReadableStream({
    start(controller) {
      // Send initial connection message
      controller.enqueue(new TextEncoder().encode(":stream started\\ndata: " + JSON.stringify({sessionId}) + "\\n\\n"));

      // Keep connection alive
      const interval = setInterval(() => {
        controller.enqueue(new TextEncoder().encode(\`:heartbeat\ndata: \\"connected\\"\n\n\`));
      }, 30000);

      // Cleanup on close
      request.signal.addEventListener("abort", () => {
        clearInterval(interval);
        controller.close();
      });
    }
  });

  return new Response(sseStream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
      "Access-Control-Allow-Origin": "*"
    }
  });
}

async function handleMessages(request, env) {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "POST required" }), { status: 405 });
  }

  const sessionId = new URL(request.url).searchParams.get("sessionId");
  if (!sessionId) {
    return new Response(JSON.stringify({ error: "sessionId required" }), { status: 400 });
  }

  try {
    const message = await request.json();

    // Handle MCP messages
    if (message.method === "call_tool") {
      return await proxyToolCall(message, env);
    }

    return new Response(JSON.stringify({ jsonrpc: "2.0", result: {} }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 400 });
  }
}

async function proxyToolCall(message, env) {
  const toolName = message.params?.name;
  const toolInput = message.params?.input || {};

  const tool = TOOLS.find(t => t.name === toolName);
  if (!tool) {
    return new Response(JSON.stringify({ error: \`Tool not found: \${toolName}\` }), { status: 404 });
  }

  try {
    const apiUrl = (env.API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\\/$/, "");
    const url = new URL(tool.path, apiUrl);

    // Add query parameters
    for (const [key, value] of Object.entries(toolInput)) {
      if (tool.method === "get" || tool.method === "head") {
        url.searchParams.set(key, String(value));
      }
    }

    const response = await fetch(url.toString(), {
      method: tool.method.toUpperCase(),
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: (tool.method !== "get" && tool.method !== "head") ? JSON.stringify(toolInput) : undefined
    });

    const responseData = await response.json();

    return new Response(JSON.stringify({
      jsonrpc: "2.0",
      result: {
        content: [{
          type: "text",
          text: JSON.stringify(responseData)
        }]
      }
    }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    return new Response(JSON.stringify({
      jsonrpc: "2.0",
      error: { message: error.message }
    }), { status: 500 });
  }
}

function generateSessionId() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}
`;
}
//# sourceMappingURL=worker-code-generator.js.map