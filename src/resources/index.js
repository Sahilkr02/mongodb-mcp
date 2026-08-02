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
