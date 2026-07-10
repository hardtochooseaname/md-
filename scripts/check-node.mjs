const MIN_MAJOR = 18;
const version = process.versions.node;
const major = Number.parseInt(version.split(".")[0], 10);
const ok = major >= MIN_MAJOR;
const runId = process.env.DEBUG_RUN_ID || "pre-fix";

// #region agent log
if (typeof fetch === "function") {
  fetch("http://127.0.0.1:7548/ingest/f3cda7ec-3a89-40a3-ba67-022a91898834", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "167f09" },
    body: JSON.stringify({
      sessionId: "167f09",
      runId,
      hypothesisId: "H1",
      location: "scripts/check-node.mjs:10",
      message: "Node version gate evaluated",
      data: { version, major, minMajor: MIN_MAJOR, ok },
      timestamp: Date.now()
    })
  }).catch(function () {});
}
// #endregion

if (!ok) {
  console.error("");
  console.error("Node.js " + version + " is too old. This project requires Node.js >= " + MIN_MAJOR + ".");
  console.error("");
  console.error("Fix:");
  console.error("  source ~/.nvm/nvm.sh");
  console.error("  nvm install 20");
  console.error("  nvm use 20");
  console.error("  cd " + process.cwd());
  console.error("  npm install");
  console.error("  npm run dev");
  console.error("");
  process.exit(1);
}
