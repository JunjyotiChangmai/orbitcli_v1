import React, { useEffect, useState } from "react";
import SelectInput from "ink-select-input";
import { Text } from "ink";
import fs from "fs";
import path from "path";
import { setSelectedModel } from "../utils/modelStore.js";
import os from 'os';

const ModelSelector = ({ onDone }) => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const filePath = path.join(os.homedir(), ".orbitcli_modelsapi.json");

    if (!fs.existsSync(filePath)) {
      setItems([
        { label: "modelsapi.json not found", value: "null", key: "error" }
      ]);
      return;
    }

    const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    const list = [];

    Object.keys(data).forEach(provider => {
      const apiKey = data[provider].apiKey;

      data[provider].models.forEach(model => {
        const uniqueKey = `${provider}-${model}`;

        list.push({
          label: `${provider.toUpperCase()} → ${model}`,
          key: uniqueKey, 
          value: JSON.stringify({
            provider,
            model,
            apiKey
          })
        });
      });
    });

    setItems(list);
  }, []);

  const handleSelect = (item) => {
    // Parse the value safely
    const parsed = JSON.parse(item.value);

    // Ensure values exist
    if (!parsed.provider || !parsed.model) {
      console.log("\n--> Model entry missing fields:", parsed);
      return;
    }

    setSelectedModel(parsed);

    console.log(
      `\n--> Selected Model: ${parsed.provider} / ${parsed.model}\n`
    );

    onDone();
  };

  return (
    <>
      <Text color="cyan">Select a model (use ↑ ↓ then Enter):</Text>
      <SelectInput items={items} onSelect={handleSelect} />
    </>
  );
};

export default ModelSelector;
