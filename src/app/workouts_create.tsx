// Expo Router is used to move between screens in the app.
import { router, useLocalSearchParams } from "expo-router";
// React Native components used to build this screen.
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  FlatList,
} from "react-native";

import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useState, useEffect } from "react";
import WorkoutDropdown, {
  DropdownOption,
} from "../components/forms/workoutDropdown";
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";
import { createWorkout } from "../db/workouts_create";

import { ExerciseResponse } from "../api/exercise";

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

// --------------------------------------------------------------------------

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
    workoutStyles[index as keyof typeof workoutStyles] ?? workoutStyles.default
  );
}

// Fixed Day Schedules: 0 = Sunday through 6 = Saturday.
const DAYS_OF_WEEK: DropdownOption[] = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
];

// Sequential schedules: 1-based offset from today, matching findDay() on the list screen.
const SEQUENTIAL_DAYS: DropdownOption[] = Array.from({ length: 7 }, (_, i) => ({
  value: i + 1,
  label: `Day ${i + 1}`,
}));

// Icon dropdown options (1-6), previewing the same icons the workout card shows.
const ICON_OPTIONS: DropdownOption[] = [1, 2, 3, 4, 5, 6].map((n) => {
  const icon = makeIcon(n);
  return {
    value: n,
    label: String(n),
    icon: {
      name: icon.workoutIcon,
      color: icon.iconColor,
      backgroundColor: icon.backgroundColor,
    },
  };
});

// Stored in the DB as military time
function formatTimeForDB(date: Date): string {
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}

