import { useTheme } from "@/components/theme/GetTheme";
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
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

import { useDetailedWorkoutStyles } from "@/components/theme/detailedworkoutThemes";
import useWeightUnits from "@/components/unitLocalization/useWeightUnits";
import {
    getExercisesForWorkout,
    getLoggedSetsForSession,
    getWorkoutById,
    offlineDeleteWorkout,
    type WorkoutRow,
} from "@/db/workouts_main";
import {
  getOrCreateActiveWorkoutSession,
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

export default function viewActiveWworkouts() {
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
  const { workoutId: workoutIdParam } = useLocalSearchParams<{
    workoutId: string;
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

  // Load the workout template, its exercises, and the current workout session.
  useEffect(() => {
    let isActive = true;
    setIsLoading(true);
    setWorkout(null);
    setExercises([]);
    setLoggedSets([]);
    setSessionId(null);

    async function loadWorkoutDetails() {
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

        const activeSessionId =
          await getOrCreateActiveWorkoutSession(workoutId);
        const setsData = await getLoggedSetsForSession(activeSessionId);

        if (isActive) {
          setMenuWorkoutId(workoutId);
          setWorkout(workoutData);
          setExercises(exercisesData);
          setSessionId(activeSessionId);
          setLoggedSets(setsData);
        }
      } catch (error) {
        console.error(
          "Failed to load workout details, exercises, or logged sets:",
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

  //   modal section
  //   var for modal
  const { height: screenHeight } = useWindowDimensions();
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [menuTop, setMenuTop] = useState(0);

  //   track log rep modal visibility
  const [repModalVisible, setRepModalVisible] = useState(false);
  const [placeholderRep, setPlaceholderRep] = useState<number>(0);
  const [placeholderRepWeight, setPlaceholderRepWeight] = useState<number>(0);
  const [isSavingSet, setIsSavingSet] = useState(false);

  // error msg function for log weight modal
  const [repError, setRepError] = useState<string>("");

  // state to track the selected exercise for logging
  const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(null);

  const handleConfirmRep = async (targetExerciseId?: number) => {
    if (isSavingSet) return;

    const activeExerciseId = targetExerciseId ?? selectedExerciseId;

    if (
      !Number.isFinite(placeholderRep) ||
      placeholderRep <= 0 ||
      !Number.isFinite(placeholderRepWeight) ||
      placeholderRepWeight <= 0
    ) {
      setRepError("Reps and weight must be greater than 0.");
      return;
    }

    if (workoutId === null) {
      setRepError("Invalid workout ID.");
      return;
    }

    if (sessionId === null) {
      setRepError("Workout session is not ready.");
      return;
    }

    if (activeExerciseId === null || activeExerciseId === undefined) {
      setRepError("Invalid exercise ID.");
      return;
    }

    const setNumber =
      loggedSets.filter((set) => set.exercise_id === activeExerciseId).length +
      1;
    const weightKg = toKg(placeholderRepWeight);
    const completedAt = new Date().toISOString();

    setIsSavingSet(true);
    try {
      const workoutSetId = await insertWorkoutSetLocally(
        sessionId,
        activeExerciseId,
        setNumber,
        placeholderRep,
        weightKg,
        null,
        completedAt,
        0,
      );

      const newSet: WorkoutSet = {
        workout_set_id: workoutSetId,
        session_id: sessionId,
        exercise_id: activeExerciseId,
        set_number: setNumber,
        reps: placeholderRep,
        weight_kg: weightKg,
        completed_at: completedAt,
      };

      setLoggedSets((previousSets) => [...previousSets, newSet]);
      setPlaceholderRep(0);
      setPlaceholderRepWeight(0);
      setRepError("");
      setRepModalVisible(false);
    } catch (error) {
      console.error("Failed to save workout set:", error);
      setRepError("Unable to save set. Please try again.");
    } finally {
      setIsSavingSet(false);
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
  const [menuWorkoutId, setMenuWorkoutId] = useState<number | null>(null);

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

  const handleLogExercise = (exerciseId: number) => {
    console.log(`Log set for exercise ID: ${exerciseId}`);
    setSelectedExerciseId(exerciseId);
    setRepModalVisible(true);
    // Place your set logging or workout execution logic here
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
          <Pressable onPress={handleBacktrack} hitSlop={10}>
            <View style={styles.backButton}>
              <FontAwesomeIcon
                icon={faCircleArrowLeft}
                style={styles.backIcon}
                size={30}
              />
              <Text style={styles.backText}>Go Back</Text>
            </View>
          </Pressable>
        </View>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>Workout not found.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.topComponent}>
        {/* back bar and edit widget */}
        <View style={styles.backButtonContainer}>
          <Pressable onPress={handleBacktrack} hitSlop={10}>
            <View style={styles.backButton}>
              <FontAwesomeIcon
                icon={faCircleArrowLeft}
                style={styles.backIcon}
                size={30}
              />
              <Text style={styles.backText}>Go Back</Text>
            </View>
          </Pressable>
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

      {/* modal for logging reps */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={repModalVisible}
        onRequestClose={() => setRepModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Log Set</Text>

            <View style={styles.inputContainer}>
              <FormInput
                label={`Enter rep`}
                placeholder="Enter reps"
                onChangeText={(text) => {
                  const num = parseFloat(text);
                  setPlaceholderRep(isNaN(num) ? 0 : num);
                  if (repError) setRepError(""); // Clear error on typing
                }}
                keyboardType="numeric"
              />
              {repError ? (
                <Text style={styles.errorText}>{repError}</Text>
              ) : null}
            </View>

                        <View style={styles.inputContainer}>
              <FormInput
                label={`Enter weight (${unit})`}
                placeholder="Enter weight"
                onChangeText={(text) => {
                  const num = parseFloat(text);
                  setPlaceholderRepWeight(isNaN(num) ? 0 : num);
                  if (repError) setRepError(""); // Clear error on typing
                }}
                keyboardType="numeric"
              />
              {repError ? (
                <Text style={styles.errorText}>{repError}</Text>
              ) : null}
            </View>

            <View style={styles.modalButtonContainer}>
              <Pressable
                style={[styles.modalButton]}
                disabled={isSavingSet}
                onPress={() => handleConfirmRep()}
              >
                <Text style={styles.textStyle}>
                  {isSavingSet ? "Saving..." : "Confirm"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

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
      </View>

      {/*  */}
      {/* Connected Exercises Section */}
      <View style={styles.exercisesSection}>
        <Text style={styles.sectionTitle}>Planned Exercises</Text>

        <FlatList<ExerciseItem>
          data={exercises}
          keyExtractor={(item) => `${item.workout_id}-${item.exercise_id}`}
          scrollEnabled={false}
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

                  {/* Log Exercise Button */}
                  <TouchableOpacity
                    style={styles.logButton}
                    onPress={() => handleLogExercise(item.exercise_id)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.logButtonText}>Log Set</Text>
                  </TouchableOpacity>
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
