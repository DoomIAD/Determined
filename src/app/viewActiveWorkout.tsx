import React from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Modal,
  useWindowDimensions,
  GestureResponderEvent,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { Colors } from "@/constants/Colors";
import { Layout } from "../constants/Layout";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useEffect, useState } from "react";
import FormInput from "../components/forms/FormInput";

import {
  getWorkoutById,
  getExercisesForWorkout,
  getLoggedSetsForWorkout,
  deleteWorkout,
} from "@/db/workouts_main";

interface WorkoutOptionsMenuProps {
  workoutId: number;
  onEdit: (workoutId: number) => void;
  onDelete: (workoutId: number) => void;
}
interface ExerciseItem {
  workout_id: number;
  exercise_id: number;
  name: string;
  muscle_group: string | null;
  equipment: string | null;
  instructions: string[] | null;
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
  // go back to previous page
  const handleBacktrack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/workouts");
    }
  };

  // variable to store workout and exercisedata
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();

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

        console.log("Fetched Workout Data:", workoutData);
        console.log("Fetched Connected Exercises:", exercisesData);
        console.log("Fetched Logged Sets:", setsData);
        setMenuWorkoutId(Number(workoutId))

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

  const [placeholderRep, setPlaceholderRep] = useState<number>(0);
      // error msg function for log weight modal
  const [repError, setRepError] = useState<string>("");

  // log weight with error handling
  const handleConfirmRep = async () => {
    if (placeholderRep <= 0) {
      setRepError("Reps must be greater than 0.");
      return;
    }
    else{
        setRep(placeholderRep);
        setRepModalVisible(false);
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
    // onEdit(workoutId);
  };


    // Closes the workout options menu
  const closeMenu = () => setMenuWorkoutId(null);
  const [menuWorkoutId, setMenuWorkoutId] = useState<number | null>(null);

  // navigates user to the workout edit screen
  const handleEditWorkout = () => {
    if (menuWorkoutId === null) return;
    const id = menuWorkoutId;
    closeMenu();
    //router.push({ pathname: "/workouts_edit", params: { workoutId: id } });
    console.log("Editing workout:", id);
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
            // Deletes selected workout from the database
            await deleteWorkout(id);
            // go back to workouts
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
          <Ionicons name="ellipsis-vertical" color="#5B6D87" size={23} />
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
                  color={Colors.textPrimary}
                />
                <Text style={styles.menuText}>Edit</Text>
              </Pressable>

              <View style={styles.menuDivider} />

              <Pressable style={styles.menuItem} onPress={handleDeleteWorkout}>
                <Ionicons name="trash-outline" size={20} color="#D64545" />
                <Text style={[styles.menuText, { color: "#D64545" }]}>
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
      
                    <View style={styles.modalButtonContainer}>
                      <Pressable
                        style={[styles.modalButton]}
                        onPress={handleConfirmRep}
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
          {"Description: " + workout.description }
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

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, backgroundColor: "#fff" },

  //
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  errorText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },

  //   top container
  topComponent: {
    marginTop: 20,
  },
  //   back button styles
  backButtonContainer: {
    marginBottom: 20,
    marginTop: 25,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
  },

  backIcon: {
    color: Colors.primary,
    marginRight: 8,
  },

  backText: {
    fontSize: 16,
    color: Colors.primary,
  },

  moreButton: {
    position: "absolute",
    top: 12,
    right: 10,
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },

//   widget for edit and delete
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

  //   style for main container
  detailsContainer: {
    paddingVertical: 16,
    gap: 8,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 12,
  },
  workoutTitle: {
    flex: 1,
    fontSize: 28,
    fontWeight: "800",
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  createdDateText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  workoutDescription: {
    fontSize: 16,
    color: Colors.textSecondary,
    lineHeight: 22,
  },

  //   exercise list

  exercisesSection: {
    marginTop: 24,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 16,
    letterSpacing: -0.4,
  },
  exerciseListContent: {
    gap: 12,
  },
  exerciseCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#EAF0F7",
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  orderBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F0F4F8",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  orderBadgeText: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textSecondary,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  targetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  targetDot: {
    fontSize: 12,
    color: Colors.textSecondary,
  },

  loggedRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  targetBadgeText: {
    fontSize: 13,
    color: Colors.secondary,
    fontWeight: "500",
  },
  loggedBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.success,
    backgroundColor: Colors.background,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: "hidden",
  },
  logButton: {
    backgroundColor: Colors.primary ?? "#007AFF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 8,
  },
  logButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  dropdownToggle: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F0F4F8",
    alignItems: "center",
  },
  dropdownToggleText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.primary ?? "#007AFF",
  },
  instructionsBox: {
    marginTop: 8,
  },
  exerciseDetails: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  instructionsText: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },

// for modal
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalView: {
    margin: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    width: "90%",
  },
  modalButtonContainer: {
    width: "100%",
  },
  modalButton: {
    borderRadius: 20,
    padding: 10,
    backgroundColor: Colors.primary,
  },
  textStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  modalText: {
    marginBottom: 15,
    textAlign: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
    color: Colors.textPrimary,
  },
  inputContainer: {
    width: "100%",
    marginBottom: 16,
  },


});
