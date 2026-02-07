import { fetcher } from "./client";
import { App } from "@shusui/shared-types";

export async function getApps(): Promise<App[]> {
  const response = await fetcher("GET", "/api/apps");
  if (!response.ok) {
    throw new Error(`Error fetching apps: ${response.statusText}`);
  }
  const apps = await response.json();
  return apps;
}
