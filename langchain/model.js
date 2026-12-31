import { ChatGoogleGenerativeAI } from "@langchain/google";
import dotenv from "dotenv";
import { menuTool, restoTool, stockTool } from "./tools.js";

dotenv.config();
export const model = new ChatGoogleGenerativeAI({
    model: "gemini-3.5-flash-lite",
    apiKey: process.env.GEMINI_API_KEY,
});

export const modelTools = model.bindTools([menuTool, stockTool, restoTool])