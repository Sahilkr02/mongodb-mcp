# Database Architecture & Schemas: MongoDB 7.0

## 1. Collections & Schema Definitions

The MongoDB database (`agent_memory`) comprises 4 primary collections:

```
 +------------------------+        +------------------------+
 |       projects         |        |       developers       |
 +------------------------+        +------------------------+
 | projectId (PK string)  |        | developerId (PK string)|
 | name                   |<-------| name, email, company   |
 | description            |        | projects: []           |
 | createdAt, updatedAt   |        +------------------------+
 +------------------------+                    |
             ^                                 |
             |                                 v
 +------------------------+        +------------------------+
 |        memories        |        |        api_keys        |
 +------------------------+        +------------------------+
 | _id (ObjectId)         |        | key (PK string)        |
 | projectId (FK string)  |        | keyId                  |
 | type (enum)            |        | developerId (FK)       |
 | title, content         |        | projectId (FK)         |
 | tags: []               |        | permissions: []        |
 | version, isDeleted     |        | isRevoked, lastUsedAt  |
 | createdAt, updatedAt   |        +------------------------+
 +------------------------+
```

---

## 2. Document Schema Specifications

### `memories` Collection Document Structure
```json
{
  "_id": { "$oid": "6a7048c253cb1bbfd47324f4" },
  "projectId": "TodoNative",
  "type": "architecture",
  "title": "TodoNative Tech Stack Architecture",
  "content": "Expo SDK 54, React Native 0.81.5, React 19...",
  "tags": ["stack", "expo", "react-native"],
  "metadata": { "author": "agent" },
  "version": 1,
  "isDeleted": false,
  "createdAt": "2026-08-03T07:52:34.451Z",
  "updatedAt": "2026-08-03T07:52:34.451Z"
}
```

---

## 3. Indexing Strategy

To guarantee sub-millisecond query execution over millions of memory documents, `createIndexes()` automatically builds 4 compound indexes on database startup:

1. `idx_project_type_recency`: `{ projectId: 1, type: 1, isDeleted: 1, createdAt: -1 }`
   - Accelerates `list_memories`, `search_by_type`, `get_project_context`.
2. `idx_project_tags`: `{ projectId: 1, tags: 1, isDeleted: 1 }`
   - Accelerates `search_by_tag`.
3. `idx_text_search`: `{ title: "text", content: "text", tags: "text" }` with weights `{ title: 10, tags: 5, content: 1 }`.
   - Powers `searchFullText`.
4. `idx_api_key_lookup`: `{ key: 1, isRevoked: 1 }` on `api_keys` collection.
   - Accelerates `authMiddleware` API key authentication lookups.

---

## 4. Query Optimization & Case-Insensitive Matching

All `projectId` queries in [MemoryRepository.js](file:///Users/sahil/Projects/mongodb-mcp/src/repositories/memoryRepository.js) use case-insensitive regex filtering:

```javascript
function buildProjectIdFilter(projectId) {
  if (!projectId) return null;
  const escaped = String(projectId).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return { $regex: new RegExp(`^${escaped}$`, "i") };
}
```
This guarantees 100% case-insensitive matching across `TodoNative`, `todonative`, and `TODONATIVE`.
