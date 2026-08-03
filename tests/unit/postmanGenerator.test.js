import { describe, it, expect } from "vitest";
import { generatePostmanCollection } from "../../src/utils/postmanGenerator.js";

describe("Postman Collection Generator", () => {
  it("should generate a valid Postman v2.1.0 collection structure", () => {
    const collection = generatePostmanCollection({
      baseUrl: "http://localhost:3000"
    });

    expect(collection.info.name).toBe("MongoDB Memory MCP Server API");
    expect(collection.info.schema).toContain("v2.1.0");
    expect(collection.variable).toBeDefined();
    expect(collection.item.length).toBe(5);

    const projectMgmtFolder = collection.item.find((i) =>
      i.name.startsWith("Project & Developer Management")
    );
    expect(projectMgmtFolder).toBeDefined();
    expect(projectMgmtFolder.item.length).toBe(7);

    const toolsFolder = collection.item.find((i) => i.name.startsWith("Tools"));
    expect(toolsFolder).toBeDefined();
    expect(toolsFolder.item.length).toBe(15);

    const resourcesFolder = collection.item.find((i) =>
      i.name.startsWith("Resources")
    );
    expect(resourcesFolder).toBeDefined();
    expect(resourcesFolder.item.length).toBe(6);

    const promptsFolder = collection.item.find((i) =>
      i.name.startsWith("Prompts")
    );
    expect(promptsFolder).toBeDefined();
    expect(promptsFolder.item.length).toBe(6);
  });
});
