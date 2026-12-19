
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import readline from "node:readline/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const client = new Client({
    name: "ollama-expense-client",
    version: "1.0.0"
});

const transport = new StdioClientTransport({
    command: process.execPath,
    args: ["server.js"],
    cwd: __dirname
});

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function askOllama(messages, tools) {
    const response = await fetch("http://localhost:11434/api/chat", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            model: "qwen2.5:3b",
            messages,
            tools,
            stream: false
        })
    });

    if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status}`);
    }

    return response.json();
}

async function main() {
    await client.connect(transport);

    const mcpResponse = await client.listTools();

    const ollamaTools = mcpResponse.tools.map(tool => ({
        type: "function",
        function: {
            name: tool.name,
            description: tool.description || tool.name,
            parameters: tool.inputSchema
        }
    }));

    console.log("\n==================================");
    console.log(" OLLAMA + MCP EXPENSE AI AGENT");
    console.log("==================================");
    console.log("Type 'exit' to close.\n");

    while (true) {
        const question = await rl.question("You: ");

        if (question.trim().toLowerCase() === "exit") {
            break;
        }

        if (!question.trim()) continue;

        const messages = [
            {
                role: "system",
                content: `You are a personal expense assistant.
Current date: ${new Date().toISOString().slice(0, 10)}.
Currency: INR (₹).

For every expense-related question, call the appropriate MCP tool.
Use add_expense to save expenses.
Use list_expenses to show expenses.
Use get_total to calculate totals.

Never invent expense records or totals.
Never calculate totals yourself.
For list_expenses, only describe the returned records.
For get_total, use the exact total and count returned by the tool.

Categories:
Lunch, dinner, coffee and groceries = food.
Petrol and fuel = transport.
For general knowledge questions, answer normally without tools.`
            },
            {
                role: "user",
                content: question
            }
        ];

        let finished = false;

        for (let i = 1; i <= 5; i++) {
            console.log(`\n[Agent] Thinking... (${i}/5)`);

            const response = await askOllama(messages, ollamaTools);
            const assistantMessage = response.message;

            messages.push(assistantMessage);

            if (!assistantMessage.tool_calls?.length) {
                console.log(`\nAI: ${assistantMessage.content}\n`);
                finished = true;
                break;
            }

            for (const toolCall of assistantMessage.tool_calls) {
                const toolName = toolCall.function.name;
                const args = toolCall.function.arguments;

                console.log(`[MCP Tool] ${toolName}`, args);

                try {
                    const result = await client.callTool({
                        name: toolName,
                        arguments: args
                    });

                    const toolOutput = result.content
                        ?.filter(item => item.type === "text")
                        .map(item => item.text)
                        .join("\n") || "";

                    if (result.isError) {
                        throw new Error(toolOutput || "MCP tool failed.");
                    }

                    if (toolName === "get_total") {
                        const totalResult = JSON.parse(toolOutput);

                        console.log("\nAI: Your expense total is:");
                        console.log(`Total: ₹${totalResult.total}`);
                        console.log(`Number of expenses: ${totalResult.count}\n`);

                        finished = true;
                        break;
                    }

                    messages.push({
                        role: "tool",
                        content: toolOutput
                    });

                } catch (error) {
                    console.error("Tool Error:", error.message);

                    messages.push({
                        role: "tool",
                        content: `Tool error: ${error.message}`
                    });
                }
            }

            if (finished) break;

            if (i === 5) {
                console.log("\nAI: Maximum tool iterations reached.\n");
            }
        }
    }
}

main()
    .catch(error => {
        console.error("Client Error:", error.message);
    })
    .finally(async () => {
        rl.close();

        try {
            await client.close();
        } catch {
        }
    });
