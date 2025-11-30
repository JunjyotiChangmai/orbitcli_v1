// import fs from 'fs';
// import path from 'path';
// import os from 'os';

// const KEY_FILE_PATH = path.join(os.homedir(), '.orbitcli_access_key');

// export function saveAccessKey(accessKey) {
//     try {
//         fs.writeFileSync(KEY_FILE_PATH, accessKey, 'utf8');
//         return true;
//     } catch (error) {
//         console.error('Error saving access key:', error.message);
//         return false;
//     }
// }

// export function getAccessKey() {
//     try {
//         if (fs.existsSync(KEY_FILE_PATH)) {
//             return fs.readFileSync(KEY_FILE_PATH, 'utf8').trim();
//         }
//         return null;
//     } catch (error) {
//         console.error('Error reading access key:', error.message);
//         return null;
//     }
// }

// export function removeAccessKey() {
//     try {
//         if (fs.existsSync(KEY_FILE_PATH)) {
//             fs.unlinkSync(KEY_FILE_PATH);
//             return true;
//         }
//         return false;
//     } catch (error) {
//         console.error('Error removing access key:', error.message);
//         return false;
//     }
// }


// export function isAuthenticated() {
//   const key = getAccessKey();
//   return key && key.length > 0;
// }



import fs from "fs";
import path from "path";
import os from "os";

const KEY_FILE_PATH = path.join(os.homedir(), ".orbitcli_access_key.json");
const MODEL_CONFIG_PATH = path.join(os.homedir(), ".orbitcli_modelsapi.json");

// ---------------------- ACCESS KEY ---------------------- //
export function saveAccessKey(accessKeyObj) {
    try {
        fs.writeFileSync(KEY_FILE_PATH, JSON.stringify(accessKeyObj, null, 2), "utf8");
        return true;
    } catch (error) {
        console.error("Error saving access key:", error.message);
        return false;
    }
}

export function getAccessKey() {
    try {
        if (fs.existsSync(KEY_FILE_PATH)) {
            return fs.readFileSync(KEY_FILE_PATH, "utf8").trim();
        }
        return null;
    } catch (error) {
        console.error("Error reading access key:", error.message);
        return null;
    }
}

export function removeAccessKey() {
    try {
        if (fs.existsSync(KEY_FILE_PATH)) {
            fs.unlinkSync(KEY_FILE_PATH);
            return true;
        }
        return false;
    } catch (error) {
        console.error("Error removing access key:", error.message);
        return false;
    }
}

export function isAuthenticated() {
    const key = getAccessKey();
    return key && key.length > 0;
}

// ---------------------- MODEL CONFIG ---------------------- //
export function saveModelConfig(jsonData) {
    try {
        fs.writeFileSync(MODEL_CONFIG_PATH, JSON.stringify(jsonData, null, 2), "utf8");
        return true;
    } catch (err) {
        console.error("Error saving model config:", err.message);
        return false;
    }
}

export function loadModelConfig() {
    try {
        if (!fs.existsSync(MODEL_CONFIG_PATH)) return null;
        const raw = fs.readFileSync(MODEL_CONFIG_PATH, "utf8");
        return JSON.parse(raw);
    } catch (err) {
        console.error("Error reading model config:", err.message);
        return null;
    }
}

export function modelConfigExists() {
    return fs.existsSync(MODEL_CONFIG_PATH);
}
