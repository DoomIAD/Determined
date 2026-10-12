// Expo Router is used to move between screens in the app.
import { router } from "expo-router";
// Expo Router is used to move between screens in the app.
// Expo Router is used to move between screens in the app.
// React Native components used to build this screen.
import {
    Alert,
    FlatList,
    GestureResponderEvent,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    useWindowDimensions,
    View
} from "react-native";

// Shared design constants used throughout the app.
import { deleteWorkout, getActiveSchedule, getWorkoutsForSchedule } from "@/db/workouts_main";
import { Ionicons } from "@react-native-vector-icons/ionicons";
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
  // Schedule and workout state management
  const [scheduleID, setScheduleID] = useState<number | null>(null);
  const [scheduleName, setScheduleName] = useState<string | null>(null);
  const [scheduleRecurrenceType, setScheduleRecurrenceType] = useState<number | null>(null);

  const [workouts, setWorkouts] = useState<any[]>([]);

  // Elipse button state management
  const { height: screenHeight } = useWindowDimensions();
  const [menuWorkoutId, setMenuWorkoutId] = useState<number | null>(null);
  const [menuTop, setMenuTop] = useState(0);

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
      }
    } as const;
    return workoutStyles[index as keyof typeof workoutStyles] ?? workoutStyles.default;
  };

  // Formats from military time to 12hr time
  function formatTime(time: string): string {
    const [hour, minute] = time.split(":").map(Number);
    const ampm = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minute.toString().padStart(2, "0")} ${ampm}`;
  }

  // How many days from today a workout falls (0 = today).
  function daysFromToday(dayIndex: number, recurrenceType: number | null): number {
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

      if (schedule.recurrence_type != null) {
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
    if (scheduleID === null || scheduleName === null) return;

    router.push({
      pathname: "/workouts_create",
      params: {
        scheduleId: String(scheduleID),
        scheduleName,
        recurrenceType: String(scheduleRecurrenceType ?? 0),
      },
    });
  };

  const handleSchedulePress = () => {
    router.push("/workouts_schedules");
  };

  // Handles the press on the ellipsis menu for a workout
  const handleElipsePress = (workoutId: number, event: GestureResponderEvent) => {
    setMenuTop(Math.min(event.nativeEvent.pageY, screenHeight - 140));
    setMenuWorkoutId(workoutId);
  };

  // Closes the workout options menu
  const closeMenu = () => setMenuWorkoutId(null);

  // navigates user to the workout edit screen
  const handleEditWorkout = () => {
    if (menuWorkoutId === null) return;
    const id = menuWorkoutId;
    closeMenu();
    //router.push({ pathname: "/workouts_edit", params: { workoutId: id } });
    console.log("Editing workout:", id);
  };

  // Handles the deletion of a workout with confirmation alert
  const handleDeleteWorkout = () => {
    if (menuWorkoutId === null) return;
    const id = menuWorkoutId;
    closeMenu();

    setTimeout(() => {
      Alert.alert("Delete workout", "This can't be undone.", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            // Deletes selected workout from the database
            await deleteWorkout(id);
            // Takes it out of the list immediatley
            setWorkouts((prev) => prev.filter((w) => w.workout_id !== id));
          },
        },
      ]);
    }, 300);
  };
  //------------------------------------------------------------
  // Prepares the ordering of the workouts based on day and start time
  const sortedWorkouts = [...workouts].sort((a, b) => {
    const dayDiff =
      daysFromToday(a.day_of_week ?? 0, scheduleRecurrenceType) -
      daysFromToday(b.day_of_week ?? 0, scheduleRecurrenceType);

    if (dayDiff !== 0) return dayDiff;
    return timeToMinutes(a.start_time) - timeToMinutes(b.start_time);
  });

return (
  <View style={styles.screen}>
    {/* Header */}
    <View style={styles.header}>
      <View>
        <Text style={styles.title}>Workouts</Text>
        <Text style={styles.subtitle}>
          This week's scheduled workouts
        </Text>
      </View>

      {/* Allows user to switch between created schedules */}
      <Pressable
        style={styles.calendarButton}
        onPress={() => {
          handleSchedulePress()
        }}
      >
        <Ionicons
          name="calendar-outline"
          color="#172B49"
          size={30}
        />
      </Pressable>
    </View>

    {scheduleName ? (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {scheduleName}
        </Text>
      </View>
    ) : null}

    {/* Workout cards */}
    <FlatList
      data={sortedWorkouts}
      keyExtractor={(item) => item.workout_id.toString()}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      renderItem={({ item }) => {
        const { workoutIcon, iconColor, backgroundColor: iconBackground } = makeIcon(item.icon_id);
        const day = findDay(item.day_of_week ?? 0, scheduleRecurrenceType);
        const formattedStartTime = formatTime(item.start_time);
        return (
          <Pressable
            style={styles.workoutCard}
            onPress={() =>
              handleWorkoutPress(item.workout_id)
            }
          >
            {/* Day and time */}
            <View style={styles.workoutSchedule}>
              <Text style={styles.dayText}>
                {day}
              </Text>

              <Text style={styles.startTimeText}>
                {formattedStartTime}
              </Text>
            </View>

            <View style={styles.cardDivider} />

            {/* Workout icon */}
            <View
              style={[
                styles.workoutIconCircle,
                { backgroundColor: iconBackground },
              ]}
              >
              <Ionicons
                name={workoutIcon}
                color={iconColor}
                size={29}
              />
            </View>

            {/* Workout details */}
            <View style={styles.workoutDetails}>
              <Text
                style={styles.workoutName}
                numberOfLines={2}
              >
                {item.name}
              </Text>

              <View style={styles.durationRow}>
                <Ionicons
                  name="time-outline"
                  color="#71819A"
                  size={23}
                />

                <Text style={styles.durationText}>
                  {item.estimated_time} min
                </Text>
              </View>
            </View>

            {/* More options */}
            <Pressable
              style={styles.moreButton}
              onPress={(e) => handleElipsePress(item.workout_id, e)}
              hitSlop={10}
            >
              <Ionicons
                name="ellipsis-vertical"
                color="#5B6D87"
                size={23}
              />
            </Pressable>
          </Pressable>
        );
      }}
    />

    {/* Create new worouts */}
    <Pressable
      style={styles.newWorkoutButton}
      onPress={handleCreateWorkout}
    >
      <Ionicons
        name="add"
        color="#FFFFFF"
        size={39}
      />

      <Text style={styles.newWorkoutText}>
        New Workout
      </Text>
    </Pressable>

      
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

      {/* -------------------------------------------------------------- */}
      {/* Modals */}

      {/* Workout Options Menu Modal */}
      <Modal
        visible={menuWorkoutId !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeMenu}
      >
        <Pressable style={styles.menuBackdrop} onPress={closeMenu}>
          <View style={[styles.menu, { top: menuTop }]}>
            <Pressable style={styles.menuItem} onPress={handleEditWorkout}>
              <Ionicons name="create-outline" size={20} color={Colors.textPrimary} />
              <Text style={styles.menuText}>Edit</Text>
            </Pressable>

            <View style={styles.menuDivider} />

            <Pressable style={styles.menuItem} onPress={handleDeleteWorkout}>
              <Ionicons name="trash-outline" size={20} color="#D64545" />
              <Text style={[styles.menuText, { color: "#D64545" }]}>Delete</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

// Screen-specific styles.
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: Layout.spacingLg,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: Layout.screenPadding,
    marginTop: Layout.spacingXl,
    marginBottom: Layout.spacingXl,
    paddingTop: 20,
  },

  title: {
    color: Colors.textPrimary,
    fontSize: 38,
    fontWeight: "800",
    letterSpacing: -1.2,
    marginBottom: Layout.spacingSm,
  },

  subtitle: {
    color: Colors.textSecondary,
    fontSize: 19,
    fontWeight: "400",
  },

  calendarButton: {
    paddingTop: 0,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },

  section: {
    marginHorizontal: Layout.screenPadding,
    marginBottom: Layout.spacingMd,
  },

  sectionTitle: {
    color: Colors.textSecondary,
    fontSize: 20,
    fontWeight: "600",
    marginBottom: Layout.spacingSm,
  },

  scrollContent: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Layout.spacingSm,
    paddingBottom: 140,
  },

  workoutCard: {
    minHeight: 158,
    flexDirection: "row",
    alignItems: "center",

    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#EAF0F7",

    paddingVertical: 22,
    paddingHorizontal: 17,
    marginBottom: 24,

    shadowColor: "#243B59",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.05,
    shadowRadius: 9,
    elevation: 2,
  },

  workoutSchedule: {
    width: 96,              
    alignSelf: "stretch",
    justifyContent: "center",
    paddingRight: 8,       
  },

  dayText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 15,
  },

  startTimeText: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: -0.5,
  },

  cardDivider: {
    width: 1,
    alignSelf: "stretch",
    backgroundColor: "#E2E9F2",
    marginRight: 16,
  },

  // Workout category icon.
  workoutIconCircle: {
    width: 63,
    height: 63,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 17,
    flexShrink: 0,
  },

  // Workout details container.
  workoutDetails: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
    paddingRight: 24,
  },

  // Workout name.
  workoutName: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.4,
    lineHeight: 26,
  },

  // Workout duration row.
  durationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    gap: 9,
  },

  durationText: {
    color: Colors.textSecondary,
    fontSize: 17,
    fontWeight: "400",
  },

  // Three-dot action button.
  moreButton: {
    position: "absolute",
    top: 12,
    right: 10,
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },

  // New Workout button.
  newWorkoutButton: {
    position: "absolute",
    right: Layout.screenPadding,
    bottom: 100,

    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    backgroundColor: Colors.primary,
    borderRadius: 28,

    paddingHorizontal: 18,

    shadowColor: Colors.primary,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },

  newWorkoutText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
    marginLeft: 13,
  },

  // Workout text styles retained for compatibility.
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

  // Ellipsis menu.
  menuBackdrop: {
    flex: 1,
  },

  menu: {
    position: "absolute",
    right: Layout.screenPadding + 10,
    minWidth: 150,
    backgroundColor: Colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EAF0F7",

    shadowColor: "#243B59",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },

  menuText: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: "500",
  },

  menuDivider: {
    height: 1,
    backgroundColor: "#E2E9F2",
  },
});