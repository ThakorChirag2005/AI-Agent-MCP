
import { chatWithLLM } from "./llm.js";

const messages = [
    {
        role: "user",
        content: "I spent 250 rupees on lunch. Add this expense."
    }
];

try {
    const response = await chatWithLLM(messages);

    console.log("AI Response:");
    console.log(JSON.stringify(response, null, 2));

} catch (error) {
    console.error("Error:", error.message);
}
