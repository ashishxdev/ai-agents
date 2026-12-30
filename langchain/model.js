import { ChatGoogle } from "@langchain/google";
import dotenv from "dotenv";

dotenv.config();
export const model = new ChatGoogle({
    model: "gemini-3.5-flash-lite",
    apiKey: process.env.GEMINI_API_KEY,
});