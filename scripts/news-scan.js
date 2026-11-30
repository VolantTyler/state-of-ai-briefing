import path from "node:path";
import { pathToFileURL } from "node:url";
import { createContentsClient } from "../src/gh-contents.js";
import { runNewsScan } from "../src/news-scan.js";

export async function main(env = process.env) {
  return runNewsScan({ env, contents: createContentsClient({ env }) });
}

const entry = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : "";
if (import.meta.url === entry) {
  main().then((result) => {
    /* A failed triage is logged in dev/news-state.json and retried next
       scan; it is not a job failure. A thrown error (GitHub write) is. */
    console.log(JSON.stringify({ ok: result.ok, added: result.events.length, error: result.scan.error }));
  }).catch((error) => {
    console.error(error && error.stack ? error.stack : error);
    process.exitCode = 1;
  });
}
