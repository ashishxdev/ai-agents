import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import { getMenu } from "./menu.js";
import { getStock } from "./stock.js";
import { getRestoInfo } from "./resto.js";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

const config = {
    model: "gemini-3.5-flash-lite",
    config: {
        systemInstruction:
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
};

const question = process.argv[2] ?? "Can I order 5 Malai Chaap if it is not available then order 3 Veg Kathi Roll.";

const menuTool = {
    name: "get_menu",
    description: "Get the current menu for Wah Bhai Wah restaurant.",
    parameters: {
        type: "object",
        properties: {},
        additionalProperties: false,
    }
};

const stockTool = {
    name: "get_stock",
    description: "Get the current stock availability for menu items at Wah Bhai Wah.",
    parameters: {
        type: "object",
        properties: {
            itemId: {
                type: "string",
                description: "The ID of the menu item to check stock for."
            }
        },
        required: ["itemId"],
        additionalProperties: false,
    },
}

const restoTool = {
    name: "get_resto_info",
    description: "Get the current restaurant information for Wah Bhai Wah.",
    parameters: {
        type: "object",
        properties: {},
        required: [],
        additionalProperties: false,
    },
}

async function runTool(toolcall) {
    if (toolcall.name === "get_menu") {
        const menu = await getMenu();
        return menu;
    } else if (toolcall.name === "get_stock") {
        const { itemId } = toolcall.args;
        const stock = await getStock(itemId);
        return stock;
    } else if (toolcall.name === "get_resto_info") {
        const restoInfo = await getRestoInfo();
        return restoInfo;
    } else {
        throw new Error(`Unknown tool: ${toolcall.name}`);
    }
}

async function runAgent() {
    const input = [{ role: "user", parts: [{ text: question }] }]

    for (let loopCount = 0; loopCount <= 4; loopCount++) {
        console.log(`\nLLM Call #${loopCount + 1}...`);
        const response = await ai.models.generateContent({
            model: config.model,
            contents: input,
            config: {
                ...config.config,
                tools: [
                    { functionDeclarations: [menuTool, stockTool, restoTool] }
                ],
                toolConfig: {
                    functionCallingConfig: {
                        mode: loopCount === 4 ? "NONE" : "AUTO",
                    },
                },
            }
        })

        const toolcall = response.candidates?.[0]?.content?.parts?.[0]?.functionCall;
        if (!toolcall) {
            console.log("No tool call required..")
            return response.text;
        }

        console.log("Tool Call Required:", response.candidates[0].content.parts[0].functionCall?.name)

        const toolOutput = await runTool(toolcall);

        input.push(response.candidates[0].content);
        input.push({
            role: "user",
            parts: [
                {
                    functionResponse: {
                        id: toolcall.id,
                        name: toolcall.name,
                        response: { result: toolOutput },
                    },
                },
            ],
        });
    }

}

const result = await runAgent();
console.log("Final Response:", result);