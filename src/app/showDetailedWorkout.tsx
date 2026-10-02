import { Colors } from "@/constants/Colors";
import {
    WorkoutExerciseDetail,
    getWorkoutExerciseDetails,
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

export default function ShowDetailedWorkoutScreen() {
  const { workoutId } = useLocalSearchParams<{
    workoutId?: string;
  }>();

  const [exercises, setExercises] = useState<WorkoutExerciseDetail[]>([]);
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

        console.log("Loading workout:", id);

        const data = await getWorkoutExerciseDetails(id);

        console.log("Workout details:", data);

        setExercises(data);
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

  // Placeholder progression data for now.
  // This can later be replaced with data from getExerciseProgression().
  const progressionData = [
    { value: 65, date: "1 May 2026" },
    { value: 75, date: "20 May 2026" },
    { value: 95, date: "10 Jun 2026" },
    { value: 110, date: "1 Jul 2026" },
    { value: 115, date: "20 Jul 2026" },
    { value: 120, date: "12 Aug 2026" },
    { value: 125, date: "1 Sep 2026" },
    { value: 127.5, date: "22 Sep 2026" },
    { value: 130, date: "15 Oct 2026" },
  ];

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

            <Text style={styles.title}>
              {workoutId ? `Workout #${workoutId}` : "Workout"}
            </Text>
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
            <Text style={styles.messageText}>
              No workout was selected.
            </Text>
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
            {exerciseGroups.map((exerciseSets) => {
              const firstSet = exerciseSets[0];

              return (
                <View
                  key={firstSet.exercise_id}
                  style={styles.exerciseContainer}
                >
                  {/* Exercise information */}
                  <View style={styles.exerciseTextContainer}>
                    <Text style={styles.exerciseTitleText}>
                      {firstSet.exercise_name}
                    </Text>

                    {exerciseSets.map((set, index) => (
                      <View
                        key={set.workout_set_id}
                        style={styles.setRow}
                      >
                        <Text style={styles.exerciseText}>
                          {index + 1}:{" "}
                          {set.weight !== null
                            ? `${set.weight} lb`
                            : "Bodyweight"}{" "}
                          for{" "}
                          {set.reps !== null
                            ? `${set.reps} reps`
                            : "- reps"}
                        </Text>
                      </View>
                    ))}
                  </View>

                  {/* Exercise graph */}
                  <View style={styles.exerciseGraph}>
                    <View style={styles.percentileWidget}>
                      <Text style={styles.percentileWidgetValue}>
                        Top 35%
                      </Text>
                    </View>

                    <View style={styles.chartWrapper}>
                      <LineChart
                        data={progressionData}
                        adjustToWidth
                        stepValue={20}
                        width={100}
                        height={100}
                        yAxisOffset={50}
                        yAxisColor={Colors.textSecondary}
                        xAxisColor={Colors.textSecondary}
                        noOfSections={5}
                        color={Colors.primary}
                        dataPointsColor={Colors.primary}
                        dataPointsRadius={2}
                      />
                    </View>
                  </View>
                </View>
              );
            })}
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

  exerciseContainer: {
    flexDirection: "row",
    minHeight: hp("20%"),
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    marginBottom: 20,
    paddingBottom: 10,
  },

  exerciseTextContainer: {
    flex: 5,
    margin: 10,
    marginRight: 0,
    paddingRight: 0,
  },

  exerciseGraph: {
    flex: 5,
    justifyContent: "center",
    alignItems: "center",
  },

  chartWrapper: {
    marginRight: 60,
    marginTop: 40,
  },

  exerciseTitleText: {
    color: Colors.textPrimary,
    fontSize: wp("6%"),
    fontWeight: "700",
    marginBottom: 8,
  },

  setRow: {
    marginBottom: 3,
  },

  exerciseText: {
    color: Colors.textPrimary,
    fontSize: wp("3%"),
  },

  percentileWidget: {
    position: "absolute",
    top: 0,
    right: 5,
    zIndex: 10,
    backgroundColor: "#f3e7ff",
    borderRadius: 12,
    paddingHorizontal: 5,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: "#e5e7eb",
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