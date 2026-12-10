import { useTheme } from "@/components/theme/GetTheme";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    GestureResponderEvent,
    Modal,
    Pressable,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from "react-native";
import FormInput from "../components/forms/FormInput";

import { useDetailedWorkoutStyles } from "@/components/theme/globalStyles";
import useWeightUnits from "@/components/unitLocalization/useWeightUnits";
import {
    getExercisesForWorkout,
    getWorkoutById,
    offlineDeleteWorkout,
    type WorkoutRow,
} from "@/db/workouts_main";
import {
    createWorkoutSessionLocally,
    finishWorkoutSessionLocally,
    insertWorkoutSetLocally,
    type WorkoutSet,
} from "@/db/workoutSets";

export interface ExerciseItem {
  workout_id: number;
  exercise_id: number;
  name: string;
  force: string | null;
  level: string | null;
  mechanic: string | null;
  equipment: string | null;
  category: string | null;
  met_value: number | null;
  primary_muscles: string[] | null;
  secondary_muscles: string[] | null;
  instructions: string[] | null;
  images: string[] | null;
  sort_order: number | null;
  sets_target: number | null;
  reps_target: number | null;
}

function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const clock = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  return hours > 0 ? `${hours}:${clock}` : clock;
}

export default function ViewActiveWorkoutScreen() {
  const { colors: Colors } = useTheme();
  const styles = useDetailedWorkoutStyles();
  const { unit, toKg } = useWeightUnits();
  // go back to previous page
  const handleBacktrack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/workouts");
    }
  };

  // variable to store workout and exercisedata
  const {
    workoutId: workoutIdParam,
    startImmediately: startImmediatelyParam,
  } = useLocalSearchParams<{
    workoutId: string;
    startImmediately?: string;
  }>();

  // convert workoutIdParam to number if it exists, otherwise set to null
  const parsedWorkoutId = workoutIdParam ? Number(workoutIdParam) : null;
  const workoutId =
    parsedWorkoutId !== null &&
    Number.isInteger(parsedWorkoutId) &&
    parsedWorkoutId > 0
      ? parsedWorkoutId
      : null;

  const [workout, setWorkout] = useState<WorkoutRow | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [loggedSets, setLoggedSets] = useState<WorkoutSet[]>([]);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [workoutStarted, setWorkoutStarted] = useState(false);
  const [workoutStartedAt, setWorkoutStartedAt] = useState<number | null>(null);
  const [workoutElapsedSeconds, setWorkoutElapsedSeconds] = useState(0);
  const [activeExerciseIndex, setActiveExerciseIndex] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [restStartedAt, setRestStartedAt] = useState<number | null>(null);
  const [restElapsedSeconds, setRestElapsedSeconds] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isStartingWorkout, setIsStartingWorkout] = useState(false);
  const [isFinishingWorkout, setIsFinishingWorkout] = useState(false);
  const [plannedReps, setPlannedReps] = useState(0);
  const [plannedWeight, setPlannedWeight] = useState(0);
  const [planConfirmed, setPlanConfirmed] = useState(false);
  const [menuWorkoutId, setMenuWorkoutId] = useState<number | null>(null);
  const autoStartAttempted = useRef(false);

  // Load the workout template and its exercises before a session is started.
  useEffect(() => {
    let isActive = true;

    async function loadWorkoutDetails() {
      setIsLoading(true);
      setWorkout(null);
      setExercises([]);
      setLoggedSets([]);
      setSessionId(null);

      if (workoutId === null) {
        if (isActive) setIsLoading(false);
        return;
      }

      try {
        const [workoutData, exercisesData] = await Promise.all([
          getWorkoutById(workoutId),
          getExercisesForWorkout(workoutId),
        ]);

        if (!workoutData) {
          if (isActive) setWorkout(null);
          return;
        }

        if (isActive) {
          setMenuWorkoutId(workoutId);
          setWorkout(workoutData);
          setExercises(exercisesData);
          setSessionId(null);
          setLoggedSets([]);
        }
      } catch (error) {
        console.error(
          "Failed to load workout details or exercises:",
          error,
        );
        Alert.alert("Unable to load workout", "Please try again.");
      } finally {
        if (isActive) setIsLoading(false);
      }
    }

    void loadWorkoutDetails();

    return () => {
      isActive = false;
    };
  }, [workoutId]);

  useEffect(() => {
    if (!workoutStarted || workoutStartedAt === null || isCompleted) return;

    const timer = setInterval(() => {
      const now = Date.now();
      setWorkoutElapsedSeconds(Math.floor((now - workoutStartedAt) / 1000));
      if (restStartedAt !== null) {
        setRestElapsedSeconds(Math.floor((now - restStartedAt) / 1000));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isCompleted, restStartedAt, workoutStarted, workoutStartedAt]);

  const { height: screenHeight } = useWindowDimensions();
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [menuTop, setMenuTop] = useState(0);

  const [isSavingSet, setIsSavingSet] = useState(false);
  const [repError, setRepError] = useState<string>("");

  const handleStartWorkout = useCallback(async () => {
    if (isStartingWorkout || workoutId === null || exercises.length === 0) return;

    setIsStartingWorkout(true);
    const now = Date.now();
    try {
      const newSessionId = await createWorkoutSessionLocally(
        workoutId,
        new Date(now).toISOString(),
      );
      setSessionId(newSessionId);
      setWorkoutStartedAt(now);
      setWorkoutElapsedSeconds(0);
      setActiveExerciseIndex(0);
      setPlannedReps(exercises[0].reps_target ?? 0);
      setPlannedWeight(0);
      setPlanConfirmed(false);
      setWorkoutStarted(true);
    } catch (error) {
      console.error("Failed to start workout session:", error);
      Alert.alert("Unable to start workout", "Please try again.");
    } finally {
      setIsStartingWorkout(false);
    }
  }, [exercises, isStartingWorkout, workoutId]);

  useEffect(() => {
    if (
      startImmediatelyParam !== "true" ||
      isLoading ||
      !workout ||
      exercises.length === 0 ||
      autoStartAttempted.current
    ) {
      return;
    }

    autoStartAttempted.current = true;
    void handleStartWorkout();
  }, [
    exercises.length,
    handleStartWorkout,
    isLoading,
    startImmediatelyParam,
    workout,
  ]);

  const handleCompleteSet = async () => {
    if (isSavingSet) return;

    const currentExercise = exercises[activeExerciseIndex];
    if (
      !Number.isInteger(plannedReps) ||
      plannedReps <= 0 ||
      !Number.isFinite(plannedWeight) ||
      plannedWeight <= 0
    ) {
      setRepError("Reps and weight must be greater than 0.");
      return;
    }
    if (sessionId === null || !currentExercise) {
      setRepError("Workout session is not ready.");
      return;
    }

    const setNumber =
      loggedSets.filter((set) => set.exercise_id === currentExercise.exercise_id)
        .length + 1;
    const weightKg = toKg(plannedWeight);
    const completedAt = new Date().toISOString();

    setIsSavingSet(true);
    try {
      const workoutSetId = await insertWorkoutSetLocally(
        sessionId,
        currentExercise.exercise_id,
        setNumber,
        plannedReps,
        weightKg,
        null,
        completedAt,
        0,
      );

      setLoggedSets((previousSets) => [
        ...previousSets,
        {
          workout_set_id: workoutSetId,
          session_id: sessionId,
          exercise_id: currentExercise.exercise_id,
          set_number: setNumber,
          reps: plannedReps,
          weight_kg: weightKg,
          completed_at: completedAt,
        },
      ]);
      setRepError("");
      setRestStartedAt(Date.now());
      setRestElapsedSeconds(0);
      setIsResting(true);
    } catch (error) {
      console.error("Failed to save workout set:", error);
      setRepError("Unable to save set. Please try again.");
    } finally {
      setIsSavingSet(false);
    }
  };

  const handleConfirmPlan = () => {
    if (
      !Number.isInteger(plannedReps) ||
      plannedReps <= 0 ||
      !Number.isFinite(plannedWeight) ||
      plannedWeight <= 0
    ) {
      setRepError("Reps and weight must be greater than 0.");
      return;
    }

    setRepError("");
    setPlanConfirmed(true);
  };

  const handleEndRest = async () => {
    if (isFinishingWorkout) return;
    const currentExercise = exercises[activeExerciseIndex];
    if (!currentExercise) return;

    const completedSets = loggedSets.filter(
      (set) => set.exercise_id === currentExercise.exercise_id,
    ).length;
    if (completedSets < 3) {
      setIsResting(false);
      setRestStartedAt(null);
      return;
    }

    const nextExerciseIndex = exercises.findIndex(
      (exercise, index) =>
        index > activeExerciseIndex &&
        loggedSets.filter((set) => set.exercise_id === exercise.exercise_id)
          .length < 3,
    );
    if (nextExerciseIndex !== -1) {
      setActiveExerciseIndex(nextExerciseIndex);
      setPlannedReps(exercises[nextExerciseIndex].reps_target ?? 0);
      setPlannedWeight(0);
      setPlanConfirmed(false);
      setRepError("");
      setIsResting(false);
      setRestStartedAt(null);
      return;
    }

    if (sessionId === null || workoutStartedAt === null) {
      Alert.alert("Unable to finish workout", "Workout session is not ready.");
      return;
    }

    setIsFinishingWorkout(true);
    const finishedAt = Date.now();
    const endedAt = new Date(finishedAt).toISOString();
    try {
      await finishWorkoutSessionLocally(sessionId, endedAt);
      setWorkoutElapsedSeconds(
        Math.floor((finishedAt - workoutStartedAt) / 1000),
      );
      setIsResting(false);
      setRestStartedAt(null);
      setIsCompleted(true);
    } catch (error) {
      console.error("Failed to finish workout session:", error);
      Alert.alert("Unable to finish workout", "Please try again.");
    } finally {
      setIsFinishingWorkout(false);
    }
  };

  const handleOpenMenu = (event: GestureResponderEvent) => {
    // Calculates menu position while staying on screen
    setMenuTop(Math.min(event.nativeEvent.pageY, screenHeight - 140));
    setIsMenuVisible(true);
  };

  const handleCloseMenu = () => {
    setIsMenuVisible(false);
  };

  const handleEditPress = () => {
    handleCloseMenu();
    handleEditWorkout();
  };

  // Closes the workout options menu
  const closeMenu = () => setMenuWorkoutId(null);

  // navigates user to the workout edit screen
  const handleEditWorkout = () => {
    if (menuWorkoutId === null) return;
    const id = menuWorkoutId;
    closeMenu();

    router.push({
      pathname: "/workouts_create",
      params: {
        workoutId: String(id),
      },
    });
  };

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
              router.replace("/workouts");
            } catch (error) {
              console.error("Failed to delete workout:", error);
              Alert.alert("Unable to delete workout", "Please try again.");
            }
          },
        },
      ]);
    }, 300);
  };

  //   keep track of exercise item state
  const [expandedExerciseId, setExpandedExerciseId] = useState<number | null>(
    null,
  );

  const toggleInstructions = (exerciseId: number) => {
    setExpandedExerciseId((prev) => (prev === exerciseId ? null : exerciseId));
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!workout) {
    return (
      <View>
        <View style={styles.backButtonContainer}>
        </View>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>Workout not found.</Text>
        </View>
      </View>
    );
  }

  if (workoutStarted) {
    if (isCompleted) {
      return (
        <Pressable
          style={[
            styles.screen,
            { alignItems: "center", justifyContent: "center" },
          ]}
          onPress={() => router.replace("/home")}
        >
          <Text style={[styles.sectionTitle, { textAlign: "center" }]}>
            Workout complete!
          </Text>
          <Text
            style={[
              styles.workoutTitle,
              { flex: 0, marginBottom: 12, textAlign: "center" },
            ]}
          >
            {formatDuration(workoutElapsedSeconds)}
          </Text>
          <Text
            style={[
              styles.workoutDescription,
              { marginBottom: 24, textAlign: "center" },
            ]}
          >
            Total workout time
          </Text>
          <Text style={[styles.workoutDescription, { textAlign: "center" }]}>
            Tap anywhere to return home
          </Text>
        </Pressable>
      );
    }

    if (isResting) {
      return (
        <Pressable
          style={[
            styles.screen,
            { alignItems: "center", justifyContent: "center" },
          ]}
          onPress={() => void handleEndRest()}
          disabled={isFinishingWorkout}
        >
          <Text style={[styles.sectionTitle, { textAlign: "center" }]}>
            Rest
          </Text>
          <Text
            style={[
              styles.workoutTitle,
              {
                flex: 0,
                fontSize: 64,
                marginVertical: 24,
                textAlign: "center",
                width: "100%",
              },
            ]}
          >
            {formatDuration(restElapsedSeconds)}
          </Text>
          <Text style={[styles.workoutDescription, { textAlign: "center" }]}>
            {isFinishingWorkout
              ? "Finishing workout..."
              : "Tap anywhere when you are ready"}
          </Text>
          <Text style={[styles.loggedBadgeText, { marginTop: 32 }]}>
            Workout time: {formatDuration(workoutElapsedSeconds)}
          </Text>
        </Pressable>
      );
    }

    const currentExercise = exercises[activeExerciseIndex];
    if (!currentExercise) {
      return (
        <View style={[styles.screen, styles.centerContainer]}>
          <Text style={styles.errorText}>No exercise is available.</Text>
        </View>
      );
    }

    const currentSetNumber =
      loggedSets.filter((set) => set.exercise_id === currentExercise.exercise_id)
        .length + 1;

    if (!planConfirmed) {
      return (
        <View style={[styles.screen, { paddingTop: 40 }]}>
          <View style={styles.headerRow}>
            <Text style={styles.sectionTitle}>
              Exercise {activeExerciseIndex + 1} of {exercises.length}
            </Text>
          </View>
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text
              style={[
                styles.workoutTitle,
                {
                  flex: 0,
                  marginBottom: 12,
                  textAlign: "center",
                  width: "100%",
                },
              ]}
            >
              {currentExercise.name}
            </Text>
            <Text style={[styles.loggedBadgeText, { marginBottom: 28 }]}>
              Workout time: {formatDuration(workoutElapsedSeconds)}
            </Text>
            <Text style={[styles.workoutDescription, { marginBottom: 28 }]}>
              Set 1 of 3
              {currentExercise.reps_target
                ? ` · Target ${currentExercise.reps_target} reps`
                : ""}
            </Text>
            <View style={styles.inputContainer}>
              <FormInput
                label="Planned reps"
                placeholder="Enter reps"
                value={plannedReps > 0 ? String(plannedReps) : ""}
                onChangeText={(text) => {
                  const value = Number.parseInt(text, 10);
                  setPlannedReps(Number.isNaN(value) ? 0 : value);
                  if (repError) setRepError("");
                }}
                keyboardType="number-pad"
              />
            </View>
            <View style={styles.inputContainer}>
              <FormInput
                label={`Planned weight (${unit})`}
                placeholder="Enter weight"
                value={plannedWeight > 0 ? String(plannedWeight) : ""}
                onChangeText={(text) => {
                  const value = Number.parseFloat(text);
                  setPlannedWeight(Number.isNaN(value) ? 0 : value);
                  if (repError) setRepError("");
                }}
                keyboardType="decimal-pad"
              />
            </View>
            {repError ? (
              <Text style={[styles.errorText, { marginBottom: 16 }]}>
                {repError}
              </Text>
            ) : null}
            <Pressable
              style={[
                styles.logButton,
                {
                  alignItems: "center",
                  paddingVertical: 16,
                  marginLeft: 0,
                },
              ]}
              onPress={handleConfirmPlan}
            >
              <Text style={styles.logButtonText}>Begin Set</Text>
            </Pressable>
          </View>
        </View>
      );
    }

    return (
      <Pressable
        style={[styles.screen, { paddingTop: 40 }]}
        onPress={() => void handleCompleteSet()}
        disabled={isSavingSet}
      >
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>
            Exercise {activeExerciseIndex + 1} of {exercises.length}
          </Text>
        </View>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text
            style={[
              styles.workoutTitle,
              {
                flex: 0,
                marginBottom: 12,
                textAlign: "center",
                width: "100%",
              },
            ]}
          >
            {currentExercise.name}
          </Text>
          <Text style={[styles.loggedBadgeText, { marginBottom: 28 }]}>
            Workout time: {formatDuration(workoutElapsedSeconds)}
          </Text>
          <Text style={[styles.workoutDescription, { marginBottom: 28 }]}>
            Set {currentSetNumber} of 3
            {currentExercise.reps_target
              ? ` · Target ${currentExercise.reps_target} reps`
              : ""}
          </Text>
          <Text style={[styles.workoutDescription, { marginBottom: 12 }]}>
            {plannedWeight} {unit} × {plannedReps} reps
          </Text>
          <Text style={[styles.workoutDescription, { textAlign: "center" }]}>
            {isSavingSet
              ? "Saving set..."
              : "Tap anywhere when you finish to start rest"}
          </Text>
        </View>
      </Pressable>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.topComponent}>
        {/* back bar and edit widget */}
        <View style={styles.backButtonContainer}>
        </View>

        <Pressable
          style={styles.moreButton}
          onPress={handleOpenMenu}
          hitSlop={10}
        >
          <Ionicons
            name="ellipsis-vertical"
            color={Colors.secondaryText}
            size={23}
          />
        </Pressable>

        <Modal
          visible={isMenuVisible}
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={handleCloseMenu}
        >
          <Pressable style={styles.menuBackdrop} onPress={handleCloseMenu}>
            <View style={[styles.menu, { top: menuTop }]}>
              <Pressable style={styles.menuItem} onPress={handleEditPress}>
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

      {/* name and desc */}
      <View style={styles.detailsContainer}>
        <View style={styles.headerRow}>
          <Text style={styles.workoutTitle} numberOfLines={1}>
            {workout.name}
          </Text>

          <Text style={styles.createdDateText}>
            {new Date(workout.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </Text>
        </View>

        <Text style={styles.workoutDescription}>
          {workout.description
            ? `Description: ${workout.description}`
            : "No description"}
        </Text>
        <Pressable
          style={[
            styles.logButton,
            {
              alignItems: "center",
              paddingVertical: 14,
              marginLeft: 0,
              marginTop: 8,
              opacity: exercises.length === 0 || isStartingWorkout ? 0.6 : 1,
            },
          ]}
          onPress={() => void handleStartWorkout()}
          disabled={exercises.length === 0 || isStartingWorkout}
        >
          <Text style={styles.logButtonText}>
            {isStartingWorkout ? "Starting..." : "Start Workout"}
          </Text>
        </Pressable>
        {exercises.length === 0 ? (
          <Text style={[styles.errorText, { marginTop: 8 }]}>
            Add exercises to this workout before starting.
          </Text>
        ) : null}
      </View>

      {/*  */}
      {/* Connected Exercises Section */}
      <View style={styles.exercisesSection}>
        <Text style={styles.sectionTitle}>Planned Exercises</Text>

        <FlatList<ExerciseItem>
          data={exercises}
          keyExtractor={(item) => `${item.workout_id}-${item.exercise_id}`}
          scrollEnabled
          contentContainerStyle={styles.exerciseListContent}
          renderItem={({ item, index }) => {
            const isExpanded = expandedExerciseId === item.exercise_id;

            return (
              <View style={styles.exerciseCard}>
                <View style={styles.cardHeader}>
                  {/* Order Badge */}
                  <View style={styles.orderBadge}>
                    <Text style={styles.orderBadgeText}>
                      {item.sort_order ?? index + 1}
                    </Text>
                  </View>

                  {/* Exercise Info */}
                  <View style={styles.exerciseInfo}>
                    <Text style={styles.exerciseName}>{item.name}</Text>

                    {/* Target Row (Top) */}
                    <View style={styles.targetRow}>
                      {!item.sets_target ? null : (
                        <>
                          <Text style={styles.targetBadgeText}>
                            Target: {item.sets_target} Sets
                          </Text>
                          <Text style={styles.targetDot}>•</Text>
                          <Text style={styles.targetBadgeText}>
                            {item.reps_target ?? 0} Reps
                          </Text>
                        </>
                      )}
                    </View>

                    {/* Current Logged Sets Row (Bottom) */}
                    <View style={styles.loggedRow}>
                      <Text style={styles.loggedBadgeText}>
                        Completed:{" "}
                        {
                          loggedSets.filter(
                            (s) => s.exercise_id === item.exercise_id,
                          ).length
                        }{" "}
                        Sets
                      </Text>
                    </View>
                  </View>

                </View>

                {/* Instructions Dropdown Toggle */}
                {item.instructions ? (
                  <TouchableOpacity
                    style={styles.dropdownToggle}
                    onPress={() => toggleInstructions(item.exercise_id)}
                    activeOpacity={0.6}
                  >
                    <Text style={styles.dropdownToggleText}>
                      {isExpanded
                        ? "Hide Instructions ▲"
                        : "View Instructions ▼"}
                    </Text>
                  </TouchableOpacity>
                ) : null}

                {/* Instructions Collapsible Content */}
                {isExpanded && item.instructions ? (
                  <View style={styles.instructionsBox}>
                    {item.instructions.map(
                      (instruction: string, id: number) => (
                        <Text key={id} style={styles.exerciseDetails}>
                          {id + 1}. {instruction}
                        </Text>
                      ),
                    )}
                  </View>
                ) : null}
              </View>
            );
          }}
        />
      </View>
    </View>
  );
}
