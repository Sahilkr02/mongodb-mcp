import { registerArchitectureReviewPrompt } from "./definitions/architectureReviewPrompt.js";
import { registerCodeReviewPrompt } from "./definitions/codeReviewPrompt.js";
import { registerDocumentationGeneratorPrompt } from "./definitions/documentationGeneratorPrompt.js";
import { registerSprintSummaryPrompt } from "./definitions/sprintSummaryPrompt.js";
import { registerBugAnalysisPrompt } from "./definitions/bugAnalysisPrompt.js";
import { registerRequirementSummaryPrompt } from "./definitions/requirementSummaryPrompt.js";

export function registerPrompts(server, service) {
  registerArchitectureReviewPrompt(server, service);
  registerCodeReviewPrompt(server, service);
  registerDocumentationGeneratorPrompt(server, service);
  registerSprintSummaryPrompt(server, service);
  registerBugAnalysisPrompt(server, service);
  registerRequirementSummaryPrompt(server, service);
}

export function getDeterministicPromptsList(server) {
  const registered = server._registeredPrompts || server._prompts || {};
  const prompts = Object.values(registered)
    .map((p) => {
      const promptObj = p.prompt || p;
      return {
        name: promptObj.name || p.name,
        description: promptObj.description || p.description,
        arguments: promptObj.arguments || p.arguments
      };
    })
    .sort((a, b) => (a.name || "").localeCompare(b.name || ""));

  return {
    resultType: "complete",
    ttlMs: 300000,
    cacheScope: "project",
    prompts
  };
}

