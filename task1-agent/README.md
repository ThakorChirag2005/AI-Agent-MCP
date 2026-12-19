# Personal Expense AI Agent

## Overview

A command-line Personal Expense Agent built using Node.js and Ollama (Qwen 2.5).

The agent understands natural language and manages personal expenses using three JavaScript tools.

## Technologies Used

- Node.js 20+
- JavaScript ES Modules
- Ollama
- Qwen 2.5 3B
- JSON file storage
- Native Fetch API

## Project Structure

- `index.js` - CLI and manual agent loop
- `llm.js` - Ollama connection and tool schemas
- `tools.js` - Expense management functions
- `expenses.json` - Expense data storage
- `.env.example` - Environment configuration example

## Setup Instructions

1. Install Node.js 20 or higher.
2. Install Ollama.
3. Pull the model:

   `ollama pull qwen2.5:3b`

4. Open the task1-agent directory.
5. Install dependencies:

   `npm install`

6. Create `.env` using `.env.example`.
7. Start the application:

   `npm start`

## Available Tools

### 1. add_expense
Adds a new expense with amount, category, note and date.

### 2. list_expenses
Lists expenses with optional category and date filters.

### 3. get_total
Calculates total expense amount and expense count.

## Agent Workflow

The LLM decides which tool is needed based on the user's message.

The JavaScript agent executes the requested function, sends its result back to the LLM, and receives the final response.

The agent loop supports a maximum of five iterations.

## Error Handling

- Negative or invalid amounts are rejected.
- Invalid dates are rejected.
- Tool errors are returned to the LLM.
- The application handles unknown tools without crashing.

## Who decides and who executes?

The LLM decides which tool to call based on the user's request.

Our JavaScript agent executes the actual tool function and returns the result to the LLM.

## Example Commands

- I spent 250 on lunch.
- Add 1200 for petrol and 300 for coffee.
- Show me all my expenses.
- What is my total food expense?
- Show all my food expenses.

## Notes

Expense information is stored locally in `expenses.json`. Ollama runs the AI model locally, so no paid API key is required.