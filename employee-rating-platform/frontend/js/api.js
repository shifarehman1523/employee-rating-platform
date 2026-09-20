const API_BASE_URL = "http://localhost:8080";

async function apiPost(endpoint, data) {
    const response = await fetch(API_BASE_URL + endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    return response.json();
}

async function apiGet(endpoint) {
    const response = await fetch(API_BASE_URL + endpoint);
    return response.json();
}

async function apiPut(endpoint) {
    const response = await fetch(API_BASE_URL + endpoint, {
        method: "PUT"
    });
    return response.json();
}

async function apiDelete(endpoint) {
    const response = await fetch(API_BASE_URL + endpoint, {
        method: "DELETE"
    });
    return response.text();
}