// Shown to the user in 12hr
function formatTimeForDisplay(date: Date): string {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

// --------------------------------------------------------------------------
// CreateWorkoutScreen lets the user add a workout to a schedule.
export default function CreateWorkoutScreen() {
  // Navigation bar functions
  const handleHome = () => {
    router.push("/home");
  };

  const handleWorkouts = () => {
    router.push("/workouts");
  };

  const handleHistory = () => {
    router.push("/history");
  };

  const handleProfile = () => {
    router.push("/profile");
  };

  const handleCoach = () => {
    router.push("/coach");
  };
  const handleSelectExercises = () => {
    // go to selectExercises screen, passing the current selected exercises as a parameter
    router.push({
      pathname: "/selectExercises",
      params: {
        initialSelected: JSON.stringify(exercises),
      },
    });
  };
  //------------------------------------------------------------
  // Schedule info passed in from the workouts screen
  const params = useLocalSearchParams<{
    scheduleId: string;
    scheduleName: string;
    recurrenceType: string;
    selectedExercises?: string;
  }>();
  const scheduleID = params.scheduleId ? Number(params.scheduleId) : null;
  const scheduleName = params.scheduleName ?? null;
  const isSequential = params.recurrenceType === "1";

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dayOfWeek, setDayOfWeek] = useState<number | null>(null);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [iconId, setIconId] = useState<number | null>(null);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"day" | "icon" | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const canSave =
    title.trim() !== "" &&
    dayOfWeek !== null &&
    startTime !== null &&
    iconId !== null &&
    scheduleID !== null &&
    !isSaving;

  //-------------------------------------------------------------
  // Handlers
  const handleTimeChange = (event: DateTimePickerEvent, selected?: Date) => {
    // Android shows the picker as a dialog that closes itself
    if (Platform.OS === "android") setShowTimePicker(false);
    if (event.type === "set" && selected) setStartTime(selected);
  };

  const handleTimeFieldPress = () => {
    setOpenDropdown(null);
    setShowTimePicker((visible) => !visible);
    if (Platform.OS === "ios" && startTime === null) setStartTime(new Date());
  };

  const handleSaveWorkout = async () => {
    if (
      !canSave ||
      dayOfWeek === null ||
      startTime === null ||
      iconId === null ||
      scheduleID === null
    ) {
      return;
    }

    setIsSaving(true);
    try {
      await createWorkout({
        scheduleID,
        name: title.trim(),
        description: description.trim() || null,
        dayOfWeek,
        startTime: formatTimeForDB(startTime),
        iconId,
      });

      router.back();
    } catch (error) {
      console.error("Failed to create workout:", error);
      setIsSaving(false);
    }
  };

  // revieved selected exercises from the selectExercises screen
  const [exercises, setExercises] = useState<ExerciseResponse[]>([]);
  useEffect(() => {
    const selectedExercisesParam = params.selectedExercises;
    if (!selectedExercisesParam) return;

    try {
      const parsed: ExerciseResponse[] = JSON.parse(selectedExercisesParam);

      // Replace the previous exercise list entirely with the new parsed array
      setExercises(parsed);

      // Clear parameter to avoid re-parsing on subsequent renders
      router.setParams({ selectedExercises: undefined });
    } catch (error) {
      console.error("Failed to parse selected exercises", error);
    }
  }, [params.selectedExercises]);

  const handleDeleteExercise = (id: number) => {
    setExercises((prev) => prev.filter((item) => item.exerciseId !== id));
  };
  const capitalize = (str?: string) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";

  //------------------------------------------------------------

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>New Workout</Text>
          <Text style={styles.subtitle}>
            Creating a workout for {scheduleName}
          </Text>
        </View>
      </View>

      {/* -------------------------------------------------------------- */}
      {/* Form */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.formContent}
      >
        {/* Title */}
        <Text style={styles.fieldLabel}>Title</Text>
        <TextInput
          style={styles.fieldInput}
          placeholder="e.g. Push Day"
          placeholderTextColor={Colors.textSecondary}
          value={title}
          onChangeText={setTitle}
          maxLength={50}
        />

        {/* Description */}
        <Text style={styles.fieldLabel}>Description</Text>
        <TextInput
          style={[styles.fieldInput, styles.descriptionInput]}
          placeholder="Optional"
          placeholderTextColor={Colors.textSecondary}
          value={description}
          onChangeText={setDescription}
          multiline
        />

        {/* Day of week (fixed schedules) or day in cycle (sequential schedules) */}
        <Text style={styles.fieldLabel}>
          {isSequential ? "Day in Cycle" : "Day of the Week"}
        </Text>
        <WorkoutDropdown
          placeholder="Select a day"
          options={isSequential ? SEQUENTIAL_DAYS : DAYS_OF_WEEK}
          value={dayOfWeek}
          isOpen={openDropdown === "day"}
          onToggle={() =>
            setOpenDropdown(openDropdown === "day" ? null : "day")
          }
          onSelect={(value) => {
            setDayOfWeek(value);
            setOpenDropdown(null);
          }}
        />

        {/* Start time */}
        <Text style={styles.fieldLabel}>Start Time</Text>
        <Pressable style={styles.fieldBox} onPress={handleTimeFieldPress}>
          <Text style={startTime ? styles.fieldText : styles.fieldPlaceholder}>
            {startTime ? formatTimeForDisplay(startTime) : "Select a time"}
          </Text>
          <Ionicons
            name="time-outline"
            color={Colors.textSecondary}
            size={22}
          />
        </Pressable>

        {showTimePicker && (
          <DateTimePicker
            value={startTime ?? new Date()}
            mode="time"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={handleTimeChange}
          />
        )}

        {/* Icon (1-6) */}
        <Text style={styles.fieldLabel}>Icon</Text>
        <WorkoutDropdown
          placeholder="Select 1-6"
          options={ICON_OPTIONS}
          value={iconId}
          isOpen={openDropdown === "icon"}
          onToggle={() =>
            setOpenDropdown(openDropdown === "icon" ? null : "icon")
          }
          onSelect={(value) => {
            setIconId(value);
            setOpenDropdown(null);
          }}
        />

        <Text style={styles.fieldLabel}>Select exercises</Text>

        <View>
          <Pressable style={styles.fieldBox} onPress={handleSelectExercises}>
            <Text>Tap to pick exercises</Text>
            <Ionicons
              name="chevron-forward"
              color={Colors.textSecondary}
              size={22}
            />
          </Pressable>
        </View>

<View style={styles.exerciseCountContainer}>
        <Text style={styles.exerciseCountText}>
          {exercises.length} {exercises.length === 1 ? "exercise" : "exercises"}{" "}
          selected
        </Text>
</View>
        <FlatList
          data={exercises}
          scrollEnabled={false}
          contentContainerStyle={styles.exerciseListContainer}
          renderItem={({ item }) => (
            <View style={styles.exerciseItem}>
              {/* Top Row: Name on the left, Trash button on the top right */}
              <View style={styles.exerciseHeader}>
                <Text style={styles.exerciseName}>{item.name}</Text>

                <Pressable
                  style={({ pressed }) => [
                    styles.deleteButton,
                    pressed && styles.deleteButtonPressed,
                  ]}
                  onPress={() => handleDeleteExercise(item.exerciseId)}
                >
                  <Ionicons name="trash-outline" size={18} color="#FF3B30" />
                </Pressable>
              </View>

              {/* Details below the top row */}
              <Text style={styles.exerciseDetails}>
                {[
                  capitalize(item.level ?? undefined),
                  capitalize(item.category ?? undefined),
                ]
                  .filter(Boolean)
                  .join(" • ")}
              </Text>
            </View>
          )}
        />

        {/* Save */}
        <Pressable
          style={[styles.saveButton, !canSave && { opacity: 0.4 }]}
          disabled={!canSave}
          onPress={handleSaveWorkout}
        >
          <Text style={styles.saveButtonText}>Save Workout</Text>
        </Pressable>
      </ScrollView>

      {/* -------------------------------------------------------------- */}
      {/* Bottom Navigation */}
      <View style={styles.bottomNavigation}>
        <Pressable style={styles.navItem} onPress={handleHome}>
          <Text style={styles.navIcon}>⌂</Text>
          <Text style={styles.navText}>Home</Text>
        </Pressable>

        {/* Workouts is the active section. */}
        <Pressable style={styles.navItem} onPress={handleWorkouts}>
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

  // Form
  formContent: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Layout.spacingSm,
    paddingBottom: 140, // leaves room for the bottom navigation
  },

  fieldLabel: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontWeight: "600",
    marginTop: Layout.spacingLg,
    marginBottom: 8,
  },

  fieldInput: {
    minHeight: 56,
    color: Colors.textPrimary,
    fontSize: 17,
    fontWeight: "400",
    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#EAF0F7",
    paddingHorizontal: 17,
  },

  descriptionInput: {
    minHeight: 100,
    paddingTop: 16,
    textAlignVertical: "top",
  },

  fieldBox: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#EAF0F7",
    paddingHorizontal: 17,
  },

  fieldText: {
    color: Colors.textPrimary,
    fontSize: 17,
    fontWeight: "400",
  },

  fieldPlaceholder: {
    color: Colors.textSecondary,
    fontSize: 17,
    fontWeight: "400",
  },

  saveButton: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
    borderRadius: 28,
    marginTop: Layout.spacingXl,

    shadowColor: Colors.primary,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
  },

  // for exercise list
  exerciseListContainer: {
    paddingVertical: 8,
    gap: 5,
  },

  exerciseCountText: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.textSecondary || "#666",
  },

  exerciseCountContainer: {
    alignItems: "flex-end",
  },
  exerciseItem: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e1e8ed",

    // shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,

    elevation: 2,
  },

  exerciseHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  deleteButton: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: "#FFE5E5",
  },
  deleteButtonPressed: {
    opacity: 0.6,
  },
  exerciseDetails: {
    fontSize: 13,
    color: Colors.textSecondary,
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
