// Expo Router handles navigation between the main app screens.
import { router } from "expo-router";

// React Native components used to build and style the Home screen.
import {
    Image,
    Pressable,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from "react-native";

// Shared color and layout constants keep the UI consistent
// across the entire application.

import { useTheme } from "@/components/theme/GetTheme";
import { useHomeStyles } from "@/components/theme/homeThemes";
import useWeightUnits from "@/components/unitLocalization/useWeightUnits";
import { getMostRecentWeight, getWeightHistory, WeightEntry } from "@/db/weight_entries";
import { getActiveSchedule, getExercisesForWorkout, getWorkoutsForSchedule } from "@/db/workouts_main";
import { getExerciseSets } from "@/db/workoutSets";
import { useEffect, useState } from "react";
import { useUser } from "../context/UserContext";


// --------------------------------------------------------------------------

// HomeScreen is the main dashboard users see after completing onboarding.
export default function HomeScreen() {
  const { colors: Colors } = useTheme();

  const styles = useHomeStyles(); // shared styles from GlobalStyles.ts
  
  // Get the account returned by the login endpoint.
  const { user } = useUser();

  // Navigate to the workout section.
  const handlesHome = () => {
    router.push("/home");
  };
  // Navigate to the workouts screen.
  const handleWorkouts = () => {
    router.push("/workouts");
  };
  // Navigate to the AI coaching section.
  const handleCoach = () => {
    router.push("/coach");
  };

  // Navigate to the user profile screen.
  const handleProfile = () => {
    router.push("/profile");
  };

  // Navigate to the history screen.
  const handleHistory = () => {
    router.push("/history");
  };


  const [currentWeight, setCurrentWeight] = useState<WeightEntry | null>(null);
  const { unit, fromKg, toKg } = useWeightUnits();
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>([]);
  const [scheduleRecurrenceType, setScheduleRecurrenceType] = useState<number | null>(null);
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [todaysExercises, setTodaysExercises] = useState<{ name: string; sets_target: number }[]>([]);
  const [liftChange, setLiftChange] = useState<any>(null);
  const [mostRecentWeight, setMostRecentWeight] = useState<any>(null);
  const [randomExercise, setRandomExercise] = useState<any>(null);
  const [needsWeightLog, setNeedsWeightLog] = useState(false);

  //--------------------------------------------------------------------
  // Pulls values from DB and places into above
  useEffect(() => {
    async function loadHistory() {
      // Gets user_id, unless none available
      // const userId = await getUserId();
      const userId = user?.userId;
      if (typeof userId !== "number") {
        console.log("No valid user ID available yet.");
        return;
      }

      //------------------------------------------------------------
      // Weight widget imports

      const history = await getWeightHistory(userId);
      setWeightHistory(history);

      const current = await getMostRecentWeight(userId);
      setCurrentWeight(current);

      if (current) {
        const lastLogged = parseDate(current.entryDate ?? "");
        const today = new Date();
        setNeedsWeightLog(
          !(
            lastLogged.getDate() === today.getDate() &&
            lastLogged.getMonth() === today.getMonth() &&
            lastLogged.getFullYear() === today.getFullYear()
          )
        );
      } else {
        setNeedsWeightLog(true);
      }

      // Workout widget
      const schedule = await getActiveSchedule();
      if (!schedule?.schedule_id) return;

      const recurrence = schedule.recurrence_type ?? null;
      setScheduleRecurrenceType(recurrence);

      const scheduleWorkouts = await getWorkoutsForSchedule(schedule.schedule_id);
      setWorkouts(scheduleWorkouts);

      // Compute today's workout from the fresh data, not stale state
      const today = scheduleWorkouts.find(
        (w) => w.day_of_week != null && daysFromToday(w.day_of_week, recurrence) === 0
      );

      if (!today) {
        setTodaysExercises([]);
        setLiftChange(null);
        setMostRecentWeight(null);
        return;
      }

      const exercises = await getExercisesForWorkout(today.workout_id);
      setTodaysExercises(
        exercises.map((e) => ({ name: e.name, sets_target: e.sets_target }))
      );

      //----------------------------------------------------------
      // Past workout improvement widget imports

      if (exercises.length === 0) {
        setLiftChange(null);
        setMostRecentWeight(null);
        return;
      }

      const selected = exercises[Math.floor(Math.random() * exercises.length)];
      setRandomExercise(selected.name);

      const exerciseSets = await getExerciseSets(selected.exercise_id);

      const oneMonthAgo = new Date();
      oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);

      const setsWithinMonth = exerciseSets.filter(
        (s) => s.completed_at != null && new Date(s.completed_at) >= oneMonthAgo
      );

      const oldestSet = setsWithinMonth[0] ?? null;
      const latestSet = setsWithinMonth[setsWithinMonth.length - 1] ?? null;
      //const latestSet = 500;

      setMostRecentWeight(latestSet);
      setLiftChange(
        latestSet?.weight != null && oldestSet?.weight != null ? latestSet.weight - oldestSet.weight : null
      );
    }

    loadHistory();
  }, [user?.userId]);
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

  // --------------------------------------------------------------------------
  // Workout widget calculations

  //------------------------------------------------------------------------

  // How many days from today a workout falls (0 = today).
  function daysFromToday(
    dayIndex: number,
    recurrenceType: number | null,
  ): number {
    if (recurrenceType == 0 || recurrenceType == null) {
      // Fixed schedule: day_of_week is a real weekday (0 = Sunday).
      return (dayIndex - new Date().getDay() + 7) % 7;
    }
    // Order-based schedule: day_of_week is already an offset from today.
    return dayIndex;
  }

  const todaysWorkout = workouts.find((workout) => {
    return daysFromToday(
      workout.day_of_week,
      scheduleRecurrenceType
    ) === 0;
  });
  //--------------------------------------------------------------------------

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
              Welcome Back{user ? `, ${user.displayName}` : ""}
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
                {mostRecentWeight?.weight != null ? `${fromKg(mostRecentWeight.weight)} ${unit}` : "--"}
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
                  onPress={handleWorkouts}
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
                  No workouts scheduled today
                </Text>
              </View>
            )}
          </View>
        </View>
        {/* -------------------------------------------------------------- */}
        {/* AI Coach */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Form Coach</Text>

          <Pressable
            style={styles.coachCard}
            onPress={handleCoach}
          >
            <View style={styles.coachIconContainer}>
              <Text style={styles.coachIcon}>✨</Text>
            </View>

            <View style={styles.coachContent}>
              <Text style={styles.coachTitle}>
                Analyze Your Form
              </Text>

              <Text style={styles.coachDescription}>
                Get live advice from your AI coach to improve your movement and technique.
              </Text>

              <Text style={styles.coachLink}>
                Open AI Coach →
              </Text>
            </View>
          </Pressable>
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

      <View style={styles.bottomNavigation}>
        <Pressable style={styles.navItem}>
          <Image
          source={require('@/assets/images/house.png')}
          style={styles.activeNavIcon}
          resizeMode="contain"
          />
          <Text style={styles.activeNavText}>Home</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleWorkouts}>
          <Image
          source={require('@/assets/images/dumbbell.png')}
          style={styles.navIcon}
          resizeMode="contain"
          />
          <Text style={styles.navText}>Workouts</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleCoach}>
          <Image
          source={require('@/assets/images/sparkles.png')}
          style={styles.navIcon}
          resizeMode="contain"
          />
          <Text style={styles.navText}>Coach</Text>
        </Pressable>

        {/* History is the currently active screen. */}
        <Pressable style={styles.navItem} onPress={handleHistory}>
          <Image
          source={require('@/assets/images/chart.png')}
          style={styles.navIcon}
          resizeMode="contain"
          />
          <Text style={styles.navText}>History</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleProfile}>
          <Image
          source={require('@/assets/images/user.png')}
          style={styles.navIcon}
          resizeMode="contain"
          />
          <Text style={styles.navText}>Profile</Text>
        </Pressable>
      </View>
    </View>
  );
}

