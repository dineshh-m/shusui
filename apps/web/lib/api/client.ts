// fetch wrapper function to call the APIs
const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:5000";

export async function fetcher(method: string, path: string, headers?: Record<string, string>, body?: unknown): Promise<Response> {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    method,
    credentials: "include",
    headers: method !== "GET" ? { "Content-Type": "application/json", ...headers } : headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  return response;
}
