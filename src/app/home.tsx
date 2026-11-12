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
import { getPastExercises, PastExercise } from "@/db/workoutSets";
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

          // Load all recorded weights for the weight chart.
          const history = await getWeightHistory(userId);
          setWeightHistory(history);

          // Load the most recent weight for the current-weight display.
          const current = await getMostRecentWeight(userId);
          setCurrentWeight(current);

          // Load the ten most recent exercises.
          const exercises = await getPastExercises(10);
          setPastExercises(exercises);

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

  // Take the day index and recurrence type to determine the correct day label.
  // reccurance=0 is fixed; recurrence=1 is based on an order rather than day
  function findDay(dayIndex: number, reccuranceType: number | null): string {
    const dayOfWeek = new Date().getDay();
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    if (reccuranceType == 0 || reccuranceType == null) {
      return days[dayIndex];
    } else {
      // Day 1 = today, day 2 = tomorrow, etc.
      return days[(dayOfWeek + dayIndex - 1 + 7) % 7];
    }
  }

  // Takes the icon index to choose icon, FG, and BG
  function makeIcon(index: number) {
    const workoutStyles = {
      1: {
        workoutIcon: "bicycle-outline",
        iconColor: "#E67E22",
        backgroundColor: "#FDF0E3",
      },
      2: {
        workoutIcon: "barbell-outline",
        iconColor: "#3498DB",
        backgroundColor: "#E8F4FD",
      },
      3: {
        workoutIcon: "walk-outline",
        iconColor: "#27AE60",
        backgroundColor: "#E8F8EF",
      },
      4: {
        workoutIcon: "body-outline",
        iconColor: "#9B59B6",
        backgroundColor: "#F3E8F9",
      },
      5: {
        workoutIcon: "fitness-outline",
        iconColor: "#E74C3C",
        backgroundColor: "#FDECEA",
      },
      6: {
        workoutIcon: "water-outline",
        iconColor: "#16A6B6",
        backgroundColor: "#E5F7FA",
      },
      default: {
        workoutIcon: "fitness-outline",
        iconColor: "#808080",
        backgroundColor: "#F0F0F0",
      },
    } as const;
    return (
      workoutStyles[index as keyof typeof workoutStyles] ??
      workoutStyles.default
    );
  }

  // Formats from military time to 12hr time
  function formatTime(time: string): string {
    if (!time) return "";
    const [hour, minute] = time.split(":").map(Number);
    const ampm = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minute.toString().padStart(2, "0")} ${ampm}`;
  }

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

  // Converts "HH:MM" to minutes so same-day workouts sort by start time.
  function timeToMinutes(time: string): number {
    const [hour, minute] = (time ?? "").split(":").map(Number);
    return (hour || 0) * 60 + (minute || 0);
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
                {previousWeight ? `${fromKg(currentWeight.weightKg - previousWeight.weightKg)} ${unit}` : "--"} this week
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>
                Bench Press
              </Text>

                <Text style={styles.cardMainText}>
                190 lbs
                </Text>
                <Text style={styles.cardSubtext}>
                + 20 lbs this month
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

