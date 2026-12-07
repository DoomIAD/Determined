// Expo Router is used to move between screens in the app.
import { useTheme } from "@/components/theme/GetTheme";
import { router } from "expo-router";
// Expo Router is used to move between screens in the app.
// Expo Router is used to move between screens in the app.
// React Native components used to build this screen.
import {
  Alert,
  FlatList,
  GestureResponderEvent,
  Image,
  Modal,
  Pressable,
  Text,
  useWindowDimensions,
  View,
  TouchableOpacity,
} from "react-native";

// Shared design constants used throughout the app.
import { useWorkoutStyles } from "@/components/theme/workoutThemes";
import {
  deleteWorkout,
  getActiveSchedule,
  getWorkoutsForSchedule,
  offlineDeleteWorkout,
} from "@/db/workouts_main";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useEffect, useState } from "react";
import * as Network from "expo-network";
import { deleteWorkoutApi } from "@/api/workout";

// --------------------------------------------------------------------------
// WorkoutsScreen is the main landing page for workout management.
export default function WorkoutsScreen() {
  const { colors: Colors } = useTheme();
  const styles = useWorkoutStyles();
  // Navigation bar functions
  // Navigate to the home page.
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
  const [scheduleRecurrenceType, setScheduleRecurrenceType] = useState<
    number | null
  >(null);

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

  //--------------------------------------------------------------------------------------
  // Pulls values from DB and places into above variables
  useEffect(() => {
    async function loadWorkouts() {
      // If there is an active schedule, load it in
      const schedule = await getActiveSchedule();

      if (!schedule) {
        return;
      }

      // define var first
      const activeId = schedule.schedule_id;
      const activeName = schedule.name;
      const activeRecurrence = schedule.recurrence_type;

      if (activeId) {
        setScheduleID(activeId);
      }

      if (activeName) {
        setScheduleName(activeName);
      }

      if (activeRecurrence != null) {
        setScheduleRecurrenceType(activeRecurrence);
      }

      // If there is an active schedule, load its workouts
      if (schedule.schedule_id) {
        const workouts = await getWorkoutsForSchedule(schedule.schedule_id);
        // console.log(`Loaded workouts for schedule "${schedule.name}":`, schedule);
        setWorkouts(workouts);
      }
    }

    loadWorkouts();
  }, []);

  //-------------------------------------------------------------
  // old handlers
  const handleWorkoutPress = (workoutId: number) => {
    console.log("Selected workout:", workoutId);
    router.push({
      pathname: "/viewActiveWorkout",
      params: { workoutId: String(workoutId) },
    });
  };

  const handleCreateWorkout = () => {
    console.log("Creating new workout for schedule:", scheduleID, scheduleName);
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
  const handleElipsePress = (
    workoutId: number,
    event: GestureResponderEvent,
  ) => {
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

    const targetWorkout = workouts.find((w) => w.workout_id === id);

    router.push({
      pathname: "/workouts_create",
      params: {
        workoutId: String(id),
        scheduleId: String(scheduleID ?? targetWorkout?.schedule_id ?? ""),
        scheduleName: scheduleName ?? "Schedule",
        recurrenceType: String(scheduleRecurrenceType ?? 0),
        dayOfWeek: String(targetWorkout?.day_of_week ?? 0),
      },
    });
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
            try {
              const networkState = await Network.getNetworkStateAsync();
              const isOnline =
                networkState.isConnected && networkState.isInternetReachable;

              if (isOnline) {
                // delete from server first, then delete locally if successful
                await deleteWorkoutApi(id);
                await deleteWorkout(id);

                // Takes it out of the list immediatley
                setWorkouts((prev) => prev.filter((w) => w.workout_id !== id));
              } else {
                console.log("[DeleteWorkout] Offline mode active.");

                // delete locally and mark for sync later
                await offlineDeleteWorkout(id);
                // Takes it out of the list immediatley
                setWorkouts((prev) => prev.filter((w) => w.workout_id !== id));
              }
            } catch (error) {
              console.error(
                "[DeleteWorkout] ERROR CAUGHT: Failed to delete workout online",
                error,
              );

              await offlineDeleteWorkout(id);
              setWorkouts((prev) => prev.filter((w) => w.workout_id !== id));
            }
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
          <Text style={styles.subtitle}>This week's scheduled workouts</Text>
        </View>

        {/* Allows user to switch between created schedules */}
        <Pressable
          style={styles.calendarButton}
          onPress={() => {
            handleSchedulePress();
          }}
        >
          <Ionicons
            name="calendar-outline"
            color={Colors.primaryText}
            size={30}
          />
        </Pressable>
      </View>

      {scheduleName ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{scheduleName}</Text>
        </View>
      ) : null}

      {/* Workout cards */}
      {scheduleID == null ? (
        <View style={styles.emptyScheduleContainer}>
          <Text style={styles.emptyScheduleText}>
            You need to Select a schedule before adding a workout.
          </Text>
          <TouchableOpacity
            style={styles.emptyScheduleButton}
            onPress={() => {
              handleSchedulePress();
            }}
          >
            <Text style={styles.emptyScheduleButtonText}>Select Schedule</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <FlatList
        data={sortedWorkouts}
        keyExtractor={(item) => item.workout_id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        renderItem={({ item }) => {
          const {
            workoutIcon,
            iconColor,
            backgroundColor: iconBackground,
          } = makeIcon(item.icon_id);
          const day = findDay(item.day_of_week ?? 0, scheduleRecurrenceType);
          const formattedStartTime = formatTime(item.start_time);
          return (
            <Pressable
              style={styles.workoutCard}
              onPress={() => handleWorkoutPress(item.workout_id)}
            >
              {/* Day and time */}
              <View style={styles.workoutSchedule}>
                <Text style={styles.dayText}>{day}</Text>

                <Text style={styles.startTimeText}>{formattedStartTime}</Text>
              </View>

              <View style={styles.cardDivider} />

              {/* Workout icon */}
              <View
                style={[
                  styles.workoutIconCircle,
                  { backgroundColor: iconBackground },
                ]}
              >
                <Ionicons name={workoutIcon} color={iconColor} size={29} />
              </View>

              {/* Workout details */}
              <View style={styles.workoutDetails}>
                <Text style={styles.workoutName} numberOfLines={2}>
                  {item.name}
                </Text>

                {item.estimated_time != null ? (
                  <View style={styles.durationRow}>
                    <Ionicons
                      name="time-outline"
                      color={Colors.secondaryText}
                      size={23}
                    />

                    <Text style={styles.durationText}>
                      {item.estimated_time} min
                    </Text>
                  </View>
                ) : null}
              </View>

              {/* More options */}
              <Pressable
                style={styles.moreButton}
                onPress={(e) => handleElipsePress(item.workout_id, e)}
                hitSlop={10}
              >
                <Ionicons
                  name="ellipsis-vertical"
                  color={Colors.secondaryText}
                  size={23}
                />
              </Pressable>
            </Pressable>
          );
        }}
      />

      {/* Create new workouts */}
      {scheduleID == null ? null : (
        <Pressable
          style={styles.newWorkoutButton}
          onPress={handleCreateWorkout}
        >
          <Ionicons name="add" color={Colors.primaryContainer} size={39} />

          <Text style={styles.newWorkoutText}>New Workout</Text>
        </Pressable>
      ) }

      {/* --------------------------------------------------------------------------- */}
      {/* Bottom Navigation */}
      <Text style={styles.newWorkoutText}>test</Text>
      <View style={styles.bottomNavigation}>
        <Pressable style={styles.navItem} onPress={handlesHome}>
          <Image
            source={require("@/assets/images/house.png")}
            style={styles.navIcon}
            resizeMode="contain"
          />
          <Text style={styles.navText}>Home</Text>
        </Pressable>

        <Pressable style={styles.navItem}>
          <Image
            source={require("@/assets/images/dumbbell.png")}
            style={styles.activeNavIcon}
            resizeMode="contain"
          />
          <Text style={styles.activeNavText}>Workouts</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleCoach}>
          <Image
            source={require("@/assets/images/sparkles.png")}
            style={styles.navIcon}
            resizeMode="contain"
          />
          <Text style={styles.navText}>Coach</Text>
        </Pressable>

        {/* History is the currently active screen. */}
        <Pressable style={styles.navItem} onPress={handleHistory}>
          <Image
            source={require("@/assets/images/chart.png")}
            style={styles.navIcon}
            resizeMode="contain"
          />
          <Text style={styles.navText}>History</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleProfile}>
          <Image
            source={require("@/assets/images/user.png")}
            style={styles.navIcon}
            resizeMode="contain"
          />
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
              <Ionicons
                name="create-outline"
                size={20}
                color={Colors.primaryText}
              />
              <Text style={styles.menuText}>Edit</Text>
            </Pressable>

            <View style={styles.menuDivider} />

            <Pressable style={styles.menuItem} onPress={handleDeleteWorkout}>
              <Ionicons name="trash-outline" size={20} color={Colors.error} />
              <Text style={[styles.menuText, { color: Colors.error }]}>
                Delete
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
