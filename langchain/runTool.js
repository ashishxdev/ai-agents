import { menuTool, restoTool, stockTool } from "./tools.js";

export async function runTool(call) {
    if (call.name === "menuTool") {
        return menuTool.invoke(call);
    } else if (call.name === "stockTool") {
        return stockTool.invoke(call);
    } else if (call.name === "restoInfoTool") {
        return restoTool.invoke(call);
    } else {
        throw new Error("Invalid tool name")
    }
}