const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

export type WeightEntryPayload = {
  userId: number;
  weightKg: number;
};

export type WeightEntryResponse = {
  entryDate: string;
  userId: number;
  weightKg: number;
};

// Log a new weight entry (today's date is assigned server-side)
export async function logWeightApi(payload: WeightEntryPayload): Promise<WeightEntryResponse> {
  const response = await fetch(`${API_BASE_URL}/api/weight-entries/LogWeight`, {
    method: "POST",
    headers: {
      "accept": "*/*",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = `Error: ${response.status}`;
    try {
      const error = await response.json();
      if (typeof error.message === "string") {
        message = error.message;
      }
    } catch {
      console.error("Failed to parse error response as JSON.");
    }
    throw new Error(message);
  }

  return await response.json();
}