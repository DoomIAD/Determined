// Expo Router handles navigation between the main app screens.
import { router } from "expo-router";

// React Native components used to build and style the Home screen.
import {
    Image,
    Pressable,
    ScrollView,
    Text,
    View
} from "react-native";

// Shared color and layout constants keep the UI consistent
// across the entire application.

import { useTheme } from "@/components/theme/GetTheme";
import { useHomeStyles } from "@/components/theme/homeThemes";
import useWeightUnits from "@/components/unitLocalization/useWeightUnits";
import { getMostRecentWeight, getWeightHistory, WeightEntry } from "@/db/weight_entries";
import { getActiveSchedule, getExercisesForWorkout, getWorkoutsForSchedule } from "@/db/workouts_main";
import { getExerciseSets, PastExercise } from "@/db/workoutSets";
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
  const [pastExercises, setPastExercises] = useState<PastExercise[]>([]);
  const [scheduleRecurrenceType, setScheduleRecurrenceType] = useState<number | null>(null);
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [todaysExercises, setTodaysExercises] = useState<{ name: string; sets_target: number }[]>([]);
  const [liftChange, setLiftChange] = useState<any>(null);
  const [mostRecentWeight, setMostRecentWeight] = useState<any>(null);
  const [randomExercise, setRandomExercise] = useState<any>(null);

//--------------------------------------------------------------------
  // Pulls values from DB and places into above
  useEffect(() => {
  // Retrieve all initial history, weight, workout, and activity data from the database.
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

          // Load the most recent weight for the current-weight display.
          const current = await getMostRecentWeight(userId);
          setCurrentWeight(current);

          //----------------------------------------------------------
          // Workout widget imports
          const schedule = await getActiveSchedule();

          if (!schedule) {
            return;
          }

          // If there is an active schedule, load its workouts

          if (schedule.recurrence_type != null) {
            setScheduleRecurrenceType(schedule.recurrence_type);
          }

          if (schedule.schedule_id) {
            const workouts = await getWorkoutsForSchedule(schedule.schedule_id);
            setWorkouts(workouts);
          }

          if (workouts.length > 0) {
            const exercises = await getExercisesForWorkout(todaysWorkout.workout_id);
            const exerciseMap = exercises.map((exercise) => ({
              name: exercise.name,
              sets_target: exercise.sets_target,
            }));
            setTodaysExercises(exerciseMap);
          }

          //----------------------------------------------------------
          // Past workout improvement widget imports

          if (todaysWorkout) {
              const exercises = await getExercisesForWorkout(
                  todaysWorkout.workout_id
              );

              if (exercises.length > 0) {
                  // Randomly select an exercise.
                  const randomIndex = Math.floor(
                      Math.random() * exercises.length
                  );

                  const selectedExercise = exercises[randomIndex];

                  const exerciseId = selectedExercise.exercise_id;
                  setRandomExercise(selectedExercise.name);

                  // Retrieve all recorded sets for the selected exercise.
                  const exerciseSets = await getExerciseSets(exerciseId);

                  // Calculate date 30 days ago.
                  const oneMonthAgo = new Date();
                  oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);

                  // Filter sets recorded within the last 30 days.
                  const setsWithinMonth = exerciseSets.filter((set) => {
                      const completedAt = new Date(set.completed_at);
                      return completedAt >= oneMonthAgo;
                  });

                  // Oldest recorded weight within the last 30 days.
                  const oldestWeight = setsWithinMonth.length > 0
                      ? setsWithinMonth[0]
                      : null;

                  // Most recently recorded weight.
                  const mostRecentWeight = exerciseSets.length > 0
                      ? exerciseSets[exerciseSets.length - 1]
                      : null;

                  // Calculate the change in lift weight.
                  const liftChange = mostRecentWeight && oldestWeight
                      ? mostRecentWeight.weightKg - oldestWeight.weightKg
                      : null;

                  setLiftChange(liftChange);
              } else {
                  setLiftChange(null);
              }
          } else {
              setLiftChange(null);
          }

      }

      loadHistory();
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
              Welcome Back,{user ? `, ${user.displayName}` : ""}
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
                {currentWeight ? `${fromKg(currentWeight.weightKg)} ${unit}` : "--"}  
              </Text>
              <Text style={styles.cardSubtext}>
                {liftChange !== null ? `${fromKg(liftChange)} ${unit}` : "--"} this week
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>
                {randomExercise ? `Recent ${randomExercise} Lift` : "Recent Lift"}
              </Text>

                <Text style={styles.cardMainText}>
                {mostRecentWeight ? `${fromKg(mostRecentWeight.weightKg)} ${unit}` : "--"}
                </Text>
                <Text style={styles.cardSubtext}>
                {liftChange !== null ? `${fromKg(liftChange)} ${unit}` : "--"} this month
                </Text>

            </View>
          </View>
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
                      <Text>{exercise.name}</Text>
                      <Text>{exercise.sets_target} Sets</Text>
                    </View>
                  ))
                ) : (
                  <Text>No exercises found for this workout.</Text>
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

                <Text>
                  No workout is scheduled for today. Enjoy your rest!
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

