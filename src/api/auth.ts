import type { UserResponse } from "./users";

// Use the backend address already configured in .env.local.
const API_URL = process.env.EXPO_PUBLIC_API_URL;

//Send the crdentials to the backend for authentication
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

  // An incorrect email or password returns HTTP 401.
  if (response.status === 401) {
    throw new Error("Incorrect email or password.");
  }

  // Handle other server errors separately.
  if (!response.ok) {
    throw new Error(`Login failed: HTTP ${response.status}`);
  }

  return (await response.json()) as UserResponse;
}