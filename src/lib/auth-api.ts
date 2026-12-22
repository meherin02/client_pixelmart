"use client";

import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export async function authenticatedFetch(path: string, init: RequestInit = {}) {
  const { data, error } = await authClient.token();
  if (error || !data?.token) throw new Error("Your session could not be verified. Please sign in again.");
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${data.token}`);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  return fetch(`${API_URL}${path}`, { ...init, headers, credentials: "include" });
}

