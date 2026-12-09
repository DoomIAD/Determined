import { useDetailedWorkoutStyles } from "@/components/theme/detailedworkoutThemes";
import { useTheme } from "@/components/theme/GetTheme";
import {
    getWorkoutExerciseDetails,
    getWorkoutName,
    type WorkoutExerciseDetail,
} from "@/db/workoutSets";
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { LineChart } from "react-native-gifted-charts";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";

// --------------------------------------------------------------------------

// One point per set done in THIS workout, labelled with the set number
const buildSetData = (sets: WorkoutExerciseDetail[]) =>
  sets.flatMap((set, index) =>
    set.weight_kg !== null
      ? [
          {
            value: set.weight_kg,
            label: String(set.set_number ?? index + 1),
          },
        ]
      : [],
  );

// Sets graph to be 2+/- the min/max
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

// --------------------------------------------------------------------------
// Sets done in this workout + a chart of those sets
type ExerciseCardProps = {
  sets: WorkoutExerciseDetail[];
};

function ExerciseCard({ sets }: ExerciseCardProps) {
  const styles = useDetailedWorkoutStyles();
  const { colors: Colors } = useTheme();
  const firstSet = sets[0];

  const loggedSets = sets.filter((set) => set.workout_set_id !== null);
  const setData = buildSetData(loggedSets);
  const yAxis = getYAxisBounds(setData.map((item) => item.value));

  return (
    <View style={styles.exerciseContainer}>
      {/* Exercise information */}
      <View style={styles.exerciseTextContainer}>
        <Text style={styles.exerciseTitleText}>{firstSet.exercise_name}</Text>

        {loggedSets.length > 0 ? (
          loggedSets.map((set, index) => (
            <View key={set.workout_set_id} style={styles.setRow}>
              <Text style={styles.exerciseText}>
                {set.set_number ?? index + 1}:{" "}
                {set.weight_kg !== null
                  ? `${set.weight_kg} kg`
                  : "Bodyweight"}{" "}
                ×{" "}
                {set.reps ?? "-"} reps
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.exerciseText}>No sets logged.</Text>
        )}
      </View>

      {/* Exercise graph */}
      <View style={styles.exerciseGraph}>

        <View style={styles.chartWrapper}>
          {setData.length > 0 ? (
            <LineChart
              data={setData}
              adjustToWidth
              width={wp("50%")}
              height={hp("15%")}
              yAxisOffset={yAxis.min}
              maxValue={yAxis.max - yAxis.min}
              yAxisColor={Colors.border}
              xAxisColor={Colors.border}
              xAxisLabelTextStyle={{
                color: Colors.secondaryText,
                fontSize: 10,
              }}
              noOfSections={5}
              color={Colors.primary}
              dataPointsColor={Colors.primary}
              dataPointsRadius={2}
              yAxisTextStyle={{ color: Colors.secondaryText }}
            />
          ) : (
            <Text style={styles.emptyChartText}>
              No weight logged for this workout.
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

// --------------------------------------------------------------------------

export default function ShowDetailedWorkoutScreen() {
  const styles = useDetailedWorkoutStyles(); // shared styles from GlobalStyles.ts
  const { workoutId, sessionId } = useLocalSearchParams<{
    workoutId?: string;
    sessionId?: string;
  }>();

  const [exercises, setExercises] = useState<WorkoutExerciseDetail[]>([]);
  const [workoutName, setWorkoutName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    setLoading(true);
    setErrorMessage(null);
    setExercises([]);
    setWorkoutName(null);

    if (!workoutId || !sessionId) {
      setErrorMessage("No workout session was selected.");
      setLoading(false);
      return () => {
        isActive = false;
      };
    }

    const id = Number(workoutId);
    const activeSessionId = Number(sessionId);
    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      !Number.isInteger(activeSessionId) ||
      activeSessionId <= 0
    ) {
      setErrorMessage("Invalid workout session selection.");
      setLoading(false);
      return () => {
        isActive = false;
      };
    }

    async function loadWorkout() {
      try {
        const [data, name] = await Promise.all([
          getWorkoutExerciseDetails(id, activeSessionId),
          getWorkoutName(id),
        ]);

        if (!isActive) return;

        if (name === null) {
          setErrorMessage("Workout not found.");
          return;
        }

        setExercises(data);
        setWorkoutName(name);
      } catch (error) {
        console.error("Failed to load workout details:", error);
        if (isActive) {
          setErrorMessage("Unable to load workout details. Please try again.");
        }
      } finally {
        if (isActive) setLoading(false);
      }
    }

    void loadWorkout();

    return () => {
      isActive = false;
    };
  }, [workoutId, sessionId]);

  const groupedExercises = exercises.reduce<
    Record<number, WorkoutExerciseDetail[]>
  >((groups, exercise) => {
    if (!groups[exercise.exercise_id]) {
      groups[exercise.exercise_id] = [];
    }

    groups[exercise.exercise_id].push(exercise);

    return groups;
  }, {});

  const exerciseGroups = Object.values(groupedExercises);

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Back button */}
        <View style={styles.backButtonContainer}>
          <Pressable onPress={() => router.back()}>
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

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Workout</Text>

            <Text style={styles.title}>{workoutName ?? "Workout"}</Text>
          </View>
        </View>

        {/* Loading */}
        {loading && (
          <View style={styles.messageContainer}>
            <Text style={styles.messageText}>Loading workout...</Text>
          </View>
        )}

        {/* Loading or lookup error */}
        {!loading && errorMessage && (
          <View style={styles.messageContainer}>
            <Text style={styles.messageText}>{errorMessage}</Text>
          </View>
        )}

        {/* No exercises */}
        {!loading &&
          !errorMessage &&
          workoutName !== null &&
          exerciseGroups.length === 0 && (
            <View style={styles.messageContainer}>
              <Text style={styles.messageText}>
                No exercises found for this workout.
              </Text>
            </View>
          )}

        {/* Exercises */}
        {!loading && !errorMessage && exerciseGroups.length > 0 && (
          <View style={styles.exerciseList}>
            {exerciseGroups.map((exerciseSets) => (
              <ExerciseCard
                key={exerciseSets[0].exercise_id}
                sets={exerciseSets}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

