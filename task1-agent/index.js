
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";

import {
    add_expense,
    list_expenses,
    get_total
} from "./tools.js";

import { chatWithLLM } from "./llm.js";

// Available JavaScript functions
const availableTools = {
    add_expense,
    list_expenses,
    get_total
};

// Today's date
const today = new Date().toLocaleDateString("en-CA");

// Instructions for the AI model

const systemPrompt = `
You are a Personal Expense Assistant.

Today's date is ${today}.
Currency: Indian Rupees (INR).

IMPORTANT TOOL RULES:
- Whenever a user asks to add or save an expense, ALWAYS call add_expense.
- Whenever a user asks to see, show, view or list expenses, ALWAYS call list_expenses.
- Whenever a user asks for total, sum or spending amount, ALWAYS call get_total.
- Never invent expense records or totals.
- Never answer expense questions using conversation history alone.
- Use the actual tool result to prepare your answer.
- If a tool fails, explain the error. Never claim success.

CATEGORY RULES:
- Lunch, dinner, coffee, groceries -> food.
- Petrol, fuel -> transport.
- Shopping -> shopping.

DATE RULES:
- Use YYYY-MM-DD format.
- If no date is mentioned, use today's date: ${today}.
- Never invent a date.

CURRENCY RULES:
- All amounts are in Indian Rupees (INR).
- Always display amounts using ₹, never $.

For general questions unrelated to expenses, answer normally without calling tools.
`;

// Manual Agent Loop
async function runAgent(userMessage, messages) {
    messages.push({
        role: "user",
        content: userMessage
    });

    const MAX_ITERATIONS = 5;

    for (let i = 0; i < MAX_ITERATIONS; i++) {
        console.log(`\n[Agent] Thinking... (${i + 1}/${MAX_ITERATIONS})`);

        const response = await chatWithLLM(messages);

        // Save AI response in conversation history
        messages.push(response);

        // If AI does not request a tool, show its answer
        if (!response.tool_calls || response.tool_calls.length === 0) {
            console.log("\nAI:", response.content);
            return;
        }

        // Execute every tool requested by AI
        for (const toolCall of response.tool_calls) {
            const toolName = toolCall.function.name;
            const toolArgs = toolCall.function.arguments;

            console.log(
                `\n[tool] ${toolName} ${JSON.stringify(toolArgs)}`
            );

            try {
                const selectedTool = availableTools[toolName];

                if (!selectedTool) {
                    throw new Error(`Unknown tool: ${toolName}`);
                }

                const result = selectedTool(toolArgs);

                console.log("[tool result]", result);

                    messages.push({
                            role: "tool",
                            tool_name: toolName,
                            content: JSON.stringify(result)
                            });

            } catch (error) {
                const errorResult = {
                    error: error.message
                };

                console.log("[tool error]", error.message);

                // Send error back to AI instead of crashing
                messages.push({
                    role: "tool",
                    tool_name: toolName,
                    content: JSON.stringify(errorResult)
                });
            }
        }
    }

    console.log(
        "\nAI: Maximum tool-call limit reached. Please try again."
    );
}

// Start CLI chat
async function main() {
    const rl = readline.createInterface({
        input: stdin,
        output: stdout
    });

    const messages = [
        {
            role: "system",
            content: systemPrompt
        }
    ];

    console.log("=================================");
    console.log("   PERSONAL EXPENSE AI AGENT");
    console.log("=================================");
    console.log("Type 'exit' to close the application.");

    try {
        while (true) {
            const userMessage = await rl.question("\nYou: ");

            if (userMessage.trim().toLowerCase() === "exit") {
                console.log("Goodbye!");
                break;
            }

            if (!userMessage.trim()) {
                continue;
            }

            try {
                await runAgent(userMessage, messages);
            } catch (error) {
                console.error("\nAgent Error:", error.message);
            }
        }
    } finally {
        rl.close();
    }
}

main();
