// Screen-level imports provide navigation, database access, React state/effects, icons, charts, reusable inputs, and shared styling constants.
// Expo Router handles navigation between application screens.
import { router } from "expo-router";

import { getGoalWeight, getUserId, updateGoalWeight } from "@/db/userAttributes";
import { getMostRecentWeight, getWeightHistory, setWeight, type WeightEntry } from "@/db/weight_entries";
import {
    getActiveDaysLast7,
    getCompletedWorkoutCount,
    getExerciseProgression,
    getExerciseSets,
    getPastExercises,
    getRecentWorkouts,
    type ExerciseProgression,
    type PastExercise,
    type RecentWorkout,
    type WorkoutSet,
} from "@/db/workoutSets";
import { faCalendar, faDumbbell } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import {
    Alert,
    FlatList,
    Image,
    Modal,
    Pressable,
    ScrollView,
    Text,
    View
} from "react-native";
import FormInput from "../components/forms/FormInput";
import { Colors } from "../constants/Colors";

import { useHistoryStyles } from "@/components/theme/historyThemes";
import useWeightUnits from "@/components/unitLocalization/useWeightUnits";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { useEffect } from "react";
import { LineChart } from "react-native-gifted-charts";
import { useUser } from "../context/UserContext";

// --------------------------------------------------------------------------

