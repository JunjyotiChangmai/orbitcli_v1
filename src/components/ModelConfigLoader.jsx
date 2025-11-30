import React, { useEffect, useState } from "react";
import { Text } from "ink";
import fs from "fs";
import path from "path";
import os from "os";
import { saveModelConfig } from "../utils/keyStorage.js";
import {api_url_wb} from "../api.js"

const KEY_FILE_PATH = path.join(os.homedir(), ".orbitcli_access_key.json");

const DEFAULT_MODEL_STRUCTURE = {
  gpt: {
    provider: "openai",
    apiKey: null,
    models: ["gpt-4.1", "gpt-4.1-mini", "gpt-4o", "gpt-4o-mini"]
  },
  gemini: {
    provider: "google",
    apiKey: null,
    models: [
      "gemini-2.5-pro",
      "gemini-2.5-flash",
      "gemini-2.5-flash-lite",
    ]
  },
  claude: {
    provider: "anthropic",
    apiKey: null,
    models: ["claude-3.5-sonnet", "claude-3-opus", "claude-3-haiku"]
  }
};

const ModelConfigLoader = ({ onReady }) => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        if (!fs.existsSync(KEY_FILE_PATH)) {
          console.log("--> No access key found.");
          return;
        }

        const keyData = JSON.parse(fs.readFileSync(KEY_FILE_PATH, "utf8"));
        const token = keyData.token;

        if (!token) {
          console.log("--> No token found in access key file.");
          return;
        }

        // --- Fetch LLM keys from backend ---
        const res = await fetch(`${api_url_wb}/llm/keys`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const data = await res.json();

        // Organize API keys into the respective fields
        const llmKeysMap = {};
        if (data.keys && Array.isArray(data.keys)) {
          data.keys.forEach((keyObj) => {
            const provider = keyObj.provider.toLowerCase();
            llmKeysMap[provider] = keyObj.api_key;
          });
        }

        const finalJson = {
          gpt: { ...DEFAULT_MODEL_STRUCTURE.gpt, apiKey: llmKeysMap.gpt || null },
          gemini: { ...DEFAULT_MODEL_STRUCTURE.gemini, apiKey: llmKeysMap.gemini || null },
          claude: { ...DEFAULT_MODEL_STRUCTURE.claude, apiKey: llmKeysMap.claude || null }
        };

        // Save to local model config
        saveModelConfig(finalJson);

        console.log("✔ Model API keys loaded!");
        setLoading(false);
        onReady();

      } catch (err) {
        console.log("--> Error fetching model config:", err.message);
      }
    };

    init();
  }, []);

  return loading ? <Text color="yellow">Loading model configuration…</Text> : null;
};

export default ModelConfigLoader;
