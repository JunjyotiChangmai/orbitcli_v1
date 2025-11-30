import TOOLS_MAP from '../tools/tools.js'
import { getSelectedModel } from "./modelStore.js";
import {api_url_llm, api_url_wb_client} from "../api.js"

export default async function chatWithBackend(userQuery) {
    if (!userQuery || userQuery.trim() === "") {
        console.log("--> Please type something.");
        return;
    }
    
    const history = [];
    const cwd = process.cwd();
    history.push({ step: 'user', content: cwd });
    history.push({ step: 'user', content: userQuery });

    const selected = getSelectedModel();

    if (!selected) {
        console.log("--> No model selected!");
        console.log("--> Type /model to choose an AI model before chatting.\n");
        return;
    }

    if (!selected.apiKey) {
        console.log("--> Missing API Key for:", selected.name);
        console.log("--> Please add your API key in your account settings.");
        console.log(`--> Visit: ${api_url_wb_client}\n`);
        return;
    }

    while (true) {

        if (!userQuery) continue;

        try {
            console.log("Chat history --> ", history);
            console.log("\n");
            // Send query to backend API
            const res = await fetch(`${api_url_llm}/chat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content: history, model: selected })
            });

            const data = await res.json();
            console.log("data comming from llm --> ", data);

            if (data.step.toLowerCase() === "think") {
                console.log(`🧠: ${data.content}`);
                history.push(data)
                continue;
            }

            if (data.step.toLowerCase() === "output") {
                console.log(`🤖: ${data.content}`);
                // break;
                return;
            }

            if (data.step.toLowerCase() === "action") {
                const tool = data.tool;
                let input = data.input;

                if (tool === "writeFile" && typeof input === "string") {
                    try {
                        input = JSON.parse(input);
                    } catch {
                        // keep input as is
                    }
                }

                // console.log("Tool requested:", tool);
                // console.log("Input received:", input);

                // Run the tool locally
                const value = await TOOLS_MAP[tool](input);

                console.log(`⛏️: Tool call ${tool}: (${JSON.stringify(input)}): ${typeof value === 'object' ? JSON.stringify(value, null, 2) : value}`);

                const obs = {
                    step: "observe",
                    content: value,
                }

                history.push(obs)
                // Send tool result back to backend
                // const observeRes = await fetch(`${api_url_llm}/chat`, {
                //     method: "POST",
                //     headers: { "Content-Type": "application/json" },
                //     body: JSON.stringify({ content: history, model: selected }),
                // });

                // const observeData = await observeRes.json();
                // console.log("Backend responded:", observeData);
                continue;
            }
        } catch (err) {
            console.error("Error communicating with backend:", err);
        }
    }
}