import type { UserResponse } from "./users";

export type LoginResponse = {
  user: UserResponse;
  token: string;
};

// Backend URL configured in .env.local.
const API_URL = process.env.EXPO_PUBLIC_API_URL;

// Authenticate the user and return their account information.
export async function login(
  email: string,
  password: string
): Promise<LoginResponse> {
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

  return (await response.json()) as LoginResponse;
}

export type RegisterRequest = {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
};

// Register a new user and return their account information.
export async function register(data: RegisterRequest): Promise<LoginResponse> {
  if (!API_URL) {
    throw new Error("EXPO_PUBLIC_API_URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({...data,
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim(),
      username: data.username.trim(),
    }),
    });

    if(!response.ok) {
      let message = `Registration failed: HTTP ${response.status}`;

      try{
        const error = await response.json();
        if(typeof error.message === "string") {
          message = error.message;
        }
      } catch {
        //
      }
      throw new Error(message);
    }
    return (await response.json()) as LoginResponse;
}