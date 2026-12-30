import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import { getMenu } from "./menu.js";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

const config = {
    model: "gemini-3.5-flash-lite",
    config: {
        systemInstruction:
            "You are a helpful assistant that helps answer questions about Wah Bhai Wah Restaurant.",
    },
};

const question = process.argv[2] ?? "What is the cost of Malai Chaap at Wah Bhai Wah?";

// const menuItems = await getMenu();
// const input = question + "\n\nMenu Items:\n" + JSON.stringify(menuItems)

// const response = await ai.models.generateContent({
//     ...config,
//     contents: input,
// });

// console.log(response.text);

const menuTool = {
    name: "get_menu",
    description: "Get the current menu for Wah Bhai Wah restaurant.",
    parameters: {
        type: "object",
        properties: {},
        additionalProperties: false,
    }
}

const input = [{ role: "user", parts: [{ text: question }] }]

const response = await ai.models.generateContent({
    model: config.model,
    contents: input,
    config: {
        ...config.config,
        tools: [
            // { googleSearch: {} },
            { functionDeclarations: [menuTool] }
        ],
    }
})

console.log("First LLM Call Successfull");

const toolcall = response.candidates?.[0]?.content?.parts?.[0]?.functionCall;
// console.log("Function Call:", toolcall);
// console.log("Call ID:", toolcall.id);

if (!toolcall) {
    console.log("No tool call required...")
    console.log(response.text);
} else {
    const menu = await getMenu();
    input.push(response.candidates[0].content);
    input.push({
        role: "user",
        parts: [
            {
                functionResponse: {
                    id: toolcall.id,
                    name: toolcall.name,
                    response: { result: menu }, // menu data from tool call
                },
            },
        ],
    });

    console.log("Second LLM Call Successfull");

    const final = await ai.models.generateContent({
        ...config,
        contents: input,
        config: {
            ...config.config,
            // tools: [{ googleSearch: {} }],
        },
    });

    console.log("Final Response:", final.text);
}