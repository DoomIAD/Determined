// API endpoints for exercise management

export type ExerciseResponse = {
  exerciseId: number;
  name: string;
  force: string | null;
  level: string | null;
  mechanic: string | null;
  equipment: string | null;
  category: string | null;
  metValue: number | null;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
  images: string[];
};

// Represents Spring Boot's Page<T> response structure
export type PageResponse<T> = {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number; // Current page index (0-based)
  first: boolean;
  last: boolean;
  empty: boolean;
};

export interface GetExercisesParams {
  category?: string;
  search?: string;
  level?: string;
      force?: string;
      mechanic?: string;
      page?: number;
      size?: number;
      sortBy?: string;
      direction?: string;
    }

const API_URL = process.env.EXPO_PUBLIC_API_URL;

/**
 * Fetch exercises with optional filtering by category or search term,
 * alongside pagination and sorting options.
 */
export async function getAllExercises(
  params: GetExercisesParams = {}
): Promise<PageResponse<ExerciseResponse>> {
  if (!API_URL) {
    throw new Error("EXPO_PUBLIC_API_URL is not configured.");
  }

  // Construct query parameters
  const queryParams = new URLSearchParams();

  if (params.category) queryParams.append("category", params.category);
  if (params.search) queryParams.append("search", params.search);
  if (params.level) queryParams.append("level", params.level);
  if (params.force) queryParams.append("force", params.force);
  if (params.mechanic) queryParams.append("mechanic", params.mechanic);
  if (params.page !== undefined) queryParams.append("page", params.page.toString());
  if (params.size !== undefined) queryParams.append("size", params.size.toString());
  if (params.sortBy) queryParams.append("sortBy", params.sortBy);
  if (params.direction) queryParams.append("direction", params.direction);

  const queryString = queryParams.toString();
  const endpoint = `${API_URL}/api/exercises/GetAllExercises${queryString ? `?${queryString}` : ""}`;

  const response = await fetch(endpoint);

  if (!response.ok) {
    throw new Error(`Failed to load exercises: HTTP ${response.status}`);
  }

  return (await response.json()) as PageResponse<ExerciseResponse>;
}

export async function downloadAllExercises(): Promise<ExerciseResponse[]> {
  const allExercises: ExerciseResponse[] = [];

  const pageSize = 100;
  let currentPage = 0;
  let totalPages = 1;

  while (currentPage < totalPages) {
    const response = await getAllExercises({
      page: currentPage,
      size: pageSize,
      sortBy: "name",
      direction: "asc",
    });

    allExercises.push(...response.content);

    totalPages = response.totalPages;
    currentPage++;
  }

  return allExercises;
}