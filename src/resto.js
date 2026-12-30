export async function getRestoInfo() {
    console.log("Fetching resto info...");

    const response = await fetch("http://127.0.0.1:3000/restaurant.json")
    const restoInfo = await response.json();
    return restoInfo;
}