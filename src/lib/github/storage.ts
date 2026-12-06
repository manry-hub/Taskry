import {
  buildContentsUrl,
  getGitHubStorageConfig,
  GitHubApiError,
  GitHubConflictError,
  githubFetch,
} from "@/lib/github/client";
import {
  createEmptyTaskryDocument,
  taskryDocumentSchema,
} from "@/lib/validations/taskry";
import type { TaskryDocument, TasksApiPayload } from "@/types/taskry";

interface GitHubGetFileResponse {
  content?: string;
  encoding?: string;
  sha?: string;
}

interface GitHubPutFileResponse {
  content?: {
    sha?: string;
  };
}

function encodeDocumentToBase64(document: TaskryDocument): string {
  const serialized = `${JSON.stringify(document, null, 2)}\n`;
  return Buffer.from(serialized, "utf-8").toString("base64");
}

function decodeBase64ToDocument(base64Content: string): TaskryDocument {
  const cleaned = base64Content.replace(/\s+/g, "");
  const rawJson = Buffer.from(cleaned, "base64").toString("utf-8");
  const parsed: unknown = JSON.parse(rawJson);
  return taskryDocumentSchema.parse(parsed);
}

/**
 * Reads the canonical Taskry JSON document and current file SHA from GitHub.
 * Auto-seeds an empty schemaVersion 1 document when the target file does not yet exist.
 */
export async function readTaskryDocument(): Promise<TasksApiPayload> {
  const config = getGitHubStorageConfig();
  const baseUrl = buildContentsUrl(config);
  const readUrl = `${baseUrl}?ref=${encodeURIComponent(config.branch)}`;

  const response = await githubFetch(readUrl, config.token, { method: "GET" });

  if (response.status === 404) {
    const emptyDoc = createEmptyTaskryDocument();
    return seedTaskryDocument(emptyDoc);
  }

  if (!response.ok) {
    throw new GitHubApiError(
      response.status,
      `Failed to read data file from GitHub (status ${response.status}).`,
    );
  }

  const payload = (await response.json()) as GitHubGetFileResponse;
  if (!payload.content || !payload.sha) {
    throw new GitHubApiError(
      502,
      "GitHub response did not include expected file content and SHA.",
    );
  }

  const document = decodeBase64ToDocument(payload.content);
  return { document, sha: payload.sha };
}

async function seedTaskryDocument(
  document: TaskryDocument,
): Promise<TasksApiPayload> {
  const config = getGitHubStorageConfig();
  const url = buildContentsUrl(config);

  const response = await githubFetch(url, config.token, {
    method: "PUT",
    body: JSON.stringify({
      message: "chore(taskry): initialize tasks.json",
      content: encodeDocumentToBase64(document),
      branch: config.branch,
    }),
  });

  if (response.status === 409) {
    throw new GitHubConflictError(
      "Concurrent initialization detected; refetch latest tasks.json.",
    );
  }

  if (!response.ok) {
    throw new GitHubApiError(
      response.status,
      `Failed to initialize data file on GitHub (status ${response.status}).`,
    );
  }

  const result = (await response.json()) as GitHubPutFileResponse;
  const newSha = result.content?.sha;
  if (!newSha) {
    throw new GitHubApiError(
      502,
      "GitHub seed response did not include new file SHA.",
    );
  }

  return { document, sha: newSha };
}

/**
 * Validates and writes the updated Taskry JSON document to GitHub using SHA OCC.
 */
export async function writeTaskryDocument(
  document: TaskryDocument,
  expectedSha: string,
  commitMessage = "chore(taskry): update tasks",
): Promise<TasksApiPayload> {
  const validatedDocument = taskryDocumentSchema.parse(document);
  const config = getGitHubStorageConfig();
  const url = buildContentsUrl(config);

  const response = await githubFetch(url, config.token, {
    method: "PUT",
    body: JSON.stringify({
      message: commitMessage,
      content: encodeDocumentToBase64(validatedDocument),
      branch: config.branch,
      sha: expectedSha,
    }),
  });

  if (response.status === 409) {
    throw new GitHubConflictError();
  }

  if (!response.ok) {
    throw new GitHubApiError(
      response.status,
      `Failed to update data file on GitHub (status ${response.status}).`,
    );
  }

  const result = (await response.json()) as GitHubPutFileResponse;
  const newSha = result.content?.sha;
  if (!newSha) {
    throw new GitHubApiError(
      502,
      "GitHub update response did not include new file SHA.",
    );
  }

  return { document: validatedDocument, sha: newSha };
}
