
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Import expense functions from Task 1
import {
    add_expense,
    list_expenses,
    get_total
} from "../task1-agent/tools.js";

// Set the shared expense file path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

process.env.EXPENSES_FILE = path.resolve(
    __dirname,
    "../task1-agent/expenses.json"
);

// Create MCP server
const server = new McpServer({
    name: "personal-expense-server",
    version: "1.0.0"
});

// Tool 1: Add Expense
server.registerTool(
    "add_expense",
    {
        title: "Add Expense",
        description: "Add a new personal expense.",
        inputSchema: {
            amount: z.number().positive(),
            category: z.string().min(1),
            note: z.string().optional(),
            date: z.string().optional()
        }
    },
    async (args) => {
        const result = add_expense(args);

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(result, null, 2)
                }
            ]
        };
    }
);

// Tool 2: List Expenses
server.registerTool(
    "list_expenses",
    {
        title: "List Expenses",
        description: "List expenses with optional category and date filters.",
        inputSchema: {
            category: z.string().optional(),
            from_date: z.string().optional(),
            to_date: z.string().optional()
        }
    },
    async (args) => {
        const result = list_expenses(args);

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(result, null, 2)
                }
            ]
        };
    }
);

// Tool 3: Get Total
server.registerTool(
    "get_total",
    {
        title: "Get Total",
        description: "Calculate total expenses and expense count.",
        inputSchema: {
            category: z.string().optional(),
            from_date: z.string().optional(),
            to_date: z.string().optional()
        }
    },
    async (args) => {
        const result = get_total(args);

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(result, null, 2)
                }
            ]
        };
    }
);

// Resource: Expense Summary
server.registerResource(
    "expense-summary",
    "expenses://summary",
    {
        title: "Expense Summary",
        description: "Shows total spending grouped by category.",
        mimeType: "text/plain"
    },
    async (uri) => {
        const expenses = list_expenses();

        const summary = {};

        for (const expense of expenses) {
            summary[expense.category] =
                (summary[expense.category] || 0) + expense.amount;
        }

        return {
            contents: [
                {
                    uri: uri.href,
                    mimeType: "text/plain",
                    text: Object.entries(summary)
                        .map(([category, total]) =>
                            `${category}: ₹${total}`
                        )
                        .join("\n")
                }
            ]
        };
    }
);

// Start MCP server
async function main() {
    const transport = new StdioServerTransport();

    await server.connect(transport);

    console.error("Personal Expense MCP Server is running.");
}

main().catch((error) => {
    console.error("MCP Server Error:", error);
    process.exit(1);
});
