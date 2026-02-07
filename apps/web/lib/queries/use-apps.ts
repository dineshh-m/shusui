"use client";

import { useQuery } from "@tanstack/react-query";
import { getApps } from "../api/apps";

export const appsKey = {
  all: ["apps"] as const,
};

export function useApps() {
  return useQuery({
    queryKey: appsKey.all,
    queryFn: getApps,
  });
}
