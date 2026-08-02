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
