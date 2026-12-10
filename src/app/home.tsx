// Expo Router handles navigation between the main app screens.
import { router } from "expo-router";

// React Native components used to build and style the Home screen.
import {
    Pressable,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from "react-native";

// Shared color and layout constants keep the UI consistent
// across the entire application.

import BottomNavigation from "@/components/navigation/BottomNavigation";
import { useHomeStyles } from "@/components/theme/globalStyles";
import useWeightUnits from "@/components/unitLocalization/useWeightUnits";
import { getUserId } from "@/db/userAttributes";
import {
  getMostRecentWeight,
  getWeightHistory,
  type WeightEntry,
} from "@/db/weight_entries";
import {
  getExercisesForWorkout,
  getWorkoutsForDay,
  type WorkoutRow,
} from "@/db/workouts_main";
import { getExerciseSets, type WorkoutSet } from "@/db/workoutSets";
import { useEffect, useState } from "react";


// --------------------------------------------------------------------------

// HomeScreen is the main dashboard users see after completing onboarding.
export default function HomeScreen() {
  const styles = useHomeStyles(); // shared styles from GlobalStyles.ts
  
  // Navigate to the workouts screen.
  const handleWorkouts = () => {
    router.push("/workouts");
  };

  const handleStartTodaysWorkout = () => {
    if (!todaysWorkout) return;

    router.push({
      pathname: "/viewActiveWorkout",
      params: {
        workoutId: String(todaysWorkout.workout_id),
        startImmediately: "true",
      },
    });
  };

  // Navigate to the history screen.
  const handleHistory = () => {
    router.push("/history");
  };


  const [currentWeight, setCurrentWeight] = useState<WeightEntry | null>(null);
  const { unit, fromKg } = useWeightUnits();
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>([]);
  const [todaysWorkout, setTodaysWorkout] = useState<WorkoutRow | null>(null);
  const [todaysExercises, setTodaysExercises] = useState<
    { exercise_id: number; name: string }[]
  >([]);
  const [liftChange, setLiftChange] = useState<number | null>(null);
  const [mostRecentWeight, setMostRecentWeight] = useState<WorkoutSet | null>(
    null,
  );
  const [randomExercise, setRandomExercise] = useState<string | null>(null);
  const [needsWeightLog, setNeedsWeightLog] = useState(false);

  //--------------------------------------------------------------------
  // Pulls values from DB and places into above
  useEffect(() => {
    async function loadHome() {
      try {
        const userId = await getUserId();
        if (userId === null) {
          setCurrentWeight(null);
          setWeightHistory([]);
          setNeedsWeightLog(true);
          console.log("No valid user ID available yet.");
        } else {
          const [history, current] = await Promise.all([
            getWeightHistory(userId),
            getMostRecentWeight(userId),
          ]);
          setWeightHistory(history);
          setCurrentWeight(current);

          if (current) {
            const lastLogged = parseDate(current.entryDate ?? "");
            const today = new Date();
            setNeedsWeightLog(
              !(
                lastLogged.getDate() === today.getDate() &&
                lastLogged.getMonth() === today.getMonth() &&
                lastLogged.getFullYear() === today.getFullYear()
              ),
            );
          } else {
            setNeedsWeightLog(true);
          }
        }

        const todaysWorkouts = await getWorkoutsForDay(new Date().getDay());
        const todayWorkout = todaysWorkouts[0] ?? null;
        setTodaysWorkout(todayWorkout);

        if (!todayWorkout) {
          setTodaysExercises([]);
          setLiftChange(null);
          setMostRecentWeight(null);
          setRandomExercise(null);
          return;
        }

        const exercises = await getExercisesForWorkout(todayWorkout.workout_id);
        setTodaysExercises(
          exercises.map((exercise) => ({
            exercise_id: exercise.exercise_id,
            name: exercise.name,
          })),
        );

        if (exercises.length === 0) {
          setLiftChange(null);
          setMostRecentWeight(null);
          setRandomExercise(null);
          return;
        }

        const selected = exercises[Math.floor(Math.random() * exercises.length)];
        setRandomExercise(selected.name);

        const exerciseSets = await getExerciseSets(selected.exercise_id);
        const oneMonthAgo = new Date();
        oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);

        const setsWithinMonth = exerciseSets.filter(
          (set) =>
            set.completed_at != null &&
            new Date(set.completed_at) >= oneMonthAgo,
        );

        const oldestSet = setsWithinMonth[0] ?? null;
        const latestSet = setsWithinMonth[setsWithinMonth.length - 1] ?? null;

        setMostRecentWeight(latestSet);
        setLiftChange(
          latestSet?.weight_kg != null && oldestSet?.weight_kg != null
            ? latestSet.weight_kg - oldestSet.weight_kg
            : null,
        );
      } catch (error) {
        console.error("Failed to load home data:", error);
      }
    }

    loadHome();
  }, []);
  //--------------------------------------------------------------------
  // Weight widget calculations

  // Calculate the date 7 days ago
  const cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - 7);

  // "2026-10-14" -> local Date
  const parseDate = (raw: string) => {
    const [y, m, d] = raw.split(/[T ]/)[0].split("-").map(Number);
    return new Date(y, m - 1, d);
  };
  
  // Find the most recent weight recorded at least 7 days ago
  const previousWeight = weightHistory
    .filter((entry) => parseDate(entry.entryDate ?? "") <= cutoff)
    .at(-1) ?? null;

  return (
    <View style={styles.screen}>
      {/* Main page content.
          The extra bottom padding prevents content from being hidden
          behind the navigation bar. */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* -------------------------------------------------------------- */}
        {/* Header */}

        <View style={styles.header}>
          <View>
            <Text style={styles.title}>
              Welcome Back
            </Text>
            {/*Today's date*/}
            <Text style={styles.subtitle}>
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </Text>
          </View>
        </View>

        {/* -------------------------------------------------------------- */}
        {/* Today's Workout */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daily Overview</Text>
          
          <View style={styles.rowSection}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>
                  Current Weight
              </Text>

              <Text style={styles.cardMainText}>
                  {currentWeight
                      ? `${fromKg(currentWeight.weightKg)} ${unit}`
                      : "--"}
              </Text>

              <Text style={styles.cardSubtext}>
                {currentWeight && previousWeight
                  ? `${currentWeight.weightKg - previousWeight.weightKg > 0 ? "+" : ""}${fromKg(currentWeight.weightKg - previousWeight.weightKg)} ${unit}`
                  : "--"} this week
              </Text>
          </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>
                {randomExercise ? `${randomExercise}` : "Recent Lift"}
              </Text>

                <Text style={styles.cardMainText}>
                {mostRecentWeight?.weight_kg != null ? `${fromKg(mostRecentWeight.weight_kg)} ${unit}` : "--"}
                </Text>
                <Text style={styles.cardSubtext}>
                  {liftChange !== null
                    ? `${liftChange > 0 ? "+" : ""}${fromKg(liftChange)} ${unit}`
                    : "--"} this month
                </Text>

            </View>
          </View>
          {needsWeightLog && (
              <TouchableOpacity
                  onPress={() => router.push("/history")}
                  activeOpacity={0.7}
              >
                  <Text style={styles.cardSubtext2}>
                      Log Today's Weight
                  </Text>
              </TouchableOpacity>
          )}
        </View>
        

        {/*-------------------------------------------------------------------------------*/}

        <View style={styles.section}>
          <View style={styles.card}>
            {todaysWorkout ? (
              <>
                <Text style={styles.workoutName}>
                  {todaysWorkout.name}
                  {/* {todaysWorkout.start_time} */}
                  {/* {todaysWorkout.estimated_time} */}
                </Text>

                {/* Display each exercise in today's workout plan. */}
                {todaysExercises.length > 0 ? (
                  todaysExercises.map((exercise, index) => (
                    <View key={index}>
                      <Text style={styles.cardText}>
                        {exercise.name}
                      </Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.cardText}>
                    No exercises found for this workout.
                  </Text>
                )}

                <Pressable
                  style={styles.primaryAction}
                  onPress={handleStartTodaysWorkout}
                >
                  <Text style={styles.primaryActionText}>
                    Start Workout
                  </Text>
                </Pressable>
              </>
            ) : (
              <View>
                <Text style={styles.workoutName}>
                  Rest Day
                </Text>

                <Text style={styles.cardText}>
                  No workout planned for today
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* -------------------------------------------------------------- */}
        {/* Quick Actions */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <View style={styles.quickActionRow}>
            {/* Workout shortcut */}
            <Pressable
              style={styles.quickActionCard}
              onPress={handleWorkouts}
            >
              <Text style={styles.quickActionIcon}>🏋️</Text>
              <Text style={styles.quickActionText}>
                Workouts
              </Text>
            </Pressable>

            {/* Progress shortcut */}
            <Pressable
              style={styles.quickActionCard}
              onPress={handleHistory}
            >
              <Text style={styles.quickActionIcon}>📈</Text>
              <Text style={styles.quickActionText}>
                Progress
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* --------------------------------------------------------------------------- */}
      {/* Bottom Navigation */}

      <BottomNavigation />

    </View>
  );
}

