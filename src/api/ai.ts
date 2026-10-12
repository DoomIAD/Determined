
const API_BASE_URL = "http://localhost:8080/api/ai";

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
  file: File,
  exerciseName: string
): Promise<AiVideoAnalysisResponse> {
  const formData = new FormData();

  formData.append("video", file);
  formData.append("exerciseName", exerciseName.trim());

  const response = await fetch(`${API_BASE_URL}/analyze-video`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Video analysis failed (${response.status}): ${errorText}`
    );
  }

  return (await response.json()) as AiVideoAnalysisResponse;
}
