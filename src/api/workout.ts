// services/workout.ts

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

export async function createWorkoutApi(workoutData: WorkoutPayload) {
  const response = await fetch(`${API_BASE_URL}/api/workout/AddNewWorkoutWithExercises`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(workoutData),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Error (${response.status}): ${errorText}`);
  }

  return await response.json();
}