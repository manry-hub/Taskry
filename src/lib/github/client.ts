export interface GitHubStorageConfig {
  token: string;
  owner: string;
  repo: string;
  branch: string;
  dataFile: string;
}

export class GitHubConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GitHubConfigError";
  }
}

export class GitHubConflictError extends Error {
  constructor(message = "Remote file SHA conflict (409)") {
    super(message);
    this.name = "GitHubConflictError";
  }
}

export class GitHubApiError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "GitHubApiError";
    this.status = status;
  }
}

/** Reads server-side GitHub storage configuration from environment variables. */
export function getGitHubStorageConfig(): GitHubStorageConfig {
  const token = process.env.GITHUB_TOKEN?.trim() ?? "";
  const owner = process.env.GITHUB_OWNER?.trim() ?? "";
  const repo = process.env.GITHUB_REPO?.trim() ?? "";
  const branch = process.env.GITHUB_BRANCH?.trim() || "main";
  const dataFile = process.env.GITHUB_DATA_FILE?.trim() || "data/tasks.json";

  if (!token || !owner || !repo) {
    throw new GitHubConfigError(
      "Missing required GitHub storage configuration (GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO).",
    );
  }

  return { token, owner, repo, branch, dataFile };
}

/** Builds the GitHub Contents API URL for the configured file path. */
export function buildContentsUrl(config: GitHubStorageConfig): string {
  const encodedPath = config.dataFile
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return `https://api.github.com/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${encodedPath}`;
}

/** Executes a GitHub Contents API request with standard headers and safe errors. */
export async function githubFetch(
  url: string,
  token: string,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  headers.set("Accept", "application/vnd.github+json");
  headers.set("X-GitHub-Api-Version", "2022-11-28");
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(url, {
    ...init,
    headers,
    cache: "no-store",
  });
}
