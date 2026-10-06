import type { UserResponse } from "./users";

// Backend URL configured in .env.local.
const API_URL = process.env.EXPO_PUBLIC_API_URL;

// Authenticate the user and return their account information.
export async function login(
  email: string,
  password: string
): Promise<UserResponse> {
  if (!API_URL) {
    throw new Error("EXPO_PUBLIC_API_URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: email.trim(),
      password,
    }),
  });

  if (response.status === 401) {
    throw new Error("Incorrect email or password.");
  }

  if (!response.ok) {
    throw new Error(`Login failed: HTTP ${response.status}`);
  }

  return (await response.json()) as UserResponse;
}