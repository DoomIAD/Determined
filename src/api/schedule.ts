const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

export type SchedulePayload = {
    scheduleId?: number;
    userId: number;
    name: string;
    recurrenceType?: number | null;
    isActive: boolean;
};


export async function createScheduleOnline(payload: SchedulePayload): Promise<SchedulePayload> {
    const response = await fetch(`${API_BASE_URL}/api/schedules/CreateSchedule`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "accept": "*/*",
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        const errorBody = await response.text();
        console.error(`Failed to create schedule: ${response.status} | ${errorBody}`);
        throw new Error(`Failed to create schedule: ${response.status}`);
    }

   
    const text = await response.text();
    return text ? JSON.parse(text) : payload;
}


export async function deleteScheduleOnline(scheduleId: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/schedules/DeleteSchedule/schedules/${scheduleId}`, {
        method: "DELETE",
        headers: {
            "accept": "*/*",
        },
    });


    if (!response.ok && response.status !== 404) {
        const errorBody = await response.text();
        console.error(`Error: ${response.status} | ${errorBody}`);
        throw new Error(`Error: ${response.status}`);
    }
}