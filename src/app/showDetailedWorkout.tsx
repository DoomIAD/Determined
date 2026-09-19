import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ScrollView,
} from "react-native";
import { Color, useLocalSearchParams } from "expo-router";
import { Layout } from "../constants/Layout";
import { Colors } from "@/constants/Colors";
import { router } from "expo-router";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { LineChart, yAxisSides } from "react-native-gifted-charts";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

export default function ShowDetailedWorkoutScreen() {
  // get workoutId from the query params
  const { workoutId } = useLocalSearchParams<{
    workoutId?: string;
  }>();

  //   sample data for now, will be replaced with api call in the future
  const sampleExercises = [
    {
      id: "1",
      name: "Bench Press",
      sets: [
        { repId: "1", reps: 10, weight: 100 },
        { repId: "2", reps: 8, weight: 110 },
        { repId: "3", reps: 6, weight: 120 },
      ],
    },
  ];

  //   sample data for the line chart, will be replaced with api call in the future
  const progressionData = [
    {
      value: 65,
      date: "1 May 2026",
    },
    { value: 75, date: "20 May 2026" },
    {
      value: 95,
      date: "10 Jun 2026",
    },
    { value: 110, date: "1 Jul 2026" },
    {
      value: 115,
      date: "20 Jul 2026",
    },
    { value: 120, date: "12 Aug 2026" },
    {
      value: 125,
      date: "1 Sep 2026",
    },
    { value: 127.5, date: "22 Sep 2026" },
    {
      value: 130,
      date: "15 Oct 2026",
    },
  ];

  //   future implementation to get exercises from the workoutId
  const getExercisesFromWorkoutId = (workoutId: string) => {
    // make an api call in the future to get list of exercises from the workoutId
  };
  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.backButtonContainer}>
          <Pressable onPress={() => router.back()}>
            <FontAwesomeIcon
              icon={faCircleArrowLeft}
              style={styles.backIcon}
              size={30}
            />
            <Text style={styles.backText}> Go Back</Text>
          </Pressable>
        </View>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Featured Routine</Text>
            <Text style={styles.title}>Upper Body Hypertrophy</Text>
          </View>
        </View>

        <View style={styles.exerciseList}>



          <View style={styles.exerciseContainer}>
            <View style={styles.exerciseTextContainer}>
              <Text style={styles.exerciseTitleText}>
                {sampleExercises[0].name}
              </Text>
              {/* Map through sets array */}
              {sampleExercises[0].sets.map((set, index) => (
                <View key={set.repId}>
                  <Text style={styles.exerciseText}>
                    {index + 1}: {set.weight} lb for {set.reps} reps
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.exerciseGraph}>
              <View style={styles.percentileWidget}>
                <Text style={styles.percentileWidgetValue}>Top 35%</Text>
              </View>
              <View style={styles.chartWrapper}>
                <LineChart
                  data={progressionData}
                  adjustToWidth
                  // set increment val
                  stepValue={20}
                  // set num of section
                  width={100}
                  height={100}
                  yAxisOffset={50}
                  yAxisColor={Colors.textSecondary}
                  xAxisColor={Colors.textSecondary}
                  //   hideYAxisText
                  noOfSections={5}
                  color={Colors.primary}
                  dataPointsColor={Colors.primary}
                  dataPointsRadius={2}
                />
              </View>
            </View>
          </View>



          <View style={styles.exerciseContainer}>
            <View style={styles.exerciseTextContainer}>
              <Text style={styles.exerciseTitleText}>
                {sampleExercises[0].name}
              </Text>
              {/* Map through sets array */}
              {sampleExercises[0].sets.map((set, index) => (
                <View key={set.repId}>
                  <Text style={styles.exerciseText}>
                    {index + 1}: {set.weight} lb for {set.reps} reps
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.exerciseGraph}>
              <View style={styles.percentileWidget}>
                <Text style={styles.percentileWidgetValue}>Top 35%</Text>
              </View>
              <View style={styles.chartWrapper}>
                <LineChart
                  data={progressionData}
                  adjustToWidth
                  // set increment val
                  stepValue={20}
                  // set num of section
                  width={100}
                  height={100}
                  yAxisOffset={50}
                  yAxisColor={Colors.textSecondary}
                  xAxisColor={Colors.textSecondary}
                  //   hideYAxisText
                  noOfSections={5}
                  color={Colors.primary}
                  dataPointsColor={Colors.primary}
                  dataPointsRadius={2}
                />
              </View>
            </View>

            
          </View>





                    <View style={styles.exerciseContainer}>
            <View style={styles.exerciseTextContainer}>
              <Text style={styles.exerciseTitleText}>
                {sampleExercises[0].name}
              </Text>
              {/* Map through sets array */}
              {sampleExercises[0].sets.map((set, index) => (
                <View key={set.repId}>
                  <Text style={styles.exerciseText}>
                    {index + 1}: {set.weight} lb for {set.reps} reps
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.exerciseGraph}>
              <View style={styles.percentileWidget}>
                <Text style={styles.percentileWidgetValue}>Top 35%</Text>
              </View>
              <View style={styles.chartWrapper}>
                <LineChart
                  data={progressionData}
                  adjustToWidth
                  // set increment val
                  stepValue={20}
                  // set num of section
                  width={100}
                  height={100}
                  yAxisOffset={50}
                  yAxisColor={Colors.textSecondary}
                  xAxisColor={Colors.textSecondary}
                  //   hideYAxisText
                  noOfSections={5}
                  color={Colors.primary}
                  dataPointsColor={Colors.primary}
                  dataPointsRadius={2}
                />
              </View>
            </View>

            
          </View>

          


          
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#FFF", marginTop: 50 },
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
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 16,
  },
  // Main scrolling content.
  // Bottom padding keeps the final section above the navigation bar.
  scrollContent: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Layout.spacingXl,
    paddingBottom: 110,
  },
  //   back btn styles
  backButtonContainer: {
    flexDirection: "row",
    marginBottom: 20,
  },

  backIcon: {
    color: Colors.primary,
    marginRight: 8,
    alignSelf: "center",
  },
  backText: {
    fontSize: 16,
    color: Colors.primary,
    alignSelf: "center",
  },
  exerciseList: {
    flexDirection: "column",
  },
  exerciseContainer: {
    flexDirection: "row",
    height: hp("20%"),
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    marginBottom: 20,
    paddingBottom: 10,
  },
  exerciseTextContainer: {
    // height: 100,
    flex: 5,
    // backgroundColor: Colors.primary,
    // marginBottom: 20,
    margin: 10,
    marginRight: 0,
    paddingRight: 0,
  },

  exerciseGraph: {
    flex: 5,
    // backgroundColor: Colors.secondary,
    justifyContent: "center",
    alignItems: "center",
    // marginTop: 20,
  },
  chartWrapper: {
    marginRight: 60,
    marginTop: 40,
  },
  exerciseTitleText: {
    color: Colors.textPrimary,
    fontSize: wp("6%"),
    fontWeight: "700",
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
});
