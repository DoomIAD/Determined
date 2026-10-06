//API endpoints for user management

export type UserResponse = {
  userId: number;
  email: string;
  displayName: string;
  heightCm: number | null;
  weight: number | null;
  gender: string | null;
  goalWeight: number | null;
};


const API_URL = process.env.EXPO_PUBLIC_API_URL;

//retrieve one user
export async function getUserById(
  userId: number
): Promise<UserResponse> {
  if (!API_URL) {
    throw new Error(
      "EXPO_PUBLIC_API_URL is not configured."
    );
  }

  const response = await fetch(
    `${API_URL}/api/users/${userId}`
  );

  // fetch does not automatically throw for HTTP errors.
  if (!response.ok) {
    throw new Error(
      `Failed to load user: HTTP ${response.status}`
    );
  }

  return (await response.json()) as UserResponse;
}