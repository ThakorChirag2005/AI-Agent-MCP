
import {
    add_expense,
    list_expenses,
    get_total
} from "./tools.js";

console.log("Adding Expense:");

const expense = add_expense({
    amount: 250,
    category: "food",
    note: "Lunch"
});

console.log(expense);

console.log("\nAll Expenses:");

console.log(list_expenses());

console.log("\nFood Total:");

console.log(get_total({
    category: "food"
}));
