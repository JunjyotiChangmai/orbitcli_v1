import inquirer from "inquirer";
import open from "open";
import chalk from "chalk";
import { saveAccessKey, getAccessKey } from "./keyStorage.js";
import {api_url_wb, api_url_wb_client} from "../api.js"

// ---------------------- API Validation ---------------------- //
async function validateAccessKey(accessKey) {
    try {
        const response = await fetch(`${api_url_wb}/check-accesskey`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ accessKey })
        });

        const data = await response.json();

        if (response.ok && data.token) {
            // Access key is valid
            return { valid: true, data };
        } else {
            return { valid: false, error: data.error || "Invalid accessKey" };
        }
    } catch (err) {
        console.error(chalk.red("Error connecting to server:"), err.message);
        return { valid: false, error: "Server connection failed" };
    }
}

// ---------------------- Signup ---------------------- //
async function handleSignup() {
    console.log(chalk.white("Opening browser to create an account..."));
    try {
        await open(api_url_wb_client);
        console.log(chalk.white("\nPlease complete the signup process in your browser"));
        console.log(chalk.white("Once you receive your access key, return here to continue"));

        const { accessKey } = await inquirer.prompt({
            name: "accessKey",
            type: "password",
            message: "Enter your access key:",
            mask: "*",
            validate: (input) => {
                if (!input || input.trim().length === 0) return "Access key cannot be empty";
                if (input.trim().length < 8) return "Access key must be at least 8 characters long";
                return true;
            },
        });

        const { valid, data, error } = await validateAccessKey(accessKey.trim());
        if (!valid) {
            console.log(chalk.red("--> Invalid access key:", error));
            return false;
        }

        // Save the full response (userId, accessKey, token)
        const success = saveAccessKey(data);
        if (success) {
            console.log(chalk.green("--> Access key saved successfully!"));
            console.log(chalk.green("--> Authentication complete! You can now use OrbitCLI."));
            return true;
        } else {
            console.log(chalk.red("--> Failed to save access key. Please try again."));
            return false;
        }

    } catch (error) {
        console.error(chalk.red("--> Error during signup:"), error.message);
        return false;
    }
}

// ---------------------- Login ---------------------- //
async function handleLogin() {
    const { accessKey } = await inquirer.prompt({
        name: "accessKey",
        type: "password",
        message: "Enter your access key:",
        mask: "*",
        validate: (input) => {
            if (!input || input.trim().length === 0) return "Access key cannot be empty";
            return true;
        },
    });

    const { valid, data, error } = await validateAccessKey(accessKey.trim());
    if (!valid) {
        console.log(chalk.red("-> Invalid access key:", error));
        return false;
    }

    const success = saveAccessKey(data);
    if (success) {
        console.log(chalk.green("-> Login successful! You can now use OrbitCLI."));
        return true;
    } else {
        console.log(chalk.red("-> Failed to save access key. Please try again."));
        return false;
    }
}

// ---------------------- Main Flow ---------------------- //
export default async function loginFlow() {
    const { auth_method } = await inquirer.prompt({
        name: "auth_method",
        type: "list",
        message: "Select authentication method:",
        default: "signup",
        choices: [
            { name: "Create an account (Signup)", value: "signup" },
            { name: "Already have an account (Login)", value: "login" },
            { name: "Exit", value: "exit" },
        ],
    });

    if (auth_method === "exit") process.exit(0);

    let success = false;
    if (auth_method === "signup") success = await handleSignup();
    else success = await handleLogin();

    if (!success) {
        const { retry } = await inquirer.prompt({
            name: "retry",
            type: "confirm",
            message: "Would you like to try again?",
            default: true,
        });

        if (retry) return await loginFlow();
        else {
            console.log(chalk.yellow("👋 Goodbye!"));
            process.exit(0);
        }
    }

    return success;
}
