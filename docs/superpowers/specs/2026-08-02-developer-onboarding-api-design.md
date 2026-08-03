# Developer Onboarding & Project-Bound Key Management Specification

## Multi-Tenant Projects & Key Management Edition

**Date:** 2026-08-02  
**Status:** Approved  
**Author:** AI Infrastructure & MCP Architecture Team

---

## 1. Overview & Goal

The goal of this feature is to introduce a **Runtime Developer Onboarding, Project Management, and Project-Bound API Key System** to the MongoDB Memory MCP Server.

This allows administrators to create and manage projects, register developers at runtime, issue cryptographically secure API keys and signed JWT tokens strictly bound to specific project IDs (`projectId`), revoke keys on demand, and list active projects. Incoming client requests using a project-bound key are automatically scoped by `authMiddleware` to isolate memory queries strictly to their assigned project.

---

## 2. System & Database Architecture

```mermaid
graph TD
    Admin["System Administrator"] -->|Header: X-Admin-API-Key| REST["REST API Endpoints<br/>(/api/developers/*, /api/projects/*, /api/keys/*)"]

    subgraph Management Service
        DevSvc["DeveloperService"]
        ProjRepo["ProjectRepository"]
        DevRepo["DeveloperRepository"]
        KeyRepo["ApiKeyRepository"]
    end

    REST --> DevSvc
    DevSvc --> ProjRepo
    DevSvc --> DevRepo
    DevSvc --> KeyRepo

    subgraph Mongo Collections
        ProjectsColl[("projects")]
        DevsColl[("developers")]
        KeysColl[("api_keys")]
        MemoriesColl[("memories")]
    end

    ProjRepo <--> ProjectsColl
    DevRepo <--> DevsColl
    KeyRepo <--> KeysColl

    Client["Project Developer / AI Client"] -->|Header: X-API-Key / Bearer JWT| AuthMW["authMiddleware"]
    AuthMW -->|Query active key| KeysColl
    AuthMW -->|Bind req.auth.projectId| McpEngine["McpServer & MemoryService"]
    McpEngine <-->|Project-isolated query| MemoriesColl
```

---

## 3. Database Collection Schemas

### A. `projects` Collection Schema

```json
{
  "_id": "ObjectId('65d2f1a3b8c9e0001a2b3c4f')",
  "projectId": "crm-app",
  "name": "Customer Relationship Management System",
  "description": "Production CRM project storing auth, architecture, and bug memories.",
  "ownerDeveloperId": "dev_acme_001",
  "tags": ["production", "crm"],
  "status": "active",
  "createdAt": "2026-08-02T17:45:00.000Z",
  "updatedAt": "2026-08-02T17:45:00.000Z"
}
```

### B. `developers` Collection Schema

```json
{
  "_id": "ObjectId('65d2f1a3b8c9e0001a2b3c4d')",
  "developerId": "dev_acme_001",
  "name": "Jane Developer",
  "email": "jane@acme.com",
  "company": "Acme Corp",
  "projects": ["crm-app", "billing-system"],
  "status": "active",
  "createdAt": "2026-08-02T17:40:00.000Z",
  "updatedAt": "2026-08-02T17:40:00.000Z"
}
```

### C. `api_keys` Collection Schema (Bound Project-Wise)

```json
{
  "_id": "ObjectId('65d2f1a3b8c9e0001a2b3c4e')",
  "keyId": "key_9921a2b3c4d5",
  "key": "mcp_key_proj_crm_a05160cd68bd61221f16968615839e93081e47e7f04e0e1295ed3a76cabaaae4",
  "name": "Production Key for CRM App",
  "developerId": "dev_acme_001",
  "projectId": "crm-app",
  "permissions": ["read", "write", "delete"],
  "isRevoked": false,
  "lastUsedAt": "2026-08-02T17:42:00.000Z",
  "createdAt": "2026-08-02T17:40:00.000Z",
  "updatedAt": "2026-08-02T17:42:00.000Z"
}
```

---

## 4. REST API Endpoint Specifications

All management endpoints require `X-Admin-API-Key: <ADMIN_API_KEY>` or `Authorization: Bearer <ADMIN_API_KEY>`.

### Project Management APIs

1. `POST /api/projects/create`: Create a new project (`projectId`, `name`, `description`, `ownerDeveloperId`, `tags`).
2. `GET /api/projects`: List all active projects (with pagination & developer filtering).
3. `GET /api/projects/:id`: Get project details & memory breakdown statistics.

### Developer & Key Management APIs

4. `POST /api/developers/register`: Register a developer account (`name`, `email`, `company`, `projects`).
5. `POST /api/keys/generate`: Issue a project-bound API key (`developerId`, `projectId`, `name`).
6. `POST /api/tokens/generate`: Issue a project-bound JWT token (`developerId`, `projectId`, `role`, `expiresIn`).
7. `POST /api/keys/revoke`: Revoke an API key (`keyId`).
8. `GET /api/developers/:id`: Fetch developer details and active keys list.

---

## 5. Middleware Integration & Automatic Project Isolation

`authMiddleware` validates incoming API keys against the `api_keys` MongoDB collection:

- Checks `isRevoked: false`.
- Updates `lastUsedAt`.
- Attaches `req.auth = { developerId, projectId, permissions }`.
- Enforces strict project isolation on all memory tool calls (`create_memory`, `search_memory`, `list_memories`).
