/* Minimal GitHub contents API client for jobs other than the nightly
   refresh. Same rules as refresh-run.js: read the blob sha right before the
   PUT, retry once on a sha conflict, author commits as the repo owner. */

import { writeWithFreshSha } from "./refresh-lock.js";
import { DEFAULT_COMMIT_IDENTITY } from "./refresh-run.js";

const GH = "https://api.github.com";

export const createContentsClient = ({ env = process.env, fetchImpl = fetch } = {}) => {
  const token = env.GITHUB_TOKEN || env.GH_CONTENTS_TOKEN;
  const repo = env.GITHUB_REPO;
  const branch = env.GITHUB_BRANCH || "main";
  if (!token) throw new Error("missing env var GITHUB_TOKEN");
  if (!repo) throw new Error("missing env var GITHUB_REPO");
  const identity = env.GITHUB_COMMIT_NAME && env.GITHUB_COMMIT_EMAIL
    ? { name: env.GITHUB_COMMIT_NAME, email: env.GITHUB_COMMIT_EMAIL }
    : DEFAULT_COMMIT_IDENTITY;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "state-of-ai-briefing",
  };

  const read = async (path) => {
    const res = await fetchImpl(`${GH}/repos/${repo}/contents/${path}?ref=${branch}`, { headers });
    if (res.status === 404) return { sha: null, text: null };
    if (!res.ok) throw new Error(`GitHub read ${path}: ${res.status}`);
    const j = await res.json();
    return { sha: j.sha, text: Buffer.from(j.content, "base64").toString("utf8") };
  };

  const put = async (path, text, sha, message) => {
    const res = await fetchImpl(`${GH}/repos/${repo}/contents/${path}`, {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        content: Buffer.from(text, "utf8").toString("base64"),
        branch,
        author: identity,
        committer: identity,
        ...(sha ? { sha } : {}),
      }),
    });
    const body = await res.text();
    if (!res.ok) {
      const error = new Error(`GitHub PUT ${path}: ${res.status} ${body}`);
      error.status = res.status;
      error.body = body;
      throw error;
    }
    return body ? JSON.parse(body) : null;
  };

  const readJson = async (path, fallback) => {
    const { text } = await read(path);
    if (!text) return fallback;
    try { return JSON.parse(text); } catch { return fallback; }
  };

  const write = (path, text, message) => writeWithFreshSha({
    read: () => read(path),
    write: (sha) => put(path, text, sha, message),
  });

  /* `put` writes against a sha the caller read itself, for read-modify-write
     callers that must not overwrite a concurrent change (src/spend-ledger.js). */
  return { read, readJson, write, put: (path, text, sha, message) => put(path, text, sha, message) };
};
