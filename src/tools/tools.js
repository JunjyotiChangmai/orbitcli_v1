import { exec, spawn } from "node:child_process";
import fsp from "fs/promises";
import fs from "fs";
import path from "path";

function getWeatherInfo(cityname) {
  return `${cityname} has 43 degree C`;
}

function executeCommand(command) {
  return new Promise((resolve, reject) => {
    exec(command, function (err, stdout, stderr) {
      if (err) {
        return reject(err);
      }
      resolve(`stdout: ${stdout}\nstderr:${stderr}`);
    });
  });
}

async function createFolder(folderPath) {
  try {
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
      return `Folder created: ${folderPath}`;
    } else {
      return `Folder already exists: ${folderPath}`;
    }
  } catch (err) {
    return `Error creating folder '${folderPath}': ${err.message}`;
  }
}

async function writeFile({ filePath, code }) {
  if (typeof filePath !== "string") {
    return `Invalid filePath: expected string but got ${typeof filePath}`;
  }
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(filePath, code);
    return `Code written to: ${filePath}`;
  } catch (err) {
    return `Error writing to file '${filePath}': ${err.message}`;
  }
}

async function readFile(filePath) {
  try {
    const data = await fsp.readFile(filePath, "utf-8");
    return data;
  } catch (err) {
    return `Error reading file '${filePath}': ${err.message}`;
  }
}

async function readFolderStructure(folderPath) {
  async function readDirRecursive(currentPath) {
    const entries = await fsp.readdir(currentPath, { withFileTypes: true });

    const files = [];
    const directories = [];

    for (const entry of entries) {
      if (entry.isDirectory()) {
        directories.push(entry.name);
      } else if (entry.isFile()) {
        files.push(entry.name);
      }
    }

    const directoryContents = {
      path: currentPath,
      files,
      directories: []
    };

    for (const dir of directories) {
      const subDirPath = path.join(currentPath, dir);
      const subDirContents = await readDirRecursive(subDirPath);
      directoryContents.directories.push(subDirContents);
    }

    return directoryContents;
  }

  try {
    return await readDirRecursive(folderPath);
  } catch (err) {
    return `Error reading folder structure '${folderPath}': ${err.message}`;
  }
}

function getCwd() {
  return process.cwd();
}






// -----------------------------------------------------------------------------------------------------------------------------------------


