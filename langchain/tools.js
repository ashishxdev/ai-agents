import { tool } from "langchain";
import * as zod from "zod";
import { getMenu } from "../src/menu.js";
import { getRestoInfo } from "../src/resto.js";
import { getStock } from "../src/stock.js";

export const menuTool = tool(
    () => getMenu(), {
    name: "menuTool",
    description: "gets menu of the restaurant",
    schema: zod.object({})
}
)
export const stockTool = tool(
    ({ itemId }) => getStock(itemId), {
    name: "stockTool",
    description: "gets stock of the restaurant",
    schema: zod.object({
        itemId: zod.string(),
    })
}
)
export const restoTool = tool(
    () => getRestoInfo(), {
    name: "restoInfoTool",
    description: "gets resto info of the restaurant",
    schema: zod.object({})
}
)