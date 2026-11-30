import path from "node:path";
import { pathToFileURL } from "node:url";
import { createContentsClient } from "../src/gh-contents.js";
import { runMetricsRefresh } from "../src/metrics.js";

export async function main(env = process.env) {
  return runMetricsRefresh({ env, contents: createContentsClient({ env }) });
}

const entry = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : "";
if (import.meta.url === entry) {
  main().then((result) => {
    console.log(JSON.stringify(result));
    if (!result.ok) process.exitCode = 1;
  }).catch((error) => {
    console.error(error && error.stack ? error.stack : error);
    process.exitCode = 1;
  });
}
