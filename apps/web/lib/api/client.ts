// fetch wrapper function to call the APIs
const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:5000";

export async function fetcher(method: string, path: string): Promise<Response> {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    method,
    credentials: "include",
  });
  return response;
}
