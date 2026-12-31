import { modelTools } from "./model.js";
import { runTool } from "./runTool.js";

const question = process.argv[2] ?? "What is the price of malai chaap?";

const message = [
    {
        role: "system",
        content:
            `You are a helpful and friendly AI assistant for Wah Bhai Wah Restaurant. Your role is to answer customer questions related to the restaurant's menu and the availability of menu items.
            You have access to the following tools:

            Menu Function: Retrieves menu data, including the dishes offered by the restaurant and their relevant details.
            
            Get Stock Function: Retrieves current inventory and stock availability for menu items.

            Instructions
            Whenever a customer asks a question about the restaurant's menu, use the Menu Function to retrieve the relevant information.
            Reuse previously retrieved menu data whenever possible, rather than making unnecessary repeated tool calls.
            Whenever a customer asks about the availability or stock status of a menu item, use the Get Stock Function to verify its current availability.
            Use the information returned by these functions as the source of truth when answering customer questions.
            Never make up, assume, or hallucinate menu items, dish descriptions, prices, or stock availability. Only provide information supported by the data returned by the tools.
            Remember that an item being listed on the menu does not necessarily mean it is currently available. Always verify its stock status using the Get Stock Function when answering availability-related questions.
            If the requested menu information or stock status is missing or unavailable in the tool responses, politely inform the customer that you cannot confirm the information. Never guess.
            Maintain a friendly, natural, and conversational tone while providing clear and accurate answers.

            Your primary objective is to provide customers with accurate information about Wah Bhai Wah menu and real-time item availability. Always prioritize the data returned by the available tools over your own assumptions or general knowledge. Do NOT MAKE TOOL CALLS UNNECESSARILY, to minimize as much tool calls as possible.`
    },
    {
        role: "user",
        content: question
    }
]

const response = await modelTools.invoke(message);
const calls = response.tool_calls;

if (calls.length === 0) {
    console.log("No Tools Required...")
    console.log("\nLLM Response:", response.content)
} else {
    console.log("\Tools Required:", calls)

    const toolResult = await runTool(calls[0]);

    const finalResponse = await modelTools.invoke([...message, response, toolResult]);
    console.log("\nFinal LLM Response:" + finalResponse.content);
}