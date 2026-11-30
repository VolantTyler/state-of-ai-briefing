import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createContentsClient } from "../src/gh-contents.js";
import { approveMetric } from "../src/metrics.js";

/* Runs from .github/workflows/metric-approve.yml when a person adds the
   `approved` label. The issue comes from the event payload Actions writes. */
export async function main(env = process.env) {
  const event = JSON.parse(await readFile(env.GITHUB_EVENT_PATH, "utf8"));
  return approveMetric({ env, contents: createContentsClient({ env }), issue: event.issue });
}

const entry = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : "";
if (import.meta.url === entry) {
  main().then((result) => {
    console.log(JSON.stringify(result));
  }).catch((error) => {
    console.error(error && error.stack ? error.stack : error);
    process.exitCode = 1;
  });
}