async function fetchFigmaFile(fileKey, token) {
  const res = await fetch(`https://api.figma.com/v1/files/${fileKey}`, {
    headers: { "X-Figma-Token": token },
  });

  if (!res.ok) {
    throw new Error(`Figma API error: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

// Normalize Figma nodes into a clean schema
function normalizeFigmaNode(node) {
  if (!node) return null;

  const base = { id: node.id, name: node.name, type: node.type };

  // Text nodes
  if (node.type === "TEXT") {
    return {
      ...base,
      content: node.characters || "",
      style: {
        fontFamily: node.style?.fontFamily,
        fontSize: node.style?.fontSize,
        fontWeight: node.style?.fontWeight,
        textAlign: node.style?.textAlignHorizontal,
        color: node.fills?.[0]?.color,
      },
    };
  }

  // Rectangle or Frame (for layout/containers)
  if (node.type === "RECTANGLE" || node.type === "FRAME") {
    return {
      ...base,
      style: {
        width: node.absoluteBoundingBox?.width,
        height: node.absoluteBoundingBox?.height,
        background: node.fills?.[0]?.color,
      },
      children: node.children
        ? node.children.map(normalizeFigmaNode).filter(Boolean)
        : [],
    };
  }

  // Groups or other containers
  if (node.children) {
    return {
      ...base,
      children: node.children.map(normalizeFigmaNode).filter(Boolean),
    };
  }

  return base;
}

// MAIN function to get design spec
export async function getFigmaDesignSpec(fileKey, token) {
  try {
    const figmaData = await fetchFigmaFile(fileKey, token);
    const normalized = normalizeFigmaNode(figmaData.document);
    return normalized;
  } catch (err) {
    console.error("Error fetching design spec:", err.message);
    return null;
  }
}


// ------------------------------------------------------------------------------------------------------------------------------------------

// Vercel auto deploy hendle here


function runInteractiveCommand(command, args = []) {
  return new Promise((resolve, reject) => {
    const isWin = process.platform === 'win32';
    const options = {
      stdio: 'inherit',
      shell: true // Critical for .cmd/.bat on Windows
    };
    const proc = spawn(command, args, options);

    proc.on('close', (code) => {
      if (code === 0) resolve(true);
      else reject(new Error(`${command} exited with code ${code}`));
    });

    proc.on('error', (err) => {
      reject(err);
    });
  });
}


// to check user login or not in  vercel cli
async function checkVercelLogin() {
  try {
    const output = await executeCommand("vercel whoami");
    if (output.includes("No existing credentials")) {
      return { loggedIn: false, user: null, output };
    }
    return { loggedIn: true, user: output.trim(), output };
  } catch (err) {
    return { loggedIn: false, user: null, error: err.message };
  }
}

// tool to deploy html, css and js in vercel`
// async function deployToVercel(folderPath) {
//   // Step 1: Check vercel CLI
//   console.log(folderPath);
//   let check = await executeCommand("vercel --version").catch(() => null);
//   if (!check) {
//     console.log('Installing Vercel CLI...');
//     await executeCommand('npm install -g vercel');
//   }

//   check = await executeCommand("vercel --version").catch(() => null);
//   if(!check) console.log("not installed.....")
//   else console.log("Installed....")

//   check = await checkVercelLogin();
//   if(!check.loggedIn) console.log("not login")
//   else console.log("login")

//   // Step 2: Deploy folder
//   console.log('Deploying to Vercel...');
//   // const output = await executeCommand(`vercel --cwd "${folderPath}" --confirm --prod`);

//   // Step 3: Extract deployed URL
//   // const urlMatch = output.match(/https:\/\/\S+\.vercel\.app/);
//   // const deployedURL = urlMatch ? urlMatch[0] : null;

//   const deployedURL = "https://testingdeploy.com"

//   return deployedURL;
// }


async function deployToVercel(folderPath) {
  // Step 1: Check Vercel CLI
  console.log("--> Checking Vercel CLI...");
  let check = await executeCommand("vercel --version").catch(() => null);
  if (!check) {
    console.log("--> Installing Vercel CLI...");
    await executeCommand("npm install -g vercel");
  }

  // Step 2: Ensure login
  let loginStatus = await checkVercelLogin();

  if (!loginStatus.loggedIn) {
    console.log("--> You are not logged in to Vercel.");
    console.log("--> A browser window will open for login.");

    // Use spawn with shell:true for Windows
    await runInteractiveCommand(
      'C:\\Users\\Junjy\\AppData\\Roaming\\npm\\vercel.cmd',
      ['login']
    );

    // Verify login again
    loginStatus = await checkVercelLogin();
    if (!loginStatus.loggedIn) {
      throw new Error(
        "Login failed. Please run 'vercel login' manually and try again."
      );
    }
  }

  console.log(`--> Logged in as ${loginStatus.user}`);

  // Step 3: Deploy project
  console.log("--> Deploying to Vercel...");
  const output = await executeCommand(
    `vercel --cwd "${folderPath}" --confirm --prod`
  );

  // Step 4: Extract deployed URL
  const urlMatch = output.match(/https:\/\/\S+\.vercel\.app/);
  const deployedURL = urlMatch ? urlMatch[0] : null;
  // const deployedURL = "https://junjyotichangami.vercel.app"
  if (!deployedURL) {
    throw new Error("Failed to extract deployed URL from Vercel output.");
  }

  console.log(`--> Deployed at: ${deployedURL}`);
  return deployedURL;
}


const TOOLS_MAP = {
  getWeatherInfo,
  executeCommand,
  createFolder,
  writeFile,
  readFile,
  readFolderStructure,
  getCwd,
  deployToVercel
};

export default TOOLS_MAP