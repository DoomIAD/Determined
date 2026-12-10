// Expo Router is used to move between screens in the app.
import { useTheme } from "@/components/theme/GetTheme";
import { router, useLocalSearchParams } from "expo-router";
// React Native components used to build this screen.
import {
    Alert,
    Platform,
    Pressable,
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
import {
  NestableDraggableFlatList,
  NestableScrollContainer,
  ScaleDecorator,
} from "react-native-draggable-flatlist";
import WorkoutDropdown, {
    DropdownOption,
} from "../components/forms/workoutDropdown";
import {
  createWorkout,
  type ExerciseSelection,
} from "../db/workouts_create";

import BottomNavigation from "@/components/navigation/BottomNavigation";
import { useWorkoutStyles } from "@/components/theme/globalStyles";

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

// Workout day_of_week values use 0 = Sunday through 6 = Saturday.
const DAYS_OF_WEEK: DropdownOption[] = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
];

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
// CreateWorkoutScreen lets the user create or update a local workout.
export default function CreateWorkoutScreen() {
  const { colors: Colors } = useTheme();
  const styles = useWorkoutStyles();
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
  const params = useLocalSearchParams<{
    workoutId?: string;
    selectedExercises?: string;
  }>();

  const workoutId = params.workoutId ? Number(params.workoutId) : null;
  const isEditing = workoutId !== null;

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
    title.trim() !== "" &&
    dayOfWeek !== null &&
    startTime !== null &&
    iconId !== null &&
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
    if (!canSave || dayOfWeek === null || startTime === null || iconId === null) {
      return;
    }

    setIsSaving(true);
    try {
      const workoutData = {
        name: title.trim(),
        description: description?.trim() || null,
        dayOfWeek,
        startTime: formatTimeForDB(startTime),
        iconId,
        exerciseIds: exercises.map((exercise) => exercise.exerciseId),
      };

      if (workoutId !== null) {
        await updateWorkout({
          ...workoutData,
          workoutId,
          synced: 0,
        });
      } else {
        await createWorkout({ ...workoutData, synced: 0 });
      }

      router.replace("/workouts");
    } catch (error) {
      console.error("Failed to save workout:", error);
      Alert.alert("Unable to save workout", "Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const [exercises, setExercises] = useState<ExerciseSelection[]>([]);
  useEffect(() => {
    const selectedExercisesParam = params.selectedExercises;
    if (!selectedExercisesParam) return;

    try {
      const parsed: ExerciseSelection[] = JSON.parse(selectedExercisesParam);
      setExercises(parsed);
      router.setParams({ selectedExercises: undefined });
    } catch (error) {
      console.error("Failed to parse selected exercises", error);
    }
  }, [params.selectedExercises]);

  useEffect(() => {
    async function initScreen() {
      if (workoutId === null || !Number.isInteger(workoutId) || workoutId <= 0) {
        return;
      }

      try {
        const [workout, associatedExercises] = await Promise.all([
          getWorkoutById(workoutId),
          getExercisesForWorkout(workoutId),
        ]);

        if (!workout) {
          Alert.alert("Workout not found", "It may have been deleted.");
          return;
        }

        setTitle(workout.name);
        setDescription(workout.description);
        setDayOfWeek(workout.day_of_week);
        setIconId(workout.icon_id);
        if (workout.start_time) {
          const [hours, minutes] = workout.start_time.split(":").map(Number);
          const date = new Date();
          date.setHours(hours || 0, minutes || 0, 0, 0);
          setStartTime(date);
        }

        setExercises(
          associatedExercises.map((exercise) => ({
            exerciseId: Number(exercise.exercise_id),
            name: exercise.name,
            force: exercise.force,
            level: exercise.level,
            mechanic: exercise.mechanic,
            equipment: exercise.equipment,
            category: exercise.category,
            metValue: exercise.met_value,
            primaryMuscles: exercise.primary_muscles,
            secondaryMuscles: exercise.secondary_muscles,
            instructions: exercise.instructions,
            images: exercise.images,
          })),
        );
      } catch (error) {
        console.error("Failed to load workout for editing:", error);
        Alert.alert("Unable to load workout", "Please try again.");
      }
    }

    void initScreen();
  }, [workoutId]);

  const handleDeleteExercise = (targetId: number | string | undefined) => {
    if (targetId === undefined || targetId === null) return;

    setExercises((prevExercises) =>
      prevExercises.filter(
        (exercise) => exercise.exerciseId !== Number(targetId),
      ),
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
          <Text style={styles.title}>
            {isEditing ? "Edit Workout" : "New Workout"}
          </Text>
          <Text style={styles.subtitle}>
            {isEditing ? "Update your workout details" : "Create a workout"}
          </Text>
        </View>
      </View>

      {/* -------------------------------------------------------------- */}
      {/* Form */}
      <NestableScrollContainer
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

        {/* Day of week: 0 = Sunday through 6 = Saturday. */}
        <Text style={styles.fieldLabel}>Day of the Week</Text>
        <WorkoutDropdown
          placeholder="Select a day"
          options={DAYS_OF_WEEK}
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
        <NestableDraggableFlatList
          data={exercises}
          keyExtractor={(item) => item.exerciseId.toString()}
          contentContainerStyle={styles.exerciseListContainer}
          onDragEnd={({ data }) => setExercises(data)}
          renderItem={({ item, drag, isActive }) => {
            return (
              <ScaleDecorator>
                <View
                  style={[
                    styles.exerciseItem,
                    isActive && { opacity: 0.9 },
                  ]}
                >
                  {/* Top Row: Name on the left, drag and trash buttons on the right */}
                  <View style={styles.exerciseHeader}>
                    <Text style={[styles.exerciseName, { flex: 1 }]}>
                      {item.name}
                    </Text>

                    <Pressable
                      onLongPress={drag}
                      delayLongPress={150}
                      accessibilityRole="button"
                      accessibilityLabel={`Reorder ${item.name}`}
                      accessibilityHint="Press and hold, then drag to change exercise order"
                      style={{ padding: 6 }}
                    >
                      <Ionicons
                        name="reorder-three-outline"
                        size={22}
                        color={Colors.secondaryText}
                      />
                    </Pressable>

                    <Pressable
                      style={({ pressed }) => [
                        styles.deleteButton,
                        pressed && styles.deleteButtonPressed,
                      ]}
                      onPress={() => handleDeleteExercise(item.exerciseId)}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={18}
                        color="#FF3B30"
                      />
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
              </ScaleDecorator>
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
      </NestableScrollContainer>

      {/* -------------------------------------------------------------- */}
      {/* Bottom Navigation */}
      <BottomNavigation />
    </View>
  );
}