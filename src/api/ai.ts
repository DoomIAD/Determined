
import { Platform } from "react-native";
import type { ImagePickerAsset } from "expo-image-picker";
import { File as ExpoFile } from "expo-file-system";
import * as FileSystem from "expo-file-system/legacy";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export interface AiVideoAnalysisResponse {
  exerciseName: string;
  score: number | null;
  grade: string;
  strengths: string[];
  improvements: string[];
  recommendations: string[];
  confidence: string;
  summary: string;
}

export async function analyzeExerciseVideo(
  video: ImagePickerAsset,
  exerciseName: string
): Promise<AiVideoAnalysisResponse> {
  if (!API_URL) {
    throw new Error("EXPO_PUBLIC_API_URL is not configured.");
  }

  const name = exerciseName.trim();

  if (!name) {
    throw new Error("Please enter an exercise name.");
  }

  const url =
    `${API_URL}/api/ai/analyze-video` +
    `?exerciseName=${encodeURIComponent(name)}`;

  if (Platform.OS === "web") {
    if (!video.file) {
      throw new Error("Unable to access the selected video.");
    }

    const formData = new FormData();
    formData.append(
      "video",
      video.file,
      video.fileName ?? "exercise.mp4"
    );

    const response = await fetch(url, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(
        `Video analysis failed (${response.status}): ${await response.text()}`
      );
    }

    return (await response.json()) as AiVideoAnalysisResponse;
  }

  const file = new ExpoFile(video.uri);

  if (!file.exists) {
    throw new Error("Selected video file could not be found.");
  }

  // Native upload for Android and iOS.
  const response = await FileSystem.uploadAsync(
    url,
    video.uri,
    {
      httpMethod: "POST",
      uploadType: FileSystem.FileSystemUploadType.MULTIPART,
      fieldName: "video",
      mimeType: video.mimeType ?? "video/mp4",
      parameters: {},
    }
  );

  if (response.status < 200 || response.status >= 300) {
    throw new Error(
      `Video analysis failed (${response.status}): ${response.body}`
    );
  }

  return JSON.parse(response.body) as AiVideoAnalysisResponse;
}



export interface ChatHistoryEntry {
  role: "user" | "coach";
  text: string;
}

export interface CoachChatResponse {
  reply: string;
}

export async function sendCoachChatMessage(
  userId: number | undefined,
  userMessage: string,
  chatHistory: ChatHistoryEntry[] = []
): Promise<string> {
  if (userId === undefined || !Number.isFinite(userId) || userId <= 0) {
    throw new Error("UserID is missing.");
  }

  const trimmedMessage = userMessage.trim();
  if (!trimmedMessage) {
    throw new Error("Chat message cannot be empty.");
  }

  const formattedHistory = chatHistory
    .filter((entry) => entry && entry.text?.trim())
    .slice(-10)
    .map((entry) => ({
      role: entry.role,
      text: entry.text.trim(),
    }));

    const endpointUrl = `${API_URL}/api/ai/chat?userId=${encodeURIComponent(userId)}`;

  const response = await fetch(endpointUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: trimmedMessage,
      chatHistory: formattedHistory.length > 0 ? formattedHistory : null,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Coach chat error${response.status}): ${errorText || response.statusText}`
    );
  }

  const data: CoachChatResponse = await response.json();
  return data.reply ?? "";
}
