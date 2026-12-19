const OLLAMA_HOST = process.env.OLLAMA_HOST || "http://localhost:11434";
const MODEL_NAME = process.env.OLLAMA_MODEL || "qwen2.5:3b";

// JSON Schema definitions for our three tools
export const tools = [
    {
        type: "function",
        function: {
            name: "add_expense",
            description: "Add a new expense to the expense records.",
            parameters: {
                type: "object",
                properties: {
                    amount: {
                        type: "number",
                        description: "Expense amount. Must be positive."
                    },
                    category: {
                        type: "string",
                        description: "Expense category, such as food, travel, shopping or bills."
                    },
                    note: {
                        type: "string",
                        description: "Short description of the expense."
                    },
                    date: {
                        type: "string",
                        format: "date",
                        description: "Expense date in YYYY-MM-DD format."
                    }
                },
                required: ["amount", "category"]
            }
        }
    },
    {
        type: "function",
        function: {
            name: "list_expenses",
            description: "Get a list of expenses, optionally filtered by category and date range.",
            parameters: {
                type: "object",
                properties: {
                    category: {
                        type: "string",
                        description: "Filter by expense category."
                    },
                    from_date: {
                        type: "string",
                        format: "date",
                        description: "Start date in YYYY-MM-DD format."
                    },
                    to_date: {
                        type: "string",
                        format: "date",
                        description: "End date in YYYY-MM-DD format."
                    }
                }
            }
        }
    },
    {
        type: "function",
        function: {
            name: "get_total",
            description: "Calculate the total amount and count of expenses.",
            parameters: {
                type: "object",
                properties: {
                    category: {
                        type: "string",
                        description: "Filter total by category."
                    },
                    from_date: {
                        type: "string",
                        format: "date",
                        description: "Start date in YYYY-MM-DD format."
                    },
                    to_date: {
                        type: "string",
                        format: "date",
                        description: "End date in YYYY-MM-DD format."
                    }
                }
            }
        }
    }
];

// Send messages and tool definitions to Ollama
export async function chatWithLLM(messages) {
    const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            model: MODEL_NAME,
            messages,
            tools,
            stream: false
        })
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ollama API Error: ${errorText}`);
    }

    const data = await response.json();

    return data.message;
}
