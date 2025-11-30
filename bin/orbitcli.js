#!/usr/bin/env node

// console.log("🚀 OrbitCLI is running!");

// import '../index.jsx';

// import { $ } from "zx"; // optional if you want shell commands
// import { spawn } from "child_process";
// import { fileURLToPath } from "url";
// import path from "path";

// // Resolve path to your JSX entry
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// const entry = path.join(__dirname, "../index.jsx");

// // Use tsx to run it
// spawn("npx", ["tsx", entry, ...process.argv.slice(2)], {
//   stdio: "inherit",
// });

// #!/usr/bin/env node
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to your CLI’s React entry point
const cliPath = path.join(__dirname, "../index.jsx");

// Run tsx directly (no npx)
const child = spawn("tsx", [cliPath], {
  stdio: "inherit",
  shell: true,
});

child.on("exit", (code) => {
  process.exit(code);
});
