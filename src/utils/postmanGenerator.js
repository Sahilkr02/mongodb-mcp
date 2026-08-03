import { MCP_SPEC_VERSION } from "../models/mcpSpecConstants.js";

export function generatePostmanCollection({
  baseUrl = "http://localhost:3000"
} = {}) {
  const collection = {
    info: {
      name: "MongoDB Memory MCP Server API",
      description:
        "Auto-generated Postman Collection for MongoDB Memory Model Context Protocol (MCP) Server (2026-07-28 Spec Compliant)",
      schema:
        "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
    },
    variable: [
      { key: "baseUrl", value: baseUrl, type: "string" },
      { key: "adminApiKey", value: "mcp_secret_key_prod", type: "string" },
      { key: "apiKey", value: "mcp_secret_key_prod", type: "string" },
      { key: "projectId", value: "crm-app", type: "string" },
      { key: "developerId", value: "dev_acme_001", type: "string" }
    ],
    item: [
      {
        name: "System & Protocol",
        item: [
          {
            name: "Health Check (Public)",
            request: {
              method: "GET",
              header: [],
              url: {
                raw: "{{baseUrl}}/health",
                host: ["{{baseUrl}}"],
                path: ["health"]
              }
            }
          },
          {
            name: "Server Discover (Mandatory RPC)",
            request: {
              method: "POST",
              header: [
                { key: "Content-Type", value: "application/json" },
                { key: "X-API-Key", value: "{{apiKey}}" },
                { key: "Mcp-Method", value: "server/discover" },
                { key: "Mcp-Name", value: "mongodb-memory-mcp" }
              ],
              body: {
                mode: "raw",
                raw: JSON.stringify(
                  {
                    jsonrpc: "2.0",
                    id: 1,
                    method: "server/discover",
                    params: {
                      _meta: {
                        "io.modelcontextprotocol/protocolVersion":
                          MCP_SPEC_VERSION,
                        "io.modelcontextprotocol/clientCapabilities": {
                          tools: {},
                          resources: {},
                          prompts: {}
                        }
                      }
                    }
                  },
                  null,
                  2
                )
              },
              url: {
                raw: "{{baseUrl}}/messages",
                host: ["{{baseUrl}}"],
                path: ["messages"]
              }
            }
          },
          {
            name: "SSE Connection",
            request: {
              method: "GET",
              header: [{ key: "X-API-Key", value: "{{apiKey}}" }],
              url: {
                raw: "{{baseUrl}}/sse",
                host: ["{{baseUrl}}"],
                path: ["sse"]
              }
            }
          }
        ]
      },
      {
        name: "Project & Developer Management (7)",
        item: [
          {
            name: "Create Project",
            request: {
              method: "POST",
              header: [
                { key: "Content-Type", value: "application/json" },
                { key: "X-Admin-API-Key", value: "{{adminApiKey}}" }
              ],
              body: {
                mode: "raw",
                raw: JSON.stringify(
                  {
                    projectId: "{{projectId}}",
                    name: "Customer Relationship Management System",
                    description:
                      "Production CRM project storing auth, architecture, and bug memories.",
                    tags: ["production", "crm"]
                  },
                  null,
                  2
                )
              },
              url: {
                raw: "{{baseUrl}}/api/projects/create",
                host: ["{{baseUrl}}"],
                path: ["api", "projects", "create"]
              }
            }
          },
          {
            name: "List Projects",
            request: {
              method: "GET",
              header: [{ key: "X-Admin-API-Key", value: "{{adminApiKey}}" }],
              url: {
                raw: "{{baseUrl}}/api/projects",
                host: ["{{baseUrl}}"],
                path: ["api", "projects"]
              }
            }
          },
          {
            name: "Get Project Details",
            request: {
              method: "GET",
              header: [{ key: "X-Admin-API-Key", value: "{{adminApiKey}}" }],
              url: {
                raw: "{{baseUrl}}/api/projects/{{projectId}}",
                host: ["{{baseUrl}}"],
                path: ["api", "projects", "{{projectId}}"]
              }
            }
          },
          {
            name: "Register Developer",
            request: {
              method: "POST",
              header: [
                { key: "Content-Type", value: "application/json" },
                { key: "X-Admin-API-Key", value: "{{adminApiKey}}" }
              ],
              body: {
                mode: "raw",
                raw: JSON.stringify(
                  {
                    name: "Jane Developer",
                    email: "jane@acme.com",
                    company: "Acme Corp",
                    projects: ["{{projectId}}"]
                  },
                  null,
                  2
                )
              },
              url: {
                raw: "{{baseUrl}}/api/developers/register",
                host: ["{{baseUrl}}"],
                path: ["api", "developers", "register"]
              }
            }
          },
          {
            name: "Generate Project-Bound API Key",
            request: {
              method: "POST",
              header: [
                { key: "Content-Type", value: "application/json" },
                { key: "X-Admin-API-Key", value: "{{adminApiKey}}" }
              ],
              body: {
                mode: "raw",
                raw: JSON.stringify(
                  {
                    developerId: "{{developerId}}",
                    projectId: "{{projectId}}",
                    name: "Production Key for CRM App"
                  },
                  null,
                  2
                )
              },
              url: {
                raw: "{{baseUrl}}/api/keys/generate",
                host: ["{{baseUrl}}"],
                path: ["api", "keys", "generate"]
              }
            }
          },
          {
            name: "Generate Project JWT Token",
            request: {
              method: "POST",
              header: [
                { key: "Content-Type", value: "application/json" },
                { key: "X-Admin-API-Key", value: "{{adminApiKey}}" }
              ],
              body: {
                mode: "raw",
                raw: JSON.stringify(
                  {
                    developerId: "{{developerId}}",
                    projectId: "{{projectId}}",
                    role: "developer",
                    expiresIn: "30d"
                  },
                  null,
                  2
                )
              },
              url: {
                raw: "{{baseUrl}}/api/tokens/generate",
                host: ["{{baseUrl}}"],
                path: ["api", "tokens", "generate"]
              }
            }
          },
          {
            name: "Revoke API Key",
            request: {
              method: "POST",
              header: [
                { key: "Content-Type", value: "application/json" },
                { key: "X-Admin-API-Key", value: "{{adminApiKey}}" }
              ],
              body: {
                mode: "raw",
                raw: JSON.stringify({ keyId: "key_9921a2b3c4d5" }, null, 2)
              },
              url: {
                raw: "{{baseUrl}}/api/keys/revoke",
                host: ["{{baseUrl}}"],
                path: ["api", "keys", "revoke"]
              }
            }
          }
        ]
      },
      {
        name: "Tools (15)",
        item: [
          createToolPostmanItem("create_memory", {
            projectId: "{{projectId}}",
            type: "decision",
            title: "Use RS256 JWT Authentication",
            content:
              "Decided to adopt stateless RS256 JWT tokens for cross-service authentication.",
            tags: ["auth", "jwt", "security"]
          }),
          createToolPostmanItem("get_memory", {
            id: "65d2f1a3b8c9e0001a2b3c4d"
          }),
          createToolPostmanItem("update_memory", {
            id: "65d2f1a3b8c9e0001a2b3c4d",
            title: "Updated Title",
            tags: ["auth", "security", "v2"]
          }),
          createToolPostmanItem("delete_memory", {
            id: "65d2f1a3b8c9e0001a2b3c4d",
            permanent: false
          }),
          createToolPostmanItem("list_memories", {
            projectId: "{{projectId}}",
            limit: 20,
            skip: 0
          }),
          createToolPostmanItem("search_memory", {
            query: "JWT Authentication",
            projectId: "{{projectId}}",
            limit: 10
          }),
          createToolPostmanItem("search_by_tag", {
            tags: ["auth", "security"],
            projectId: "{{projectId}}",
            limit: 10
          }),
          createToolPostmanItem("search_by_type", {
            type: "decision",
            projectId: "{{projectId}}",
            limit: 10
          }),
          createToolPostmanItem("recent_memories", {
            projectId: "{{projectId}}",
            limit: 10
          }),
          createToolPostmanItem("vector_search_memory", {
            query: "Stateless security token authentication",
            projectId: "{{projectId}}",
            limit: 5
          }),
          createToolPostmanItem("get_project_context", {
            projectId: "{{projectId}}"
          }),
          createToolPostmanItem("summarize_project", {
            projectId: "{{projectId}}",
            types: ["decision", "architecture"]
          }),
          createToolPostmanItem("add_note", {
            projectId: "{{projectId}}",
            title: "Dev note",
            content: "Remember to verify database index creation."
          }),
          createToolPostmanItem("add_bug", {
            projectId: "{{projectId}}",
            title: "Connection timeout",
            content: "Mongo connection pool timeout under load."
          }),
          createToolPostmanItem("add_decision", {
            projectId: "{{projectId}}",
            title: "Adopt Vitest",
            content: "Switch from Jest to Vitest for ESM support."
          })
        ]
      },
      {
        name: "Resources (6)",
        item: [
          createResourcePostmanItem(
            "memory://project/{projectId}",
            "project-context"
          ),
          createResourcePostmanItem(
            "memory://decision/{projectId}",
            "project-decisions"
          ),
          createResourcePostmanItem(
            "memory://bugs/{projectId}",
            "project-bugs"
          ),
          createResourcePostmanItem(
            "memory://requirements/{projectId}",
            "project-requirements"
          ),
          createResourcePostmanItem(
            "memory://architecture/{projectId}",
            "project-architecture"
          ),
          createResourcePostmanItem(
            "memory://notes/{projectId}",
            "project-notes"
          )
        ]
      },
      {
        name: "Prompts (6)",
        item: [
          createPromptPostmanItem("architecture-review", {
            projectId: "{{projectId}}"
          }),
          createPromptPostmanItem("code-review", {
            projectId: "{{projectId}}"
          }),
          createPromptPostmanItem("documentation-generator", {
            projectId: "{{projectId}}"
          }),
          createPromptPostmanItem("sprint-summary", {
            projectId: "{{projectId}}"
          }),
          createPromptPostmanItem("bug-analysis", {
            projectId: "{{projectId}}"
          }),
          createPromptPostmanItem("requirement-summary", {
            projectId: "{{projectId}}"
          })
        ]
      }
    ]
  };

  return collection;
}

