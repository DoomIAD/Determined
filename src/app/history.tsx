// Screen-level imports provide navigation, database access, React state/effects, icons, charts, reusable inputs, and shared styling constants.
// Expo Router handles navigation between application screens.
import { router } from "expo-router";

import { useTheme } from "@/components/theme/GetTheme";

import {
  getGoalWeight,
  getUserAttributes,
  getUserId,
  updateGoalWeight,
} from "@/db/userAttributes";
import {
  getMostRecentWeight,
  getWeightHistory,
  setWeight,
  type WeightEntry,
} from "@/db/weight_entries";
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
  View,
  TouchableOpacity,
} from "react-native";
import FormInput from "../components/forms/FormInput";

import { markWeightLoggedToday } from "@/components/notis/weightNotification";
import { useHistoryStyles } from "@/components/theme/historyThemes";
import useWeightUnits from "@/components/unitLocalization/useWeightUnits";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { useEffect } from "react";
import { LineChart } from "react-native-gifted-charts";
import { useUser } from "../context/UserContext";
import * as Network from "expo-network";
import { logWeightApi } from "@/api/weightEntry";
import { createOrUpdateUserAttributes } from "@/api/userAttributes";
import { getExerciseById, type Exercise } from "@/db/workouts_main";

// --------------------------------------------------------------------------

