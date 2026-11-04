import { File } from "expo-file-system";

export interface PoseLandmark {
  id: number;
  x: number;
  y: number;
  z: number;
  visibility: number;
}

export interface PoseDetectionResponse {
  personDetected: boolean;
  landmarks: PoseLandmark[];
}

export type CoachExercise = "squat" | "pushup" | "bicep_curl";

export interface WorkoutAnalysis {
  exercise: string;
  totalRepetitions: number;
  finalPhase: string;
  framesAnalyzed: number;
  framesWithUsableJoints: number;
}

export interface WorkoutSession {
  sessionId: string;
  exercise: string;
  completed: boolean;
  analysis: WorkoutAnalysis;
}

export interface WorkoutFrame {
  timestampSeconds: number;
  personDetected: boolean;
  landmarks: PoseLandmark[];
}

const API_URL = process.env.EXPO_PUBLIC_API_URL;

function getApiUrl(): string {
  if (!API_URL) {
    throw new Error("EXPO_PUBLIC_API_URL is not configured");
  }

  return API_URL.replace(/\/$/, "");
}

async function requestSession(
  path: string,
  method: "GET" | "POST",
  body?: object
): Promise<WorkoutSession> {
  const response = await fetch(
    `${getApiUrl()}/api/live-coach${path}`,
    {
      method,
      headers: body
        ? { "Content-Type": "application/json" }
        : undefined,
      body: body ? JSON.stringify(body) : undefined,
    }
  );

  if (!response.ok) {
    throw new Error(`Workout request failed: HTTP ${response.status}`);
  }

  return (await response.json()) as WorkoutSession;
}

export async function startWorkoutSession(
  exercise: CoachExercise
): Promise<WorkoutSession> {
  return requestSession("/sessions/start", "POST", { exercise });
}

export async function getWorkoutSession(
  sessionId: string
): Promise<WorkoutSession> {
  return requestSession(`/sessions/${sessionId}`, "GET");
}

export async function endWorkoutSession(
  sessionId: string
): Promise<WorkoutSession> {
  return requestSession(`/sessions/${sessionId}/end`, "POST");
}

export async function submitWorkoutFrames(
  sessionId: string,
  frames: WorkoutFrame[]
): Promise<WorkoutSession> {
  return requestSession(
    `/sessions/${sessionId}/frames`,
    "POST",
    { frames }
  );
}

// Preserved for existing snapshot-analysis functionality.
export async function uploadLiveCoachSnapshot(
  imageUri: string
): Promise<PoseDetectionResponse> {
  const imageFile = new File(imageUri);

  const formData = new FormData();

  formData.append(
    "image",
    imageFile,
    "live-coach-snapshot.jpg"
  );

  const response = await fetch(
    `${getApiUrl()}/api/live-coach/analyze`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error(
      `Snapshot upload failed: HTTP ${response.status}`
    );
  }

  return (await response.json()) as PoseDetectionResponse;
}