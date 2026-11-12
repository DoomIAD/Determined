const API_URL = process.env.EXPO_PUBLIC_API_URL;

export interface UserAttributePayload {
    userId: number;
    birthdate: string; 
    gender: string;
    heightCm: number;
    weightKg: number;
    neckCircumference: number;
    waistCircumference: number;
    goalWeight: number;
}

export async function createOrUpdateUserAttributes(payload: UserAttributePayload): Promise<any> {
    const response = await fetch(`${API_URL}/api/users/CreateOrUpdateAttribute`, {
        method: "POST",
        headers: {
            "accept": "*/*",
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        throw new Error(`Failed to save user attributes: ${response.status}`);
    }

    return await response.json();
}