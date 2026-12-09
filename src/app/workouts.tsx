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
    Modal,
    Pressable,
    Text,
    useWindowDimensions,
    View
} from "react-native";

// Shared design constants used throughout the app.
import BottomNavigation from "@/components/navigation/BottomNavigation";
import { useWorkoutStyles } from "@/components/theme/workoutThemes";
import {
    getAllWorkouts,
    offlineDeleteWorkout,
    type WorkoutRow,
} from "@/db/workouts_main";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useEffect, useState } from "react";

// --------------------------------------------------------------------------
// WorkoutsScreen is the main landing page for workout management.
export default function WorkoutsScreen() {
  const { colors: Colors } = useTheme();
  const styles = useWorkoutStyles();

  //------------------------------------------------------------
  const [workouts, setWorkouts] = useState<WorkoutRow[]>([]);

  // Elipse button state management
  const { height: screenHeight } = useWindowDimensions();
  const [menuWorkoutId, setMenuWorkoutId] = useState<number | null>(null);
  const [menuTop, setMenuTop] = useState(0);

  //------------------------------------------------------------------------

  // Workout day_of_week uses 0 = Sunday through 6 = Saturday.
  function findDay(dayIndex: number | null): string {
    if (dayIndex === null) return "Unscheduled";
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return days[dayIndex] ?? "Unscheduled";
  }

  // Takes the icon index to choose icon, FG, and BG
  function makeIcon(index: number | null) {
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
  function formatTime(time: string | null): string {
    if (!time) return "";
    const [hour, minute] = time.split(":").map(Number);
    const ampm = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minute.toString().padStart(2, "0")} ${ampm}`;
  }

  // How many days from today a workout falls (0 = today).
  function daysFromToday(dayIndex: number): number {
    return (dayIndex - new Date().getDay() + 7) % 7;
  }

  // Converts "HH:MM" to minutes so same-day workouts sort by start time.
  function timeToMinutes(time: string | null): number {
    const [hour, minute] = (time ?? "").split(":").map(Number);
    return (hour || 0) * 60 + (minute || 0);
  }

  //--------------------------------------------------------------------------------------
  // Pulls values from DB and places into above variables
  useEffect(() => {
    let isActive = true;

    async function loadWorkouts() {
      try {
        const workouts = await getAllWorkouts();
        if (isActive) {
          setWorkouts(workouts);
        }
      } catch (error) {
        console.error("Failed to load workouts:", error);
        Alert.alert("Unable to load workouts", "Please try again.");
      }
    }

    void loadWorkouts();

    return () => {
      isActive = false;
    };
  }, []);

  //-------------------------------------------------------------
  const handleWorkoutPress = (workoutId: number) => {
    console.log("Selected workout:", workoutId);
    router.push({
      pathname: "/viewActiveWorkout",
      params: { workoutId: String(workoutId) },
    });
  };

  const handleCreateWorkout = () => {
    router.push("/workouts_create");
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
        dayOfWeek:
          targetWorkout?.day_of_week == null
            ? ""
            : String(targetWorkout.day_of_week),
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
              await offlineDeleteWorkout(id);
              setWorkouts((prev) =>
                prev.filter((workout) => workout.workout_id !== id),
              );
            } catch (error) {
              console.error("Failed to delete workout:", error);
              Alert.alert("Unable to delete workout", "Please try again.");
            }
          },
        },
      ]);
    }, 300);
  };
  //------------------------------------------------------------
  // Prepares the ordering of the workouts based on day and start time
  const sortedWorkouts = [...workouts].sort((a, b) => {
    if (a.day_of_week === null && b.day_of_week !== null) return 1;
    if (a.day_of_week !== null && b.day_of_week === null) return -1;
    if (a.day_of_week !== null && b.day_of_week !== null) {
      const dayDiff = daysFromToday(a.day_of_week) - daysFromToday(b.day_of_week);
      if (dayDiff !== 0) return dayDiff;
    }

    return timeToMinutes(a.start_time) - timeToMinutes(b.start_time);
  });

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Workouts</Text>
          <Text style={styles.subtitle}>Your workouts</Text>
        </View>
      </View>

      {/* Workout cards */}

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
          const day = findDay(item.day_of_week);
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
      <Pressable
        style={styles.newWorkoutButton}
        onPress={handleCreateWorkout}
      >
        <Ionicons name="add" color={Colors.primaryContainer} size={39} />

        <Text style={styles.newWorkoutText}>New Workout</Text>
      </Pressable>

      {/* --------------------------------------------------------------------------- */}
      {/* Bottom Navigation */}
      <BottomNavigation />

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