export default function HistoryScreen() {
  const { colors: Colors } = useTheme();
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
  const [pastExerciseModalVisible, setPastExerciseModalVisible] =
    useState(false);
  const [logWeightModalVisible, setLogWeightModalVisible] = useState(false);

  // New Weight related variables for the SQL connection
  const [goalWeightModalVisible, setGoalWeightModalVisible] = useState(false);
  const [weightGoal, setWeightGoal] = useState<number | null>(null);
  const [newGoalWeight, setNewGoalWeight] = useState<number>(0);
  const [goalWeightError, setGoalWeightError] = useState("");
  const [currentWeight, setCurrentWeight] = useState<WeightEntry | null>(null);
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>([]);
  const [placeholderWeight, setPlaceholderWeight] = useState<number>(0);

  // workoutSet related variables for sql
  const [recentWorkouts, setRecentWorkouts] = useState<RecentWorkout[]>([]);
  const [pastExercises, setPastExercises] = useState<PastExercise[]>([]);
  const [exerciseProgression, setExerciseProgression] = useState<
    ExerciseProgression[]
  >([]);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(
    null,
  );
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
  };

  // set toggles to show full workout and exercise list
  const [showAllWorkout, setShowAllWorkout] = useState(false);
  const [showAllPastExercises, setShowAllPastExercises] = useState(false);

  // error msg function for log weight modal
  const [weightError, setWeightError] = useState<string>("");

  // log weight with error handling
  const handleConfirmWeight = async () => {
    const networkState = await Network.getNetworkStateAsync();
    const isOnline =
      networkState.isConnected && networkState.isInternetReachable;

    if (placeholderWeight <= 0) {
      setWeightError("Weight must be greater than 0.");
      return;
    }

    const user = getUserId();
    const userId = user instanceof Promise ? await user : null;
    // gets userID (shouldn't really do much just for continuity between cloud and local)
    // const userId = await getUserId();

    if (userId === null) {
      setWeightError("Unable to find user.");
      return;
    }

    // Save the entered weight for the current user.
    const weightKg = toKg(placeholderWeight);

    try {
      if (isOnline) {
        // post data to backend db
        const response = await logWeightApi({
          userId: userId,
          weightKg: weightKg,
        });

        // save to local db
        await setWeight({
          userId,
          weightKg,
          synced: 1, // set to synced
        });
      } else {
        // save local change as not synced when offline
        await setWeight({
          userId,
          weightKg,
          synced: 0, // set to not sync
        });
      }
    } catch (error) {
      console.error("Error:", error);
      // save local change as not synced
      await setWeight({
        userId,
        weightKg,
        synced: 0, // set to not sync
      });
    }

    // Updates SQL table with users inputed daily weight. Will replace today's weight if one has already been added
    const history = await getWeightHistory(userId);
    setWeightHistory(history);
    // Gets new most recent weight (the one just entered)
    const current = await getMostRecentWeight(userId);
    await markWeightLoggedToday();
    setCurrentWeight(current);
    setWeightError("");
    setLogWeightModalVisible(false);
  };

  // Past excercises modal handler
  const handlePastExercise = async (exercise: PastExercise) => {
    try {
      const currentExercise = await getExerciseById(exercise.id);
      setSelectedExercise(currentExercise);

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

    const goalKg = toKg(newGoalWeight);
    const userId = user?.userId || null;

    if (!userId) {
      console.error("User ID is not available.");
      return;
    }
    const attributes = await getUserAttributes(userId ?? 0);
    const networkState = await Network.getNetworkStateAsync();
    const isOnline =
      networkState.isConnected && networkState.isInternetReachable;

    try {
      if (isOnline) {
        // format the birthdate to ensure it's in the correct format for the backend
        let rawBirthdate = attributes?.birthdate ?? "";
        let formattedBirthdate = rawBirthdate.includes("T")
          ? rawBirthdate.split("T")[0]
          : rawBirthdate;

        // post data to backend db
        await createOrUpdateUserAttributes({
          userId: userId,
          birthdate: formattedBirthdate,
          gender: attributes?.gender ?? "other",
          heightCm: attributes?.height_cm ?? 0,
          weightKg: attributes?.weight_kg ?? 0,
          neckCircumference: attributes?.neck_circumference ?? 0,
          waistCircumference: attributes?.waist_circumference ?? 0,
          goalWeight: goalKg,
        });
        // save to local db
        await updateGoalWeight(goalKg, 1); // set to synced
      } else {
        // save local change as not synced when offline
        await updateGoalWeight(goalKg, 0); // set to not synced
      }
    } catch (error) {
      console.error("Error:", error);
      // save local change as not synced
      await updateGoalWeight(goalKg, 0); // set to not synced
    }
    // Update local state so the new goal appears immediately
    setWeightGoal(goalKg);
    setGoalWeightError("");
    setGoalWeightModalVisible(false);
  };

  // Close the exercise-history modal
  const handleClosePastExerciseModal = () => {
    setPastExerciseModalVisible(false);
    setSelectedExercise(null);
    setExerciseSets([]);
    setExerciseProgression([]);
  };

  // Formats the date label into simple mm/dd
  const formatDateLabel = (raw: string) => {
    const [, month, day] = raw.split(/[T ]/)[0].split("-");
    if (!month || !day) return raw;
    return `${Number(month)}/${Number(day)}`;
  };

  // "2026-10-14" -> local Date
  const parseDate = (raw: string) => {
    const [y, m, d] = raw.split(/[T ]/)[0].split("-").map(Number);
    return new Date(y, m - 1, d);
  };

  // One point per calendar day. Days with no entry are interpolated and flagged isReal: false.
  const buildDailySeries = (history: WeightEntry[]) => {
    const series: { value: number; date: Date; isReal: boolean }[] = [];

    history.forEach((entry) => {
      const date = parseDate(entry.entryDate ?? "");
      const value = fromKg(entry.weightKg);
      const prev = series[series.length - 1];

      if (prev) {
        const gap = Math.round(
          (date.getTime() - prev.date.getTime()) / 86400000,
        );
        for (let k = 1; k < gap; k++) {
          series.push({
            value: prev.value + ((value - prev.value) * k) / gap,
            date: new Date(
              prev.date.getFullYear(),
              prev.date.getMonth(),
              prev.date.getDate() + k,
            ),
            isReal: false,
          });
        }
      }

      series.push({ value, date, isReal: true });
    });

    return series;
  };

  // Only chart the last 30 days
  const cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - 30);

  const recentHistory = weightHistory.filter(
    (entry) => parseDate(entry.entryDate ?? "") >= cutoff,
  );

  const dailySeries = buildDailySeries(recentHistory);

  const labelStep = Math.max(1, Math.ceil(dailySeries.length / 7));

  const weightData = dailySeries.map((point, index) => ({
    value: point.value,
    isReal: point.isReal,
    labelComponent:
      index % labelStep === 0
        ? () => (
            <View style={{ width: 44, marginLeft: -14, alignItems: "center" }}>
              <Text
                numberOfLines={1}
                style={{ color: Colors.secondaryText, fontSize: 12 }}
              >
                {point.date.getMonth() + 1}/{point.date.getDate()}
              </Text>
            </View>
          )
        : undefined,
  }));

  // Reduce progression records to one maximum-weight point per workout.
  const progressionData = Object.values(
    exerciseProgression.reduce(
      (acc, entry) => {
        const workoutId = String(entry.workout_id);

        if (!acc[workoutId]) {
          acc[workoutId] = {
            value: entry.weight,
            date: entry.completed_at ?? "",
          };
        } else {
          // Keeps only the heaviest recordeded set (because it all about those stats baby!)
          acc[workoutId].value = Math.max(acc[workoutId].value, entry.weight);
        }

        return acc;
      },
      {} as Record<string, { value: number; date: string }>,
    ),
  );

  // Find the minimum/maximum recorded value and then sets a min/max for the y_axis
  const getYAxisBounds = (values: number[], sections = 5, padding = 2) => {
    if (values.length === 0) {
      return { min: 0, max: sections * 2 };
    }

    const min = Math.max(0, Math.floor(Math.min(...values)) - padding);
    const rawMax = Math.ceil(Math.max(...values)) + padding;

    // Whole-number step size that covers the full range
    const step = Math.max(1, Math.ceil((rawMax - min) / sections));

    return {
      min,
      max: min + step * sections,
    };
  };

  // gets y_axis range for weight graph
  const weightYAxis = getYAxisBounds(weightData.map((item) => item.value));

  // gets y_axis range for progression graph
  const progressionYAxis = getYAxisBounds(
    progressionData.map((item) => item.value),
  );
  // helper func to parse json array
  const formatArrayField = (fieldValue?: string | null): string => {
    if (!fieldValue) return "";
    let result = "";

    try {
      const parsed = JSON.parse(fieldValue);
      if (Array.isArray(parsed)) {
        result = parsed.filter(Boolean).join(", ");
      } else {
        result = fieldValue;
      }
    } catch (e) {
      result = fieldValue.replace(/[\[\]"]/g, "").trim();
    }

    return result.charAt(0).toUpperCase() + result.slice(1);
  };

  const getFirstExerciseImage = (
    imagesField: string | null | undefined,
  ): string | null => {
    if (!imagesField) return null;
    try {
      const parsed = JSON.parse(imagesField);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${parsed[0]}`;
      }
    } catch (e) {
      console.error("Failed to parse exercise images:", e);
    }
    return null;
  };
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
                  uri: getFirstExerciseImage(selectedExercise?.images) || "",
                }}
                style={styles.exerciseImg}
                resizeMode="contain"
              />
              <View style={styles.modalExerciseContainer}>
                <Text style={styles.modalTitleText}>
                  {selectedExercise?.name}
                </Text>
                <Text style={styles.modalExerciseText}>
                  <Text style={styles.boldText}>Level:</Text>{" "}
                  {formatArrayField(selectedExercise?.level)}
                </Text>
                <Text style={styles.modalExerciseText}>
                  <Text style={styles.boldText}>Force:</Text>{" "}
                  {formatArrayField(selectedExercise?.force)}
                </Text>
                <Text style={styles.modalExerciseText}>
                  <Text style={styles.boldText}>Category:</Text>{" "}
                  {formatArrayField(selectedExercise?.category)}
                </Text>
                <Text style={styles.modalExerciseText}>
                  <Text style={styles.boldText}>Equupment Needed:</Text>{" "}
                  {formatArrayField(selectedExercise?.equipment)}
                </Text>
                <Text style={styles.modalExerciseText}>
                  <Text style={styles.boldText}>Primary Muscle Group:</Text>{" "}
                  {formatArrayField(selectedExercise?.primary_muscles)}
                </Text>
                {formatArrayField(selectedExercise?.secondary_muscles) ? (
                  <Text style={styles.modalExerciseText}>
                    <Text style={styles.boldText}>Secondary Muscle Group:</Text>{" "}
                    {formatArrayField(selectedExercise?.secondary_muscles)}
                  </Text>
                ) : null}
                <Text style={styles.modalExerciseDescription}>
                  <Text style={styles.boldText}>Instructions:</Text>
                  {formatArrayField(selectedExercise?.instructions)}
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
                  value={newGoalWeight === 0 ? "" : String(newGoalWeight)}
                  onChangeText={(text) => {
                    const num = parseFloat(text);

                    setNewGoalWeight(isNaN(num) ? 0 : num); // restore this line

                    if (goalWeightError) {
                      setGoalWeightError("");
                    }
                  }}
                  keyboardType="numeric"
                />

                {goalWeightError ? (
                  <Text style={styles.errorText}>{goalWeightError}</Text>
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
        </View>

        {/* Charts */}
        <View style={styles.firstContainer}>
          {/* Title & Subtitle of weight chart */}
          <View style={styles.headerContainer}>
            <Text style={styles.graphSubtitle}>Weight Progress</Text>
            <Text style={styles.graphTitle}>
              {currentWeight
                ? `${fromKg(currentWeight.weightKg)} ${unit}`
                : "No Weight Logged Yet"}
            </Text>
          </View>

          {/* Chart Container with goal overlayed on top*/}
          <View
            style={[styles.chartWrapper]}
            onLayout={(event) =>
              setWeightChartWidth(event.nativeEvent.layout.width)
            }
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
              {weightGoal !== null ? (
                <Text style={styles.goalWidgetValue}>
                  {`${fromKg(weightGoal)} ${unit}`}
                </Text>
              ) : (
                <Text style={styles.goalWidgetValue}>
                  Click here to set target weight
                </Text>
              )}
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
                formatYLabel={(label: string) =>
                  String(Math.round(Number(label)))
                }
                color={Colors.primary}
                dataPointsColor={Colors.primary}
                dataPointsRadius={2}
                xAxisLabelTextStyle={{ color: Colors.secondaryText }}
                yAxisTextStyle={{ color: Colors.secondaryText }}
                xAxisColor={Colors.border}
                yAxisColor={Colors.border}
                customDataPoint={(item: any) =>
                  item.isReal ? (
                    <View
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: Colors.primary,
                        borderWidth: 2,
                        borderColor: Colors.background,
                      }}
                    />
                  ) : (
                    <View />
                  )
                }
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
              <Text style={styles.primaryActionText}>Log Today's Weight</Text>
            </Pressable>
          </View>

          {/* Data Cards for total completed workouts an number of active days in last week */}
          <View style={styles.cardContainer}>
            <View style={styles.dataCard}>
              <View>
                <Text style={styles.dataCardTitle}>
                  <FontAwesomeIcon
                    icon={faDumbbell}
                    color={Colors.primaryText}
                  />{" "}
                  Workouts
                </Text>
              </View>
              <Text style={styles.dataCardSubtitle}>{workoutCount}</Text>
            </View>

            <View style={styles.dataCard}>
              <View>
                <Text style={styles.dataCardTitle}>
                  <FontAwesomeIcon
                    icon={faCalendar}
                    color={Colors.primaryText}
                  />{" "}
                  Active Days
                </Text>
              </View>
              <Text style={styles.dataCardSubtitle}>{daysActiveInWeek}/7</Text>
            </View>
          </View>
        </View>

        {(!recentWorkouts || recentWorkouts.length === 0) &&
        (!pastExercises || pastExercises.length === 0) ? (
          <View style={styles.emptyActivityContainer}>
            <Text style={styles.emptyActivityText}>
              No recent workouts or exercises yet. Go to Workouts to add one.
            </Text>
            <TouchableOpacity
              style={styles.emptyActivityButton}
              onPress={() => router.push("/workouts")}
            >
              <Text style={styles.emptyActivityButtonText}>Go to Workouts</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Recent Workouts list */}
        {(!recentWorkouts || recentWorkouts.length === 0) &&
        (!pastExercises || pastExercises.length === 0) ? null : (
          <View style={styles.listContainer}>
            <Text style={styles.listTitle}>Recent Workouts</Text>
          </View>
        )}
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
                  <Text style={styles.activityWorkout}>{workout.name}</Text>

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
          {(!recentWorkouts || recentWorkouts.length === 0) &&
          (!pastExercises || pastExercises.length === 0) ? null : (
            <Text style={styles.listTitle}>Past Exercises</Text>
          )}

          <FlatList
            data={
              showAllPastExercises ? pastExercises : pastExercises.slice(0, 3)
            }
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
          <Image
            source={require("@/assets/images/house.png")}
            style={styles.navIcon}
            resizeMode="contain"
          />
          <Text style={styles.navText}>Home</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleWorkouts}>
          <Image
            source={require("@/assets/images/dumbbell.png")}
            style={styles.navIcon}
            resizeMode="contain"
          />
          <Text style={styles.navText}>Workouts</Text>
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
        <Pressable style={styles.navItem}>
          <Image
            source={require("@/assets/images/chart.png")}
            style={styles.activeNavIcon}
            resizeMode="contain"
          />
          <Text style={styles.activeNavText}>History</Text>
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
