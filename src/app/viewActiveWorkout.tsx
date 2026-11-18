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
import {
  deleteWorkout,
  getExercisesForWorkout,
  getLoggedSetsForWorkout,
  getWorkoutById,
  offlineDeleteWorkout,
} from "@/db/workouts_main";

import * as Network from "expo-network";
import { addNewSetToWorkoutExercise, deleteWorkoutApi } from "@/api/workout";
import { insertWorkoutSetLocally } from "@/db/workoutSets";

interface WorkoutOptionsMenuProps {
  workoutId: number;
  onEdit: (workoutId: number) => void;
  onDelete: (workoutId: number) => void;
}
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

interface WorkoutSetItem {
  workout_set_id: number;
  workout_id: number;
  exercise_id: number;
  reps: number | null;
  weight: number | null;
  completed_at: string | null;
}

export default function viewActiveWworkouts() {
  const { colors: Colors } = useTheme();
  const styles = useDetailedWorkoutStyles();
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
  const workoutId = workoutIdParam ? Number(workoutIdParam) : null;

  const [workout, setWorkout] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [exercises, setExercises] = useState<any[]>([]);
  const [loggedSets, setLoggedSets] = useState<WorkoutSetItem[]>([]);

  //   get workout by id and load it when refresh
  useEffect(() => {
    async function loadWorkoutDetails() {
      if (!workoutId) {
        setIsLoading(false);
        return;
      }

      try {
        const numId = Number(workoutId);

        // Fetch workout metadata, exercises, and logged sets concurrently
        const [workoutData, exercisesData, setsData] = await Promise.all([
          getWorkoutById(numId),
          getExercisesForWorkout(numId),
          getLoggedSetsForWorkout(numId),
        ]);

        setMenuWorkoutId(Number(workoutId));

        setWorkout(workoutData);
        setExercises(exercisesData);
        setLoggedSets(setsData as WorkoutSetItem[]);
      } catch (error) {
        console.error(
          "Failed to load workout details, exercises, or logged sets:",
          error,
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadWorkoutDetails();
  }, [workoutId]);

  //   modal section
  //   var for modal
  const { height: screenHeight } = useWindowDimensions();
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [menuTop, setMenuTop] = useState(0);

  //   track log rep modal visibility
  const [repModalVisible, setRepModalVisible] = useState(false);
  const [rep, setRep] = useState<number>(0);
  const [repWeight, setRepWeight] = useState<number>(0);

  const [placeholderRep, setPlaceholderRep] = useState<number>(0);
  const [placeholderRepWeight, setPlaceholderRepWeight] = useState<number>(0);

  // error msg function for log weight modal
  const [repError, setRepError] = useState<string>("");

  // state to track the selected exercise for logging
  const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(null);

  // log weight with error handling
const handleConfirmRep = async (targetExerciseId?: number) => {

const activeExerciseId = targetExerciseId ?? selectedExerciseId;

    if (placeholderRep <= 0 && placeholderRepWeight <= 0) {
      setRepError("Reps and weight must be greater than 0.");
      return;
    } else if (workoutId === null) {
      setRepError("Invalid workout ID.");
      return;
    } else if (activeExerciseId === null || activeExerciseId === undefined) {
      setRepError("Invalid exercise ID.");
      return;
    } else {
      setRep(placeholderRep);
      setRepModalVisible(false);
    }
    // update the rep and repWeight state with the placeholder values and reset the placeholders
    setRep(placeholderRep);
    setRepWeight(placeholderRepWeight);
    setPlaceholderRep(0);
    setPlaceholderRepWeight(0);

    const networkState = await Network.getNetworkStateAsync();
    const isOnline =
      networkState.isConnected && networkState.isInternetReachable;

    let finalWorkoutSetId: number | null = null;
    try {
      if (isOnline) {
        // post data to backend db
        const response = await addNewSetToWorkoutExercise({
          workoutId: workoutId,
          exerciseId: activeExerciseId,
          reps: placeholderRep,
          weight: placeholderRepWeight
        });

        finalWorkoutSetId = response.workoutSetId ?? response.id;
        

        if (!finalWorkoutSetId) {
          console.error("Server did not return a valid workout set ID.");
          throw new Error("Server did not return a valid workout set ID.");
        }

        // save local change as synced
        await insertWorkoutSetLocally(
          workoutId,
          activeExerciseId,
          placeholderRep,
          placeholderRepWeight,
          finalWorkoutSetId,
          new Date().toISOString(),
          1, // set to synced
        );
      } else {
        // save local change as not synced
        finalWorkoutSetId = Date.now();
        await insertWorkoutSetLocally(
          workoutId,
          activeExerciseId,
          placeholderRep,
          placeholderRepWeight,
          null, 
          new Date().toISOString(),
          0, // set to not sync
        );

      }
    } catch (error) {
      console.error("Failed to add set online", error);
      // save local change as not synced
      finalWorkoutSetId = Date.now();
              await insertWorkoutSetLocally(
          workoutId,
          activeExerciseId,
          placeholderRep,
          placeholderRepWeight,
          null, 
          new Date().toISOString(),
          0, // set to not sync
        );
    }

    // Update the loggedSets state to include the new set
    const savedRep = placeholderRep;
    const savedWeight = placeholderRepWeight;
    
    
    const newSetItem: WorkoutSetItem = {
      workout_set_id: finalWorkoutSetId ?? Date.now(),
      workout_id: workoutId,
      exercise_id: activeExerciseId,
      reps: savedRep,
      weight: savedWeight,
      completed_at: new Date().toISOString(),
    };

    setLoggedSets((prevSets) => [...prevSets, newSetItem]);

    setRepModalVisible(false);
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
    console.log("is pressed");

    router.push({
      pathname: "/workouts_create", 
      params: {
        workoutId: String(id),
        scheduleId: workout?.schedule_id ? String(workout.schedule_id) : "",
        scheduleName: workout?.schedule_name ?? workout?.name ?? "Schedule",
        recurrenceType: workout?.recurrence_type ? String(workout.recurrence_type) : "0",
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
              const networkState = await Network.getNetworkStateAsync();
              const isOnline =
                networkState.isConnected && networkState.isInternetReachable;

              if (isOnline) {
                // delete from server first, then delete locally if successful
                await deleteWorkoutApi(id);
                await deleteWorkout(id);
              } else {
                console.log("[DeleteWorkout] Offline mode active.");

                // delete locally and mark for sync later
                await offlineDeleteWorkout(id);
              }
            } catch (error) {
              console.error(
                "[DeleteWorkout] ERROR CAUGHT: Failed to delete workout online",
                error,
              );

              await offlineDeleteWorkout(id);
            }
            router.replace("/workouts");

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
        onRequestClose={() => {
          Alert.alert("Modal has been closed.");
          setRepModalVisible(!repModalVisible);
        }}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Log Today's Weight</Text>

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
                label={`Enter weight`}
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
                onPress={() => handleConfirmRep()}
              >
                <Text style={styles.textStyle}>Confirm</Text>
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
          {"Description: " + workout.description}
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
