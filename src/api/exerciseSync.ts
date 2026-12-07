import {
    downloadAllExercises,
} from "./exercise";

import {
    saveExercisesLocally,
} from "@/db/workouts_create";

export async function syncExercisesOnStartup() {
  try {
    console.log("Starting exercise synchronization...");

    const exercises = await downloadAllExercises();

    if (exercises.length === 0) {
      console.log("No exercises found.");
      return;
    }

    await saveExercisesLocally(exercises);

    console.log(
      `Successfully synchronized ${exercises.length} exercises.`
    );

  } catch (error) {
    console.error("Exercise synchronization failed:", error);
  }
}