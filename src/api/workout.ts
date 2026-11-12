// db/workout.ts

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

export interface WorkoutPayload {
  userId: number;
  scheduleId: number;
  name: string;
  description?: string | null;
  dayOfWeek?: number;
  startTime?: string; 
  iconId?: number;
  exerciseIds: number[];
}
// create a new workout with exercises
export async function createWorkoutApi(workoutData: WorkoutPayload, token?: string) {
  const targetUrl = `${API_BASE_URL}/api/workout/AddNewWorkoutWithExercises`;

  console.log("----------------------------------------");
  console.log("🌐 [API DEBUG] Attempting Workout POST");
  console.log("🔗 URL:", targetUrl);
  console.log("📦 Payload Sent:", JSON.stringify(workoutData, null, 2));
  console.log("----------------------------------------");

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    const response = await fetch(targetUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(workoutData),
    });

    console.log("📥 [API DEBUG] Response Status:", response.status, response.statusText);

    const responseText = await response.text();
    console.log("📥 [API DEBUG] Response Body:", responseText);

    if (!response.ok) {
      throw new Error(`API Error (${response.status}): ${responseText}`);
    }

    // Parse back to JSON if response isn't empty
    return responseText ? JSON.parse(responseText) : {};
  } catch (error) {
    console.error("❌ [API DEBUG] Fetch or Network Exception:", error);
    throw error;
  }
}
// delete workout
export async function deleteWorkoutApi(workoutServerId: number | string) {
  const targetUrl = `${API_BASE_URL}/api/workout/DeleteWorkout/workouts/${workoutServerId}`;


  try {
    const headers: Record<string, string> = {
      "accept": "*/*",
    };

    const response = await fetch(targetUrl, {
      method: "DELETE",
      headers,
    });

    const responseText = await response.text();


    if (!response.ok && response.status !== 404) {
      throw new Error(`API Error (${response.status}): ${responseText}`);
    }

    return responseText ? JSON.parse(responseText) : {};
  } catch (error) {
    console.error("Error:", error);
    throw error;
  }
}


export type AddWorkoutSetPayload = {
  workoutId: number;
  exerciseId: number;
  reps: number;
  weight: number;
};

// add set to workout exercise
export async function addNewSetToWorkoutExercise(payload: AddWorkoutSetPayload): Promise<any> {
  if (!API_BASE_URL) {
    throw new Error("EXPO_PUBLIC_API_URL is not configured.");
  }

  const response = await fetch(`${API_BASE_URL}/api/workout/AddNewSetToWorkoutExercise`, {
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

// Schedule-related types
export type SchedulePayload = {
  scheduleId?: number;
  userId: number;
  name: string;
  recurrenceType: number;
  isActive: boolean;
};

export type ScheduleResponse = {
  scheduleId: number;
  userId: number;
  name: string;
  recurrenceType: number;
  isActive: boolean;
};

// create a new schedule helper function
export async function createScheduleApi(payload: Omit<SchedulePayload, "scheduleId">): Promise<ScheduleResponse> {
  const response = await fetch(`${API_BASE_URL}/api/workout/CreateSchedule`, {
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

// edit an existing schedule helper function
export async function editScheduleApi(payload: SchedulePayload): Promise<ScheduleResponse> {
  const response = await fetch(`${API_BASE_URL}/api/workout/EditSchedule`, {
    method: "PUT",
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

// delete a schedule helper function
export async function deleteScheduleApi(scheduleId: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/workout/DeleteSchedule/${scheduleId}`, {
    method: "DELETE",
    headers: {
      "accept": "*/*",
    },
  });

  if (!response.ok && response.status !== 404) {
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
}