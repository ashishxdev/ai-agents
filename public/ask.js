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

const menuItems = await getMenu();
const input = question + "\n\nMenu Items:\n" + JSON.stringify(menuItems)

const response = await ai.models.generateContent({
    ...config,
    contents: input,
});

console.log(response.text);
