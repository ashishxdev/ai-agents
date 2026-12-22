export async function getMenu() {
    console.log("Fetching menu items...");

    const response = await fetch("http://127.0.0.1:3004/menu.json")
    const menu = await response.json();
    return menu;
}