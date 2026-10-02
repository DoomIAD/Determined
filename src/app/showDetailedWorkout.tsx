import { Colors } from "@/constants/Colors";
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
    StyleSheet,
    Text,
    View,
} from "react-native";
import { LineChart } from "react-native-gifted-charts";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { Layout } from "../constants/Layout";

// --------------------------------------------------------------------------
// Chart helpers (y-axis logic matches the progression modal in history.tsx)
// --------------------------------------------------------------------------

// One point per set done in THIS workout, labelled with the set number.
// Sets without a weight (bodyweight) can't be plotted, so they are skipped.
const buildSetData = (sets: WorkoutExerciseDetail[]) =>
  sets.flatMap((set, index) =>
    set.weight !== null
      ? [{ value: set.weight, label: String(index + 1) }]
      : []
  );

const getYAxisBounds = (values: number[]) => {
  if (values.length === 0) {
    return { min: 0, max: 10 };
  }

  const min = Math.min(...values);
  const max = Math.max(...values);

  // Add 2 below the minimum and 2 above the maximum
  return {
    min: min - 2,
    max: max + 2,
  };
};

// --------------------------------------------------------------------------
// One exercise card: the sets done in this workout + a chart of those sets
// --------------------------------------------------------------------------

type ExerciseCardProps = {
  sets: WorkoutExerciseDetail[];
};

function ExerciseCard({ sets }: ExerciseCardProps) {
  const firstSet = sets[0];

  // getWorkoutExerciseDetails LEFT JOINs workout_sets, so an exercise with no
  // logged sets comes back as one row with null set columns. Ignore those.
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
                {index + 1}:{" "}
                {set.weight !== null ? `${set.weight} kg` : "Bodyweight"} ×{" "}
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
        <View style={styles.percentileWidget}>
          {/* Placeholder until percentile data exists */}
          <Text style={styles.percentileWidgetValue}>Top 35%</Text>
        </View>

        <View style={styles.chartWrapper}>
          {setData.length > 0 ? (
            <LineChart
              data={setData}
              adjustToWidth
              width={wp("50%")}
              height={hp("15%")}
              yAxisOffset={yAxis.min}
              maxValue={yAxis.max - yAxis.min}
              yAxisColor={Colors.textSecondary}
              xAxisColor={Colors.textSecondary}
              xAxisLabelTextStyle={{
                color: Colors.textSecondary,
                fontSize: 10,
              }}
              noOfSections={5}
              color={Colors.primary}
              dataPointsColor={Colors.primary}
              dataPointsRadius={2}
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
  const { workoutId } = useLocalSearchParams<{
    workoutId?: string;
  }>();

  const [exercises, setExercises] = useState<WorkoutExerciseDetail[]>([]);
  const [workoutName, setWorkoutName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!workoutId) {
      setLoading(false);
      return;
    }

    async function loadWorkout() {
      try {
        const id = Number(workoutId);

        if (!Number.isFinite(id)) {
          console.error("Invalid workout ID:", workoutId);
          setLoading(false);
          return;
        }

        const [data, name] = await Promise.all([
          getWorkoutExerciseDetails(id),
          getWorkoutName(id),
        ]);

        setExercises(data);
        setWorkoutName(name);
      } catch (error) {
        console.error("Failed to load workout:", error);
      } finally {
        setLoading(false);
      }
    }

    loadWorkout();
  }, [workoutId]);

  /*
   * Group the database rows by exercise.
   *
   * The database returns something like:
   *
   * [
   *   { exercise_id: 1, exercise_name: "Bench Press", ... },
   *   { exercise_id: 1, exercise_name: "Bench Press", ... },
   *   { exercise_id: 2, exercise_name: "Squat", ... },
   * ]
   *
   * We want:
   *
   * Bench Press
   *   Set 1
   *   Set 2
   *
   * Squat
   *   Set 1
   */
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

        {/* No workout ID */}
        {!loading && !workoutId && (
          <View style={styles.messageContainer}>
            <Text style={styles.messageText}>No workout was selected.</Text>
          </View>
        )}

        {/* No exercises */}
        {!loading && workoutId && exerciseGroups.length === 0 && (
          <View style={styles.messageContainer}>
            <Text style={styles.messageText}>
              No exercises found for this workout.
            </Text>
          </View>
        )}

        {/* Exercises */}
        {!loading && exerciseGroups.length > 0 && (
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
    marginTop: 50,
  },

  scrollContent: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Layout.spacingXl,
    paddingBottom: 110,
  },

  backButtonContainer: {
    marginBottom: 20,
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

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Layout.spacingXl,
  },

  greeting: {
    color: Colors.textSecondary,
    fontSize: 14,
  },

  title: {
    color: Colors.textPrimary,
    fontSize: 32,
    fontWeight: "700",
  },

  exerciseList: {
    flexDirection: "column",
  },

  // Exercise card: laid out like the progression modal in history.tsx
  // (text on top, chart underneath, percentile badge in the top-right).
  exerciseContainer: {
    flexDirection: "column",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    marginBottom: 20,
    paddingBottom: 20,
  },

  exerciseTextContainer: {
    margin: 20,
    marginRight: 10,
    marginLeft: wp("12%"),
  },

  exerciseTitleText: {
    color: Colors.textPrimary,
    fontSize: wp("5%"),
    fontWeight: "700",
  },

  setRow: {
    marginBottom: 3,
  },

  exerciseText: {
    color: Colors.textPrimary,
    fontSize: wp("3%"),
  },

  exerciseGraph: {
    justifyContent: "center",
    alignItems: "center",
  },

  chartWrapper: {
    alignItems: "center",
    overflow: "visible",
  },

  emptyChartText: {
    color: Colors.textSecondary,
  },

  percentileWidget: {
    position: "absolute",
    top: -20,
    right: 18,
    zIndex: 10,
    backgroundColor: Colors.primaryLight,
    borderRadius: 12,
    paddingHorizontal: 5,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    marginTop: 5,
  },

  percentileWidgetValue: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.primary,
  },

  messageContainer: {
    paddingVertical: 30,
    alignItems: "center",
  },

  messageText: {
    color: Colors.textSecondary,
    fontSize: 16,
  },
});