// Expo Router is used to move between screens in the app.
import { useTheme } from "@/components/theme/GetTheme";
import { router, useLocalSearchParams } from "expo-router";
// React Native components used to build this screen.
import {
    FlatList,
    Image,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";

import {
    getExercisesForWorkout,
    getWorkoutById,
    updateWorkout,
} from "@/db/workouts_main";
import DateTimePicker, {
    DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useEffect, useState } from "react";
import WorkoutDropdown, {
    DropdownOption,
} from "../components/forms/workoutDropdown";
import { createWorkout } from "../db/workouts_create";

import { createWorkoutApi, updateWorkoutApi } from "@/api/workout";
import { useWorkoutStyles } from "@/components/theme/workoutThemes";
import { useUser } from "@/context/UserContext";
import * as Network from "expo-network";
import { ExerciseResponse } from "../api/exercise";
import { dbPromise } from "../db/database";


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
  const { user } = useUser();
  const userId = user?.userId;
  const { colors: Colors } = useTheme();
  const styles = useWorkoutStyles();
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
        selectedExercises: JSON.stringify(exercises),
      },
    });
  };
  //------------------------------------------------------------
  // Schedule info passed in from the workouts screen
  const params = useLocalSearchParams<{
    workoutId?: string;
    scheduleId: string;
    scheduleName: string;
    recurrenceType: string;
    dayOfWeek?: string;
    selectedExercises?: string;
  }>();

  // to check if editing
  const [workoutId, setWorkoutId] = useState<number | null>(
    params.workoutId ? Number(params.workoutId) : null,
  );
  const [isEditing, setIsEditing] = useState(false);

  const [scheduleId, setScheduleId] = useState<number | null>(() => {
    return params.scheduleId ? Number(params.scheduleId) : null;
  });
  const scheduleName = params.scheduleName ?? null;
  const isSequential = params.recurrenceType === "1";

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState<string | null>(null);
  const [dayOfWeek, setDayOfWeek] = useState<number | null>(null);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [iconId, setIconId] = useState<number | null>(null);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"day" | "icon" | null>(null);
  const [isSaving, setIsSaving] = useState(false);


  
  const canSave =
    userId !== undefined &&
    title.trim() !== "" &&
    dayOfWeek !== null &&
    startTime !== null &&
    iconId !== null &&
    scheduleId !== null &&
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

    const debugForeignKeys = async (userId: number, scheduleId: number) => {
    try {
      const db = await dbPromise; // <-- await it here, inside the async function

      console.log("user:", await db.getAllAsync(
        "SELECT * FROM user_attributes WHERE user_id = ?", [userId]));

      console.log("schedule:", await db.getAllAsync(
        "SELECT * FROM schedules WHERE schedule_id = ?", [scheduleId]));

      console.log("fk violations:", await db.getAllAsync("PRAGMA foreign_key_check;"));

      console.log("workout_exercises FKs:", await db.getAllAsync(
        "PRAGMA foreign_key_list(workout_exercises);"));

      console.log("exercises count:", await db.getAllAsync(
        "SELECT COUNT(*) AS n FROM exercises;"));
    } catch (e) {
      console.log("debug query failed:", e);
    }
  };

    if (
      !userId ||
      !canSave ||
      dayOfWeek === null ||
      startTime === null ||
      iconId === null ||
      scheduleId === null
    ) {
      return;
    }

    await debugForeignKeys(userId, scheduleId);

    setIsSaving(true);

    try {
      // Check network status
      const networkState = await Network.getNetworkStateAsync();
      const isOnline =
        networkState.isConnected && networkState.isInternetReachable;

      // Data payload to pass
      const workoutData = {
        userId: userId!,
        scheduleId: scheduleId,
        name: title.trim(),
        description: description?.trim() || undefined,
        dayOfWeek,
        startTime: formatTimeForDB(startTime),
        iconId,
        exerciseIds: exercises
          .map((ex) =>
            Number(ex.exerciseId ?? (ex as any).id ?? (ex as any).exercise_id),
          )
          .filter((id) => !isNaN(id) && id > 0),
      };

      // Object format for local db
      const localWorkoutData = {
        ...workoutData,
        description: description?.trim() || null,
      };

      // checks if it is editing or creating
      if (isEditing && workoutId !== null) {
        // if edit update the workout offline/online
        if (isOnline) {
          await updateWorkoutApi(workoutId, workoutData);

          await updateWorkout({
            ...localWorkoutData,
            workoutId,
            synced: 1,
          });
        } else {
          await updateWorkout({
            ...localWorkoutData,
            workoutId,
            synced: 0,
          });
        }
      } else { // create new workout

        if (isOnline) {

          const serverCreatedWorkout = await createWorkoutApi(workoutData);

          await createWorkout({
            ...localWorkoutData,
            workoutId: serverCreatedWorkout.workoutId,
            synced: 1,
          });

        } else {
          await createWorkout({ ...localWorkoutData, synced: 0 });
        }
      }
      setIsSaving(false);
      router.push("/workouts");
    } catch (error) {


      const workoutData = {
        userId: userId!,
        scheduleId: scheduleId,
        name: title.trim(),
        description: description?.trim() || undefined,
        dayOfWeek,
        startTime: formatTimeForDB(startTime),
        iconId,
        exerciseIds: exercises
          .map((ex) =>
            Number(ex.exerciseId ?? (ex as any).id ?? (ex as any).exercise_id),
          )
          .filter((id) => !isNaN(id) && id > 0),
      };
      const localWorkoutData = {
        ...workoutData,
        description: description?.trim() || null,
      };

      // checl to update or create workout 
      if (isEditing && workoutId !== null) {

        await updateWorkout({
          ...localWorkoutData,
          workoutId,
          synced: 0,
        });
      } else {
        await createWorkout({ ...localWorkoutData, synced: 0 });
      }

      // go back to workouts
      setIsSaving(false);
      router.push("/workouts");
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

  useEffect(() => {
    async function initScreen() {
      // init workout by wokourt id params
      const passedWorkoutId = params.workoutId
        ? Number(params.workoutId)
        : null;

      if (passedWorkoutId) {
        setIsEditing(true);

        if (params.dayOfWeek !== undefined && params.dayOfWeek !== "") {
          const paramDay = Number(params.dayOfWeek);
          if (!Number.isNaN(paramDay)) {
            setDayOfWeek(paramDay);
          }
        }
        try {
          const workout = await getWorkoutById(passedWorkoutId);
          if (workout != null) {
            setTitle(workout.name);
            setDescription(workout.description);
            if (workout.day_of_week != null) {
              setDayOfWeek(Number(workout.day_of_week));
            }
            setIconId(workout.icon_id);
            if (workout.start_time) {
              const [hours, minutes, seconds] = workout.start_time
                .split(":")
                .map(Number);
              const date = new Date();
              date.setHours(hours || 0, minutes || 0, seconds || 0, 0);
              setStartTime(date);
            }
          }

          // Fetch associated exercises for this workout ID
          const associatedExercises =
            await getExercisesForWorkout(passedWorkoutId);
          setExercises(
            associatedExercises.map((ex: any) => ({
              ...ex,
              exerciseId: Number(ex.exerciseId ?? ex.id ?? ex.exercise_id),
            })),
          );
        } catch (error) {
          console.error("Error", error);
        }
      }
    }

    initScreen();
  }, [params.workoutId]);

  // init selected exercise base on params passed
  useEffect(() => {
    const selectedExercisesParam = params.selectedExercises;
    if (!selectedExercisesParam) return;

    try {
      const parsed: ExerciseResponse[] = JSON.parse(selectedExercisesParam);
      setExercises(parsed);
      router.setParams({ selectedExercises: undefined });
    } catch (error) {
      console.error("Error", error);
    }
  }, [params.selectedExercises]);


  // set schedule by param
  useEffect(() => {
    if (params.scheduleId) {
      setScheduleId(Number(params.scheduleId));
    }
  }, [params.scheduleId]);

  const handleDeleteExercise = (targetId: number | string | undefined) => {
    if (targetId === undefined || targetId === null) return;

    setExercises((prevExercises) =>
      prevExercises.filter((ex) => {
        const currentId =
          ex.exerciseId ?? (ex as any).id ?? (ex as any).exercise_id;
        return Number(currentId) !== Number(targetId);
      }),
    );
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
          placeholderTextColor={Colors.secondaryText}
          value={title}
          onChangeText={setTitle}
          maxLength={50}
        />

        {/* Description */}
        <Text style={styles.fieldLabel}>Description</Text>
        <TextInput
          style={[styles.fieldInput, styles.descriptionInput]}
          placeholder="Optional"
          placeholderTextColor={Colors.secondaryText}
          value={description ?? ""}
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
            color={Colors.secondaryText}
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
            <Text style={styles.fieldPlaceholder}>Tap to pick exercises</Text>
            <Ionicons
              name="chevron-forward"
              color={Colors.secondaryText}
              size={22}
            />
          </Pressable>
        </View>

        <View style={styles.exerciseCountContainer}>
          <Text style={styles.exerciseCountText}>
            {exercises.length}{" "}
            {exercises.length === 1 ? "exercise" : "exercises"} selected
          </Text>
        </View>
        <FlatList
          data={exercises}
          keyExtractor={(item, index) => {
            const id =
              item.exerciseId ?? (item as any).id ?? (item as any).exercise_id;
            return String(id ?? index);
          }}
          scrollEnabled={false}
          contentContainerStyle={styles.exerciseListContainer}
          renderItem={({ item }) => {
            const currentExerciseId =
              item.exerciseId ?? (item as any).id ?? (item as any).exercise_id;

            return (
              <View style={styles.exerciseItem}>
                {/* Top Row: Name on the left, Trash button on the top right */}
                <View style={styles.exerciseHeader}>
                  <Text style={styles.exerciseName}>{item.name}</Text>

                  <Pressable
                    style={({ pressed }) => [
                      styles.deleteButton,
                      pressed && styles.deleteButtonPressed,
                    ]}
                    onPress={() => handleDeleteExercise(currentExerciseId)}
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
            );
          }}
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
          <Image
            source={require("@/assets/images/house.png")}
            style={styles.navIcon}
            resizeMode="contain"
          />
          <Text style={styles.navText}>Home</Text>
        </Pressable>

        {/* Workouts is the active section. */}
        <Pressable style={styles.navItem} onPress={handleWorkouts}>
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
    </View>
  );
}