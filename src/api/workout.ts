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