export default function HistoryScreen() {
  const styles = useHistoryStyles(); // shared styles from GlobalStyles.ts
  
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

  // set up var for data population
  const [pastExerciseModalVisible, setPastExerciseModalVisible] = useState(false);
  const [logWeightModalVisible, setLogWeightModalVisible] = useState(false);

  // New Weight related variables for the SQL connection
  const [goalWeightModalVisible, setGoalWeightModalVisible] = useState(false);
  const [weightGoal, setWeightGoal] = useState<number | null>(null);
  const [newGoalWeight, setNewGoalWeight] = useState<number>(0);
  const [goalWeightError, setGoalWeightError] = useState("");
  const [currentWeight, setCurrentWeight] = useState<WeightEntry | null>(null);
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>([]);
  const [placeholderWeight, setPlaceholderWeight] = useState<number>(154);

  // workoutSet related variables for sql
  const [recentWorkouts, setRecentWorkouts] = useState<RecentWorkout[]>([]);
  const [pastExercises, setPastExercises] = useState<PastExercise[]>([]);
  const [exerciseProgression, setExerciseProgression] = useState<ExerciseProgression[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<PastExercise | null>(null);
  const [exerciseSets, setExerciseSets] = useState<WorkoutSet[]>([]);

  // Stores the measured chart width so the weight chart can fit its parent container.
  const [weightChartWidth, setWeightChartWidth] = useState(0);

  // Replaces hard-coded values for user activity
  const [workoutCount, setWorkoutCount] = useState(0);
  const [daysActiveInWeek, setDaysActiveInWeek] = useState(0);

  const { unit, fromKg, toKg } = useWeightUnits();

  const { user } = useUser();

  //--------------------------------------------------------------------
  // Pulls values from DB and places into above
  useEffect(() => {
// Retrieve all initial history, weight, workout, and activity data from the database.
      async function loadHistory() {
          // Gets user_id, unless none available
          // const userId = await getUserId();
        const userId = user?.userId;
        if (typeof userId !== "number") {
          console.log("No valid user ID available yet.");
          return;
        }

          // Gets the goalWeight
          const goalWeight = await getGoalWeight();
          setWeightGoal(goalWeight);
          console.log(goalWeight);

          // Load all recorded weights for the weight chart.
          const history = await getWeightHistory(userId);
          setWeightHistory(history);

          // Load the most recent weight for the current-weight display.
          const current = await getMostRecentWeight(userId);
          setCurrentWeight(current);

        // Load the ten most recent completed workouts.
          const workouts = await getRecentWorkouts(10);
          setRecentWorkouts(workouts);

          // Load the ten most recent exercises.
          const exercises = await getPastExercises(10);
          setPastExercises(exercises);

          // Load the total number of completed workouts.
          setWorkoutCount(await getCompletedWorkoutCount());

          // Load the number of distinct active days during the last seven days.
          setDaysActiveInWeek(await getActiveDaysLast7());
      }

      loadHistory();
  }, []);
  //--------------------------------------------------------------------
  // Navigate to the detailed-workout screen and pass the selected workout ID.
  const handleDetailedWorkouts = (workout: RecentWorkout) => {
      router.push({
          pathname: "/showDetailedWorkout",
          params: {
              workoutId: String(workout.id),
          },
      });
  }

  // set toggles to show full workout and exercise list
  const [showAllWorkout, setShowAllWorkout] = useState(false);
  const [showAllPastExercises, setShowAllPastExercises] = useState(false);

  // error msg function for log weight modal
  const [weightError, setWeightError] = useState<string>("");

  // log weight with error handling
  const handleConfirmWeight = async () => {
    if (placeholderWeight <= 0) {
      setWeightError("Weight must be greater than 0.");
      return;
    }

    // gets userID (shouldn't really do much just for continuity between cloud and local)
    const userId = await getUserId();
    if (userId === null) {
        setWeightError("Unable to find user.");
        return;
    }

    // Save the entered weight for the current user.
    const weightKg = toKg(placeholderWeight);
    await setWeight({
        userId,
        weightKg,
    });

    // Updates SQL table with users inputed daily weight. Will replace today's weight if one has already been added
    const history = await getWeightHistory(userId);
    setWeightHistory(history);
    // Gets new most recent weight (the one just entered)
    const current = await getMostRecentWeight(userId);
    setCurrentWeight(current);
    setWeightError("");
    setLogWeightModalVisible(false);
  };

  // Past excercises modal handler
  const handlePastExercise = async (exercise: PastExercise) => {
      try {
          setSelectedExercise(exercise);
          const [sets, progression] = await Promise.all([
              getExerciseSets(exercise.id),
              getExerciseProgression(exercise.id),
          ]);
          setExerciseSets(sets);
          setExerciseProgression(progression);
          setPastExerciseModalVisible(true);
      } catch (error) {
          console.error("Failed to load exercise history:", error);
      }
  };

  // Function to save new goal within this screen to the attributes table
  const handleSaveGoalWeight = async () => {
    if (newGoalWeight <= 0) {
      setGoalWeightError("Goal weight must be greater than 0.");
      return;
    }

    try {
      const goalKg = toKg(newGoalWeight);
      await updateGoalWeight(goalKg);

      // Update local state so the new goal appears immediately
      setWeightGoal(goalKg);
      setGoalWeightError("");
      setGoalWeightModalVisible(false);
    } catch (error) {
      console.error("Failed to save goal weight:", error);
      setGoalWeightError("Unable to save goal weight.");
    }
  };

  // Close the exercise-history modal
  const handleClosePastExerciseModal = () => {
      setPastExerciseModalVisible(false);
      setSelectedExercise(null);
      setExerciseSets([]);
      setExerciseProgression([]);
  };

  // Uses SQL table data now instead of placeholders to cycle through weight data
  const weightData = weightHistory.map((entry) => ({
    value: fromKg(entry.weightKg),
    date: entry.entryDate,
  }));

  // Reduce progression records to one maximum-weight point per workout.
  const progressionData = Object.values(
    exerciseProgression.reduce((acc, entry) => {
      const workoutId = String(entry.workout_id);

      if (!acc[workoutId]) {
        acc[workoutId] = {
          value: entry.weight,
          date: entry.completed_at ?? "",
        };
      } else {
        // Keeps only the heaviest recordeded set (because it all about those stats baby!)
        acc[workoutId].value = Math.max(
          acc[workoutId].value,
          entry.weight
        );
      }

      return acc;
    }, {} as Record<string, { value: number; date: string }>)
  );


  // Find the minimum/maximum recorded value and then sets a min/max for the y_axis
  const getYAxisBounds = (values: number[]) => {
    if (values.length === 0) {
      return { min: 0, max: 10 };
    }

    const min = Math.min(...values);
    const max = Math.max(...values);
    return {
      min: min - 2,
      max: max + 2,
    };
  };

  // gets y_axis range for weight graph
  const weightYAxis = getYAxisBounds(
    weightData.map((item) => item.value)
  );

  // gets y_axis range for progression graph
  const progressionYAxis = getYAxisBounds(
    progressionData.map((item) => item.value)
  );
//===================================================================================
  return (
    <View style={styles.screen}>
      {/* Main page content.
          The extra bottom padding prevents content from being hidden
          behind the navigation bar. */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* modal for past exercise*/}
      <Modal
          animationType="slide"
          transparent={true}
          visible={pastExerciseModalVisible}
          onRequestClose={handleClosePastExerciseModal}
      >
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <Image
                source={{
                  uri: "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Alternate_Incline_Dumbbell_Curl/0.jpg",
                }}
                style={styles.exerciseImg}
                resizeMode="contain"
              />
              <View style={styles.modalExerciseContainer}>
                <Text style={styles.modalTitleText}>
                  Incline Dumbell Curl
                </Text>
                <Text style={styles.modalExerciseText}>
                  <Text style={styles.boldText}>Primary Muscle Group:</Text>{" "}
                  Lorem ipsum dolor sit, amet consectetur adipisicing elit.
                  Earum, tempora!
                </Text>
                <Text style={styles.modalExerciseText}>
                  <Text style={styles.boldText}>Secondary Muscle Group:</Text>{" "}
                  Lorem ipsum dolor sit amet consectetur adipisicing elit. Sed
                  aspernatur temporibus magni quia iure facere?
                </Text>
                <Text style={styles.modalExerciseDescription}>
                  <Text style={styles.boldText}>Instructions:</Text> Lorem,
                  ipsum dolor sit amet consectetur adipisicing elit. Neque
                  incidunt tempora facilis veritatis illo doloribus, soluta
                  dolore ratione enim nihil, a adipisci maxime nesciunt veniam
                  rem alias. Molestiae libero, sunt non assumenda, nostrum
                  possimus explicabo rem velit, in maxime mollitia harum quidem?
                  Suscipit, animi quibusdam? Consectetur numquam quos
                  necessitatibus culpa.
                </Text>
              </View>

              <View style={styles.modalButtonContainer}>
                <Pressable
                    style={styles.modalButton}
                    onPress={handleClosePastExerciseModal}
                >
                    <Text style={styles.textStyle}>Close</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        {/* modal for logging weight */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={logWeightModalVisible}
          onRequestClose={() => {
            Alert.alert("Modal has been closed.");
            setLogWeightModalVisible(!logWeightModalVisible);
          }}
        >
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Log Today's Weight</Text>

              <View style={styles.inputContainer}>
                <FormInput
                  label={`Current Weight (${unit})`}
                  placeholder="Enter weight"
                  onChangeText={(text) => {
                    const num = parseFloat(text);
                    setPlaceholderWeight(isNaN(num) ? 0 : num);
                    if (weightError) setWeightError(""); // Clear error on typing
                  }}
                  keyboardType="numeric"
                />
                {weightError ? (
                  <Text style={styles.errorText}>{weightError}</Text>
                ) : null}
              </View>

              <View style={styles.modalButtonContainer}>
                <Pressable
                  style={[styles.modalButton]}
                  onPress={handleConfirmWeight}
                >
                  <Text style={styles.textStyle}>Confirm</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        {/*New View modal for updating goal weight (just copied off of set weight)*/}
        <Modal
          animationType="slide"
          transparent={true}
          visible={goalWeightModalVisible}
          onRequestClose={() => setGoalWeightModalVisible(false)}
        >
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Set Weight Goal</Text>

              <View style={styles.inputContainer}>
                <FormInput
                  label={`Target Weight (${unit})`}
                  placeholder="Enter goal weight"
                  value={
                    newGoalWeight === 0 ? "" : String(newGoalWeight)
                  }
                  onChangeText={(text) => {
                    const num = parseFloat(text);

                    setNewGoalWeight(isNaN(num) ? 0 : num);   // restore this line

                    if (goalWeightError) {
                      setGoalWeightError("");
                    }
                  }}
                  keyboardType="numeric"
                />

                {goalWeightError ? (
                  <Text style={styles.errorText}>
                    {goalWeightError}
                  </Text>
                ) : null}
              </View>

              <View style={styles.modalButtonContainer}>
                <Pressable
                  style={styles.modalButton}
                  onPress={handleSaveGoalWeight}
                >
                  <Text style={styles.textStyle}>Save Goal</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
        {/* -------------------------------------------------------------- */}
        {/* Header */}

        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Analytics</Text>
            <Text style={styles.greeting}>Your fitness & progress log</Text>
          </View>

          {/* Temporary profile shortcut.
              This can later be replaced with an avatar or profile image. */}
          <Pressable style={styles.profileButton} onPress={handleProfile}>
            <Text style={styles.profileButtonText}>👤</Text>
          </Pressable>
        </View>

        {/* Charts */}
        <View style={styles.firstContainer}>
          {/* Title & Subtitle of weight chart */}
          <View style={styles.headerContainer}>
            <Text style={styles.graphSubtitle}>Weight Progress</Text>
            <Text style={styles.graphTitle}>
              {currentWeight ? `${fromKg(currentWeight.weightKg)} ${unit}` : "--"}    
            </Text>
          </View>

          {/* Chart Container with goal overlayed on top*/}
          <View
            style={[styles.chartWrapper]}
            onLayout={(event) => setWeightChartWidth(event.nativeEvent.layout.width)}
          >
            <Pressable
              style={styles.goalWidget}
              onPress={() => {
                setNewGoalWeight(weightGoal !== null ? fromKg(weightGoal) : 0);
                setGoalWeightError("");
                setGoalWeightModalVisible(true);
              }}
            >
              <Text style={styles.goalWidgetLabel}>Target</Text>
              <Text style={styles.goalWidgetValue}>
                {weightGoal !== null ? `${fromKg(weightGoal)} ${unit}` : "--"}
              </Text>
            </Pressable>

            {weightChartWidth > 0 && (
                <LineChart
                width={weightChartWidth - 50}
                yAxisLabelWidth={35}
                adjustToWidth
                data={weightData}
                disableScroll
                initialSpacing={10}
                endSpacing={10}
                yAxisOffset={weightYAxis.min}
                maxValue={weightYAxis.max - weightYAxis.min}
                noOfSections={5}
                color={Colors.primary}
                dataPointsColor={Colors.primary}
                dataPointsRadius={2}
                customDataPoint={() => (
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: Colors.primary,
                      borderWidth: 2,
                      borderColor: "white",
                    }}
                  />
                )}
                pointerConfig={{
                  autoAdjustPointerLabelPosition: true,
                  pointerColor: Colors.primary,
                  pointerLabelComponent: (items: any) => (
                    <View style={styles.chartPointerContainer}>
                      <Text style={styles.chartPointerText}>
                        {items[0].value.toFixed(1)} {unit}
                      </Text>
                    </View>
                  ),
                }}
              />
            )}

            <Pressable
              style={styles.primaryAction}
              onPress={() => setLogWeightModalVisible(true)}
            >
              <Text style={styles.primaryActionText}>
                Log Today's Weight
              </Text>
            </Pressable>
          </View>

          {/* Data Cards for total completed workouts an number of active days in last week */}
          <View style={styles.cardContainer}>
            <View style={styles.dataCard}>
              <View>
                <Text style={styles.dataCardTitle}>
                  <FontAwesomeIcon icon={faDumbbell} /> Workouts
                </Text>
              </View>
              <Text style={styles.dataCardSubtitle}>{workoutCount}</Text>
            </View>

            <View style={styles.dataCard}>
              <View>
                <Text style={styles.dataCardTitle}>
                  <FontAwesomeIcon icon={faCalendar} /> Active Days
                </Text>
              </View>
              <Text style={styles.dataCardSubtitle}>{daysActiveInWeek}/7</Text>
            </View>
          </View>
        </View>

        {/* Recent Workouts list */}
        <View style={styles.listContainer}>
          <Text style={styles.listTitle}>Recent Workouts</Text>
        </View> 
        <FlatList
          data={showAllWorkout ? recentWorkouts : recentWorkouts.slice(0, 3)}
          scrollEnabled={false}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item: workout }) => (
            <View>
              <Pressable
                style={styles.activityRow}
                onPress={() => handleDetailedWorkouts(workout)}
              >
                <View>
                  <Text style={styles.activityWorkout}>
                    {workout.name}
                  </Text>

                  <Text style={styles.activityDate}>
                    {workout.date ?? "Not completed"}
                  </Text>

                  <Text style={styles.exerciseCount}>
                    {workout.exerciseCount} exercises
                  </Text>
                </View>

                <Text style={styles.activityArrow}>›</Text>
              </Pressable>

              <View style={styles.activityDivider} />
            </View>
          )}
        />

        {/* Show toggle only when there are more than 3 workouts */}
        {recentWorkouts.length > 3 ? (
          <Pressable
            style={styles.toggleButton}
            onPress={() => setShowAllWorkout((prev) => !prev)}
          >
            <Text style={styles.toggleButtonText}>
              {showAllWorkout ? "Show Less" : "Show All"}
            </Text>
          </Pressable>
        ) : null}

        {/* Past exercises list */}
        <View style={styles.listContainer}>
          <Text style={styles.listTitle}>Past Exercises</Text>
          <FlatList
            data={showAllPastExercises ? pastExercises : pastExercises.slice(0, 3)}
            scrollEnabled={false}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item: exercise }) => (
              <View>
                <Pressable
                  style={styles.activityRow}
                  onPress={() => handlePastExercise(exercise)}
                >
                  <View>
                    <Text style={styles.activityWorkout}>{exercise.name}</Text>
                    <Text style={styles.activityDate}>{exercise.date}</Text>
                  </View>
                  <Text style={styles.activityArrow}>›</Text>
                </Pressable>
                <View style={styles.activityDivider} />
              </View>
            )}
          />

          {/* if list count is longer then 3 show toggle otherwise nothing */}
          {pastExercises.length > 3 ? (
            <Pressable
              style={styles.toggleButton}
              onPress={() => setShowAllPastExercises((prev) => !prev)}
            >
              <Text style={styles.toggleButtonText}>
                {showAllPastExercises ? "Show Less" : "Show All"}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
      {/* --------------------------------------------------------------------------- */}
      {/* Bottom Navigation */}

      <View style={styles.bottomNavigation}>
        <Pressable style={styles.navItem} onPress={handlesHome}>
          <Text style={styles.navIcon}>⌂</Text>
          <Text style={styles.navText}>Home</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleWorkouts}>
          <Text style={styles.navIcon}>🏋️</Text>
          <Text style={styles.navText}>Workouts</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleCoach}>
          <Text style={styles.navIcon}>✨</Text>
          <Text style={styles.navText}>Coach</Text>
        </Pressable>

        {/* History is the currently active screen. */}
        <Pressable style={styles.navItem}>
          <Text style={styles.activeNavIcon}>📊</Text>
          <Text style={styles.activeNavText}>History</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleProfile}>
          <Text style={styles.navIcon}>👤</Text>
          <Text style={styles.navText}>Profile</Text>
        </Pressable>
      </View>
    </View>
  );
}

