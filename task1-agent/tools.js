
import fs from "node:fs";

const FILE_PATH = process.env.EXPENSES_FILE
    ? process.env.EXPENSES_FILE
    : new URL("./expenses.json", import.meta.url);
    
// Read expenses from JSON file
function readExpenses() {
    const data = fs.readFileSync(FILE_PATH, "utf-8");
    return JSON.parse(data);
}

// Save expenses into JSON file
function saveExpenses(expenses) {
    fs.writeFileSync(
        FILE_PATH,
        JSON.stringify(expenses, null, 2)
    );
}

// Get today's date in YYYY-MM-DD format
function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Validate date
function isValidDate(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    return !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date;
}

// TOOL 1: Add Expense
export function add_expense({
    amount,
    category,
    note = "",
    date = getTodayDate()
}) {
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
        throw new Error("Amount must be a positive number.");
    }

    if (typeof category !== "string" || !category.trim()) {
        throw new Error("Category is required.");
    }

    if (typeof note !== "string") {
        throw new Error("Note must be a string.");
    }

    if (!isValidDate(date)) {
        throw new Error("Date must be a valid YYYY-MM-DD date.");
    }

    const expenses = readExpenses();

    const newExpense = {
        id: expenses.length > 0
            ? Math.max(...expenses.map(expense => expense.id)) + 1
            : 1,
        amount,
        category: category.trim().toLowerCase(),
        note,
        date
    };

    expenses.push(newExpense);

    saveExpenses(expenses);

    return newExpense;
}

// TOOL 2: List Expenses
export function list_expenses({
    category,
    from_date,
    to_date
} = {}) {
    const expenses = readExpenses();

    return expenses.filter(expense => {
        const categoryMatch = !category ||
            expense.category === category.toLowerCase();

        const fromDateMatch = !from_date ||
            expense.date >= from_date;

        const toDateMatch = !to_date ||
            expense.date <= to_date;

        return categoryMatch &&
            fromDateMatch &&
            toDateMatch;
    });
}

// TOOL 3: Get Total
export function get_total({
    category,
    from_date,
    to_date
} = {}) {
    const expenses = list_expenses({
        category,
        from_date,
        to_date
    });

    const total = expenses.reduce(
        (sum, expense) => sum + expense.amount,
        0
    );

    return {
        total,
        count: expenses.length
    };
}
