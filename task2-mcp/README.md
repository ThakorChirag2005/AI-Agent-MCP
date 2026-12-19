# Personal Expense MCP Server

## Project Overview

This project implements a Model Context Protocol (MCP) server for managing personal expenses. It connects an Ollama AI model with expense management tools through MCP.

## Technologies Used

- Node.js
- JavaScript (ES Modules)
- Ollama
- Qwen 2.5:3B
- Model Context Protocol SDK
- Zod
- JSON file storage

## Project Structure

- `server.js` – MCP server implementation.
- `client.js` – Ollama-powered MCP client.
- `package.json` – Project dependencies and configuration.
- `expenses.json` – Shared expense data is stored in Task 1.

## MCP Tools

### 1. add_expense
Adds a new expense with amount, category, optional note and date.

### 2. list_expenses
Lists expenses with optional category and date filters.

### 3. get_total
Calculates total spending and the number of expenses.

## MCP Resource

`expenses://summary`

Returns expense totals grouped by category.

## Installation

```bash
npm install
```

Install and start Ollama, then make sure the model is available:

```bash
ollama pull qwen2.5:3b
```

## Run the MCP Client

```bash
node client.js
```

The client connects to the MCP server and uses Ollama to understand user requests and select the appropriate tools.

## Test with MCP Inspector

```bash
npx @modelcontextprotocol/inspector node server.js
```

Open the URL displayed in the terminal.

Verify:
- Three tools are available.
- The `expenses://summary` resource is available.
- Tools return correct results.
- Invalid negative amounts are rejected.

## Shared Data

The MCP server imports the expense functions from Task 1:

`../task1-agent/tools.js`

Both the Task 1 agent and Task 2 MCP server use the same `expenses.json` file. Expenses added through either application are available to the other.

## Agent vs MCP

An AI Agent uses an LLM to decide which tool should be called, while the application executes the selected tool.

MCP provides a standard protocol for exposing tools and resources to AI clients.

Companies build MCP servers to make their internal services and data accessible to different AI applications through a common interface.

## Author

Personal Expense AI Agent & MCP Assignment