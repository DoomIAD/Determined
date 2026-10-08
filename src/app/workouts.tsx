// Expo Router is used to move between screens in the app.
import { Icon, router } from "expo-router";

// React Native components used to build this screen.
import {
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View
} from "react-native";

// Shared design constants used throughout the app.
import { getActiveSchedule, getWorkoutsForSchedule } from "@/db/workouts_main";
import { useEffect, useState } from "react";
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

// --------------------------------------------------------------------------

// WorkoutsScreen is the main landing page for workout management.
export default function WorkoutsScreen() {
  // Navigation bar functions
  // Navigate to the home page.
  const handleHome = () => {
    router.push("/home");
  };
  // Navigate to the workout section.
  const handleWorkouts = () => {
    router.push("/workouts");
  };

  // Navigate to workout history and progress.
  const handleHistory = () => {
    router.push("/history");
  };

  // Navigate to the user profile screen.
  const handleProfile = () => {
    router.push("/profile");
  };

    // Navigate to the AI Coach screen
  const handleCoach = () => {
    router.push("/coach");
  };
  //------------------------------------------------------------  
  /* 
  CREATE TABLE IF NOT EXISTS schedules (
    schedule_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,

    name TEXT NOT NULL,
    recurrence_type INTEGER,
    is_active INTEGER NOT NULL DEFAULT 1,
  );

  CREATE TABLE IF NOT EXISTS workouts (
    workout_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    schedule_id INTEGER,
    
    name TEXT NOT NULL,
    description TEXT,

    day_of_week INTEGER,
    start_time TEXT,
    estimated_time INTEGER,
    icon_id INTEGER,

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  );
  */
  const [scheduleID, setScheduleID] = useState<number | null>(null);
  const [scheduleName, setScheduleName] = useState<string | null>(null);
  const [scheduleRecurrenceType, setScheduleRecurrenceType] = useState<number | null>(null);

  const [workouts, setWorkouts] = useState<any[]>([]);

  const workoutIcons = {
    1: "bicycle-outline",
    2: "barbell-outline",
    3: "walk",
    4: "accessibility-outline",
  } as const;

  //--------------------------------------------------------------------------------------
  // Pulls values from DB and places into above variables
  useEffect(() => {
    async function loadWorkouts() {

      // If there is an active schedule, load it in
      const schedule = await getActiveSchedule();

      if (!schedule) {
        return;
      }

      if (schedule.schedule_id) {
        setScheduleID(schedule.schedule_id);
      }

      if (schedule.name) {
        setScheduleName(schedule.name);
      }

      if (schedule.recurrence_type) {
        setScheduleRecurrenceType(schedule.recurrence_type);
      }

      // If there is an active schedule, load its workouts
      if (schedule.schedule_id) {
        const workouts = await getWorkoutsForSchedule(schedule.schedule_id);
        setWorkouts(workouts);
      }
    }

    loadWorkouts();
  }, []);

  //-------------------------------------------------------------
  // old handlers
  const handleWorkoutPress = (workoutId: number) => {
    console.log("Selected workout:", workoutId);
  };

  const handleCreateWorkout = () => {
    console.log("Create workout selected");
  };
  //------------------------------------------------------------

  return (
  <View style={styles.screen}>

    <View style={styles.header}>
      <View>
        <Text style={styles.title}>Workouts</Text>

        <Text style={styles.subtitle}>
          This week's scheduled workouts
        </Text>
      </View>
    </View>

    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        {scheduleName}
      </Text>
    </View>

    {/* Goes through the workouts in the active schedule and makes them into pretty panels */}
    <FlatList
      data={workouts}
      keyExtractor={(item) => item.workout_id.toString()}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => handleWorkoutPress(item.workout_id)}
        >
          <View>
            <Text style={styles.buttonTextTitle}>
              {item.day_of_week}
            </Text>

            <Text style={styles.buttonTextTitle}>
              {item.start_time}
            </Text>
          </View>

          <View>
            <Icon
              name={workoutIcons[item.icon_id as keyof typeof workoutIcons]}
              type="ionicon"
              color={Colors.textPrimary}
              size={20}
            />
          </View>

          <View>
            <Text style={styles.buttonTextTitle}>
              {item.name}
            </Text>

            <View>
              <Icon
                name="time-outline"
                type="ionicon"
                color={Colors.textPrimary}
                size={20}
              />

              <Text style={styles.buttonTextSubtitle}>
                {item.estimated_time}
              </Text>
            </View>
          </View>

          <View>
            <Icon
              name="ellipsis-vertical-outline"
              type="ionicon"
              color={Colors.textPrimary}
              size={20}
            />
          </View>
        </Pressable>
      )}
    />

      
      {/* -------------------------------------------------------------- */}
      {/* Bottom Navigation */}

      <View style={styles.bottomNavigation}>
        {/* Home is the currently active screen. */}

        <Pressable style={styles.navItem} onPress={handleHome}>
          <Text style={styles.navIcon}>⌂</Text>
          <Text style={styles.navText}>Home</Text>
        </Pressable>

        <Pressable style={styles.navItem}>
          <Text style={styles.activeNavIcon}>🏋️</Text>
          <Text style={styles.activeNavText}>Workouts</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleCoach}>
          <Text style={styles.navIcon}>✨</Text>
          <Text style={styles.navText}>Coach</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleHistory}>
          <Text style={styles.navIcon}>📊</Text>
          <Text style={styles.navText}>History</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleProfile}>
          <Text style={styles.navIcon}>👤</Text>
          <Text style={styles.navText}>Profile</Text>
        </Pressable>
      </View>
    </View>
  );
}

// Screen-specific styles.
const styles = StyleSheet.create({
  // Main screen container.
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // Header section.
  header: {
    marginBottom: Layout.spacingLg,
  },

  title: {
    color: Colors.textPrimary,
    fontSize: 32,
    fontWeight: "700",
    marginBottom: Layout.spacingSm,
  },

  subtitle: {
    color: Colors.textSecondary,
    fontSize: 16,
  },

  // Schedule section.
  section: {
    marginBottom: Layout.spacingXl,
  },

  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: Layout.spacingMd,
  },

  // FlatList content.
  scrollContent: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Layout.spacingXl,
    paddingBottom: Layout.spacingXl,
  },

  // Workout text.
  buttonTextTitle: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },

  buttonTextSubtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
  },

  // Bottom navigation.
  bottomNavigation: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,

    flexDirection: "row",
    justifyContent: "space-around",

    backgroundColor: Colors.background,

    borderTopWidth: 1,
    borderTopColor: Colors.border,

    paddingTop: 10,
    paddingBottom: 18,
  },

  navItem: {
    alignItems: "center",
    minWidth: 55,
  },

  navIcon: {
    fontSize: 20,
    marginBottom: 4,
  },

  navText: {
    color: Colors.textSecondary,
    fontSize: 11,
  },

  activeNavIcon: {
    color: Colors.primary,
    fontSize: 24,
    marginBottom: 2,
  },

  activeNavText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "700",
  },
});