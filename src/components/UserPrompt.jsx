import React, { useState, useEffect } from "react";
import { Box, Text } from "ink";
import TextInput from "ink-text-input";
import chalk from "chalk";
import chatWithBackend from "../utils/main.js";
import ModelSelector from "./ModelSelector.jsx";     

const COMMANDS = [
  { name: "/help", description: "Show all available commands" },
  { name: "/model", description: "Select AI model" }, 
  { name: "/deploy", description: "Deploy your project" },
  // { name: "/create", description: "Create a new file or folder" },
  // { name: "/read", description: "Read a file or folder" },
  // { name: "/fix", description: "Fix bugs in your code" },
  { name: "/exit", description: "Exit OrbitCLI" }
];

const UserPrompt = () => {
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [choosingModel, setChoosingModel] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const arrow = "--> ";

  // Ctrl+C exit
  useEffect(() => {
    const handleExit = () => process.exit(0);
    process.on("SIGINT", handleExit);
    return () => process.off("SIGINT", handleExit);
  }, []);

  // Suggestions on typing "/"
  useEffect(() => {
    if (name.startsWith("/")) {
      const filtered = COMMANDS.filter(cmd =>
        cmd.name.startsWith(name.toLowerCase())
      );
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  }, [name]);

  // Submission handler
  useEffect(() => {
    if (submitted) {
      const handleSubmit = async () => {
        const trimmed = name.trim().toLowerCase();

        // EXIT
        if (trimmed === "/exit" || trimmed === "exit") {
          console.log(chalk.yellow("\nGoodbye from OrbitCLI!"));
          process.exit(0);
        }

        // HELP
        if (trimmed === "/help") {
          console.log(chalk.cyan("\nAvailable Commands:"));
          COMMANDS.forEach(cmd =>
            console.log(
              chalk.green(cmd.name),
              "-",
              chalk.white(cmd.description)
            )
          );
        }

        // MODEL PICKER
        else if (trimmed === "/model") {
          setChoosingModel(true);   // <-- OPEN MODEL SELECTOR
          setSubmitted(false);
          return;
        }

        // Normal behaviour → send prompt to backend
        else {
          await chatWithBackend(trimmed);
        }

        const timer = setTimeout(() => {
          setSubmitted(false);
          setName("");
          setSuggestions([]);
        }, 500);

        return () => clearTimeout(timer);
      };

      handleSubmit();
    }
  }, [submitted]);

  // ---------------------- UI RENDER -----------------------
  return (
    <>
      {choosingModel ? (
        <ModelSelector
          onDone={() => {
            setChoosingModel(false); // <-- return to normal prompt
            setName("");
          }}
        />
      ) : !submitted ? (
        <Box
          borderStyle="round"
          borderColor="white"
          paddingX={1}
          marginTop={1}
          width={60}
          flexDirection="column"
        >
          <Box>
            <Text color="cyan">{arrow}</Text>
            <TextInput
              value={name}
              onChange={setName}
              onSubmit={() => setSubmitted(true)}
              placeholder="Type command or question ('/help' for options)"
              focus
            />
          </Box>

          {suggestions.length > 0 && (
            <Box flexDirection="column" marginTop={1}>
              {suggestions.map((cmd, index) => (
                <Text key={index}>
                  <Text color="green">{cmd.name}</Text>
                  <Text color="gray"> — {cmd.description}</Text>
                </Text>
              ))}
            </Box>
          )}
        </Box>
      ) : (
        <Text color="yellow">Processing...</Text>
      )}
    </>
  );
};

export default UserPrompt;
