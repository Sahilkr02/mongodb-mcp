# Complete API Reference: REST & MCP Tools

## 1. REST Management Endpoints (`TRANSPORT=http`)

### `POST /api/projects/create`
- **Auth**: Requires Admin API Key (`X-Admin-API-Key`) or valid Master API Key.
- **Request Body**:
  ```json
  {
    "projectId": "TodoNative",
    "name": "Todo Native Expo App",
    "description": "Mobile task tracking application with offline sync",
    "tags": ["react-native", "expo", "firebase"]
  }
  ```
- **Response `201 Created`**:
  ```json
  {
    "success": true,
    "project": {
      "projectId": "TodoNative",
      "name": "Todo Native Expo App",
      "createdAt": "2026-08-03T12:00:00.000Z"
    }
  }
  ```

---

### `POST /api/developers/register`
- **Auth**: Requires Admin API Key.
- **Request Body**:
  ```json
  {
    "developerId": "dev_sahil",
    "name": "Sahil",
    "email": "sahil@example.com",
    "company": "TodoCorp",
    "projects": ["TodoNative"]
  }
  ```
- **Response `201 Created`**:
  ```json
  {
    "success": true,
    "developer": {
      "developerId": "dev_sahil",
      "status": "active"
    }
  }
  ```

---

### `POST /api/keys/generate`
- **Auth**: Requires Admin API Key.
- **Request Body**:
  ```json
  {
    "developerId": "dev_sahil",
    "projectId": "TodoNative",
    "name": "TodoNative Production Key",
    "permissions": ["read", "write", "delete"]
  }
  ```
- **Response `201 Created`**:
  ```json
  {
    "success": true,
    "apiKey": "mcp_key_proj_TodoNative_b16b3031cba990fb21b22479d36957ebd73585604e7a6d1c"
  }
  ```

---

### `GET /health`
- **Auth**: None (Public)
- **Response `200 OK`**:
  ```json
  {
    "status": "ok",
    "timestamp": "2026-08-03T16:00:00.000Z",
    "service": "mongodb-memory-mcp",
    "specVersion": "2026-07-28"
  }
  ```

---

### `GET /postman.json`
- **Auth**: None (Public)
- **Response `200 OK`**: Complete downloadable Postman Collection v2.1.0 schema.

---

## 2. MCP Tools Reference (JSON-RPC 2.0 over `POST /messages` or Stdio)

| Tool Name | Parameters | Description |
|---|---|---|
| `create_memory` | `projectId`, `type`, `title`, `content`, `tags`, `metadata` | Store new memory item in MongoDB |
| `get_memory` | `id` | Retrieve memory document by MongoDB ObjectId |
| `update_memory` | `id`, `title`, `content`, `tags`, `metadata` | Update existing memory fields & increment version |
| `delete_memory` | `id`, `permanent` | Soft delete memory (isDeleted: true) or hard delete |
| `list_memories` | `projectId`, `type`, `limit`, `skip` | Paginated list of memories for a project |
| `search_memory` | `query`, `projectId`, `type`, `limit` | Full-text score-weighted MongoDB search |
| `search_by_tag` | `tags`, `projectId`, `limit` | Query memories matching tags array |
| `search_by_type` | `type`, `projectId`, `limit` | Query memories matching specific type category |
| `recent_memories` | `projectId`, `limit` | Chronological list of recent memories |
| `vector_search_memory` | `queryVector`, `projectId`, `limit` | MongoDB Atlas Cosine Vector Search |
| `get_project_context` | `projectId` | Returns complete project memory summary & stats |
| `summarize_project` | `projectId` | Formats high-level project summary markdown |
| `add_note` | `projectId`, `title`, `content`, `tags` | Shortcut tool to record notes |
| `add_bug` | `projectId`, `title`, `content`, `tags` | Shortcut tool to record bug root causes |
| `add_decision` | `projectId`, `title`, `content`, `tags` | Shortcut tool to record architectural choices |