function createToolPostmanItem(toolName, sampleParams) {
  return {
    name: toolName,
    request: {
      method: "POST",
      header: [
        { key: "Content-Type", value: "application/json" },
        { key: "X-API-Key", value: "{{apiKey}}" },
        { key: "Mcp-Method", value: "tools/call" },
        { key: "Mcp-Name", value: toolName }
      ],
      body: {
        mode: "raw",
        raw: JSON.stringify(
          {
            jsonrpc: "2.0",
            id: 1,
            method: "tools/call",
            params: {
              name: toolName,
              arguments: sampleParams,
              _meta: {
                "io.modelcontextprotocol/protocolVersion": MCP_SPEC_VERSION,
                "io.modelcontextprotocol/clientCapabilities": { tools: {} }
              }
            }
          },
          null,
          2
        )
      },
      url: {
        raw: "{{baseUrl}}/messages",
        host: ["{{baseUrl}}"],
        path: ["messages"]
      }
    }
  };
}

function createResourcePostmanItem(uriTemplate, resourceName) {
  return {
    name: resourceName,
    request: {
      method: "POST",
      header: [
        { key: "Content-Type", value: "application/json" },
        { key: "X-API-Key", value: "{{apiKey}}" },
        { key: "Mcp-Method", value: "resources/read" },
        { key: "Mcp-Name", value: resourceName }
      ],
      body: {
        mode: "raw",
        raw: JSON.stringify(
          {
            jsonrpc: "2.0",
            id: 1,
            method: "resources/read",
            params: {
              uri: uriTemplate.replace("{projectId}", "{{projectId}}"),
              _meta: {
                "io.modelcontextprotocol/protocolVersion": MCP_SPEC_VERSION
              }
            }
          },
          null,
          2
        )
      },
      url: {
        raw: "{{baseUrl}}/messages",
        host: ["{{baseUrl}}"],
        path: ["messages"]
      }
    }
  };
}

function createPromptPostmanItem(promptName, sampleArguments) {
  return {
    name: promptName,
    request: {
      method: "POST",
      header: [
        { key: "Content-Type", value: "application/json" },
        { key: "X-API-Key", value: "{{apiKey}}" },
        { key: "Mcp-Method", value: "prompts/get" },
        { key: "Mcp-Name", value: promptName }
      ],
      body: {
        mode: "raw",
        raw: JSON.stringify(
          {
            jsonrpc: "2.0",
            id: 1,
            method: "prompts/get",
            params: {
              name: promptName,
              arguments: sampleArguments,
              _meta: {
                "io.modelcontextprotocol/protocolVersion": MCP_SPEC_VERSION
              }
            }
          },
          null,
          2
        )
      },
      url: {
        raw: "{{baseUrl}}/messages",
        host: ["{{baseUrl}}"],
        path: ["messages"]
      }
    }
  };
}
