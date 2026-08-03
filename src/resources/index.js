import { registerProjectResource } from "./definitions/projectResource.js";
import { registerDecisionResource } from "./definitions/decisionResource.js";
import { registerBugsResource } from "./definitions/bugsResource.js";
import { registerRequirementsResource } from "./definitions/requirementsResource.js";
import { registerArchitectureResource } from "./definitions/architectureResource.js";
import { registerNotesResource } from "./definitions/notesResource.js";

export function registerResources(server, service) {
  registerProjectResource(server, service);
  registerDecisionResource(server, service);
  registerBugsResource(server, service);
  registerRequirementsResource(server, service);
  registerArchitectureResource(server, service);
  registerNotesResource(server, service);
}

export function getDeterministicResourcesList(server) {
  const registered = server._registeredResources || server._resources || {};
  const resources = Object.values(registered)
    .map((r) => {
      const resObj = r.resource || r;
      return {
        name: resObj.name || r.name,
        uri:
          resObj.uri ||
          r.uri ||
          resObj.template?.uriTemplate ||
          r.template?.uriTemplate,
        description: resObj.description || r.description,
        mimeType: resObj.mimeType || r.mimeType
      };
    })
    .sort((a, b) => (a.name || "").localeCompare(b.name || ""));

  return {
    resultType: "complete",
    ttlMs: 300000,
    cacheScope: "project",
    resources
  };
}
