// Expo Router handles navigation between application screens.
import { Color, router } from "expo-router";

import {
  Pressable,
  StyleSheet,
  Text,
  View,
  ScrollView,
  Modal,
  Alert,
  FlatList,
  Image,
} from "react-native";
import { useState } from "react";
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";
import FormInput from "../components/forms/FormInput";

import { LineChart, yAxisSides } from "react-native-gifted-charts";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faDumbbell, faCalendar } from "@fortawesome/free-solid-svg-icons";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

// --------------------------------------------------------------------------

// Placeholder for workout history and progress tracking.
export default function HistoryScreen() {
  // Navigate to the workout section.
  const handlesHome = () => {
    router.push("/home");
  };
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
  const [currentWeight, setCurrentWeight] = useState<number>(154);
  const [placeholderWeight, setPlaceholderWeight] = useState<number>(154);
  const weightGoal = 150;
  const workoutCount = 12;
  const daysActiveInWeek = 5;

  // set toggles to show full workout and exercise list
  const [showAllWorkout, setShowAllWorkout] = useState(false);
  const [showAllPastExercises, setShowAllPastExercises] = useState(false);

  // WIP pass workout id to next screen for future development
  const handleDetailedWorkouts = (item: (typeof recentWorkouts)[0]) => {
    router.push({
      pathname: "/showDetailedWorkout",
      params: {
        workoutId: item.id,
      },
    });
  };

  // error msg function for log weight modal
  const [weightError, setWeightError] = useState<string>("");

  // log weight
  const handleConfirmWeight = () => {
    if (placeholderWeight <= 0) {
      setWeightError("Weight must be greater than 0.");
      return;
    }
    setCurrentWeight(placeholderWeight);
    setWeightError("");
    setLogWeightModalVisible(false);
  };

  const handleCloseModal = () => {
    setWeightError("");
    setLogWeightModalVisible(false);
  };

  // temp data to populate screen
  // for modal text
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

  // fake weight data for the chart
  const weightData = [
    {
      value: 170,
      date: "1 May 2026",
      label: "1 May",
      labelTextStyle: { color: "lightgray", width: 60 },
    },
    { value: 168, date: "20 May 2026" },
    {
      value: 166,
      date: "10 Jun 2026",
      label: "10 Jun",
      labelTextStyle: { color: "lightgray", width: 60 },
    },
    { value: 164, date: "1 Jul 2026" },
    {
      value: 162,
      date: "20 Jul 2026",
      label: "20 Jul",
      labelTextStyle: { color: "lightgray", width: 60 },
    },
    { value: 159, date: "12 Aug 2026" },
    {
      value: 157,
      date: "1 Sep 2026",
      label: "1 Sep",
      labelTextStyle: { color: "lightgray", width: 60 },
    },
    { value: 154, date: "22 Sep 2026" },
    {
      value: 151,
      date: "15 Oct 2026",
      label: "15 Oct",
      labelTextStyle: { color: "lightgray", width: 60 },
    },
  ];

  // for recent workouts
  interface Workout {
    name: string;
    weight: number;
    reps: number;
  }

  interface RecentWorkout {
    id: string;
    name: string;
    date: string;
    list: Workout[];
  }
  const [recentWorkouts] = useState<RecentWorkout[]>([
    {
      id: "1",
      name: "Upper Body Hypertrophy",
      date: "Sep 15, 2026 • 45 mins",
      list: [
        { name: "Bench Press", weight: 125, reps: 10 },
        { name: "Incline Dumbbell Press", weight: 40, reps: 12 },
        { name: "Dumbbell Flyes", weight: 25, reps: 15 },
      ],
    },
    {
      id: "2",
      name: "Leg Day Focus",
      date: "Sep 12, 2026 • 60 mins",
      list: [
        { name: "Squats", weight: 185, reps: 8 },
        { name: "Leg Press", weight: 200, reps: 10 },
        { name: "Lunges", weight: 30, reps: 12 },
      ],
    },
    {
      id: "3",
      name: "Back and Biceps",
      date: "Sep 10, 2026 • 30 mins",
      list: [
        { name: "Pull-Ups", weight: 0, reps: 10 },
        { name: "Barbell Rows", weight: 95, reps: 12 },
        { name: "Bicep Curls", weight: 25, reps: 15 },
      ],
    },
        {
      id: "4",
      name: "Rest day",
      date: "Sep 11, 2026 • 3000 mins",
      list: [
      ],
    },
  ]);

  // for past exercise
  interface PastExercise {
    id: string;
    name: string;
    date: string;
  }
  const [pastExercises] = useState<PastExercise[]>([
    {
      id: "1",
      name: "Bench Press",
      date: "Sep 15, 2026",
    },
    {
      id: "2",
      name: "Squats",
      date: "Sep 12, 2026",
    },
    {
      id: "3",
      name: "Pull-Ups",
      date: "Sep 10, 2026",
    },
    {
      id: "4",
      name: "Pull-Ups2",
      date: "Sep 12, 2026",
    },
  ]);

  //   sample data for the line chart, will be replaced with api call in the future for modal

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
          onRequestClose={() => {
            Alert.alert("Modal has been closed.");
            setPastExerciseModalVisible(!pastExerciseModalVisible);
          }}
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
                  style={[styles.modalButton]}
                  onPress={() =>
                    setPastExerciseModalVisible(!pastExerciseModalVisible)
                  }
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
                  label="Current Weight"
                  placeholder="Enter weight"
                  value={
                    placeholderWeight === 0 ? "" : String(placeholderWeight)
                  }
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
          {/* Title & Subtitle */}
          <View style={styles.headerContainer}>
            <Text style={styles.graphSubtitle}>Weight Progress</Text>
            <Text style={styles.graphTitle}>{currentWeight} lbs</Text>
          </View>

          {/* Chart Container with goal overlayed on top*/}
          <View style={styles.chartWrapper}>
            {/* Goal Weight Overlay Badge */}
            <View style={styles.goalWidget}>
              <Text style={styles.goalWidgetLabel}>Target</Text>
              <Text style={styles.goalWidgetValue}>{weightGoal} lbs</Text>
            </View>

            <LineChart
              data={weightData}
              adjustToWidth
              initialSpacing={10}
              endSpacing={10}
              yAxisOffset={100}
              maxValue={100}
              spacing={35}
              // set increment val
              stepValue={20}
              // set num of section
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
                pointerLabelComponent: (items: any) => {
                  return (
                    <View style={styles.chartPointerContainer}>
                      <Text style={styles.chartPointerText}>
                        {items[0].value} lbs
                      </Text>
                    </View>
                  );
                },
              }}
            />

            {/* log weight btn */}
            <Pressable
              style={styles.primaryAction}
              onPress={() => setLogWeightModalVisible(true)}
            >
              <Text style={styles.primaryActionText}>Log Today's Weight</Text>
            </Pressable>
          </View>

          {/* Data Cards */}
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

          <FlatList
            data={
              // See if the var is tru if it is use full list otherwise use 3 item in list
              showAllWorkout ? recentWorkouts : recentWorkouts.slice(0, 3)
            }
            scrollEnabled={false}
            renderItem={({ item: workout }) => (
              <View key={workout.id}>
                <Pressable
                  style={styles.activityRow}
                  onPress={() => handleDetailedWorkouts(workout)}
                >
                  <View>
                    <Text style={styles.activityWorkout}>{workout.name}</Text>
                    <Text style={styles.activityDate}>{workout.date}</Text>
                    <Text style={styles.exerciseCount}>
                      {workout.list.length} exercises
                    </Text>
                  </View>
                  <Text style={styles.activityArrow}>›</Text>
                </Pressable>
                <View style={styles.activityDivider} />
              </View>
            )}
          />
        </View>

        {/* if list count is longer then 3 show toggle otherwise nothing */}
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
            data={
              // See if the var is tru if it is use full list otherwise use 3 item in list
              showAllPastExercises ? pastExercises : pastExercises.slice(0, 3)
            }
            scrollEnabled={false}
            renderItem={({ item: exercise }) => (
              <View key={exercise.id}>
                <Pressable
                  style={styles.activityRow}
                  onPress={() => setPastExerciseModalVisible(true)}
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

      {/* -------------------------------------------------------------- */}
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

// --------------------------------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
    paddingHorizontal: Layout.screenPadding,
  },
  description: {
    color: Colors.textSecondary,
    fontSize: 16,
    textAlign: "center",
    marginBottom: Layout.spacingLg,
  },

  backButton: {
    backgroundColor: Colors.primary,
    borderRadius: Layout.borderRadiusMd,
    paddingHorizontal: Layout.spacingLg,
    paddingVertical: Layout.spacingMd,
  },

  // Main screen container.
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // Main scrolling content.
  // Bottom padding keeps the final section above the navigation bar.
  scrollContent: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Layout.spacingXl,
    paddingBottom: 110,
  },

  // Header places the page title and profile button side by side.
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

  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  profileButtonText: {
    fontSize: 20,
  },

  // Standard spacing between Home screen sections.
  section: {
    marginBottom: Layout.spacingXl,
  },

  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: Layout.spacingMd,
  },

  // Reusable information card style.
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusLg,
    padding: Layout.spacingLg,
  },

  workoutName: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: Layout.spacingMd,
  },

  exerciseText: {
    color: Colors.textSecondary,
    fontSize: 15,
    marginBottom: Layout.spacingSm,
  },

  // Main workout action button.
  primaryAction: {
    backgroundColor: Colors.primary,
    borderRadius: Layout.borderRadiusMd,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: Layout.spacingMd,
  },

  primaryActionText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },

  // Individual recent activity entry.
  activityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Layout.spacingMd,
  },

  activityDivider: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  activityWorkout: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },

  exerciseCount: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  activityDate: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: Layout.spacingXs,
  },

  activityArrow: {
    color: Colors.textSecondary,
    fontSize: 28,
  },

  // Fixed navigation bar displayed at the bottom of the screen.
  bottomNavigation: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,

    flexDirection: "row",
    justifyContent: "space-around",

    backgroundColor: Colors.background,

    borderTopWidth: 1,
    borderTopColor: Colors.border,

    paddingTop: 10,
    paddingBottom: 18,
  },

  navItem: {
    alignItems: "center",
    minWidth: 55,
  },

  navIcon: {
    fontSize: 20,
    marginBottom: 4,
  },

  navText: {
    color: Colors.textSecondary,
    fontSize: 11,
  },

  // Active navigation styling makes it clear
  // that the user is currently on Home.
  activeNavIcon: {
    color: Colors.primary,
    fontSize: 24,
    marginBottom: 2,
  },

  activeNavText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "700",
  },
  firstContainer: {
    width: "100%",
    marginBottom: 20,
  },
  headerContainer: {
    marginBottom: 12,
    width: "100%",
    alignItems: "flex-start",
  },
  graphTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.primary,
  },
  graphSubtitle: {
    fontSize: 14,
    color: Colors.secondary,
    marginTop: 2,
  },
  chartWrapper: {
    position: "relative",
    width: "100%",
    marginRight: 20,
    overflow: "hidden",
  },
  goalWidget: {
    position: "absolute",
    top: 10,
    right: 15,
    zIndex: 10,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
  },
  goalWidgetLabel: {
    fontSize: 10,
    fontWeight: "500",
    color: Colors.secondary,
    textTransform: "uppercase",
  },
  goalWidgetValue: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.primary,
  },
  chartPointerContainer: {
    height: 35,
    width: 80,
    backgroundColor: "#1F2937",
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  chartPointerText: {
    color: Colors.primary,
  },

  //
  cardContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: Layout.spacingLg,
  },
  dataCard: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 5,
    paddingTop: 10,
    paddingBottom: 10,
    marginHorizontal: 5,
    flex: 1,
  },
  dataCardTitle: {
    fontSize: 14,
    color: Colors.secondary,
    marginTop: 2,
  },
  dataCardSubtitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.primary,
  },
  listContainer: {
    marginTop: Layout.spacingLg,
  },
  listTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.textPrimary,
  },

  // list show more btn

  toggleButton: {
    paddingVertical: Layout.spacingMd,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Layout.spacingSm,
  },
  toggleButtonText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  // modal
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
  // log weight modal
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
  errorText: {
    color: Colors.warning,
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },

  // exercise container within modal
  modalExerciseContainer: {
    marginBottom: 10,
  },
  modalTitleText: {
    color: Colors.textPrimary,
    fontSize: wp("5%"),
    fontWeight: "700",
    marginBottom: 10,
  },
  modalExerciseText: {
    color: Colors.textPrimary,
    fontSize: wp("3%"),
    marginBottom: 5,
  },
  modalExerciseDescription: {
    color: Colors.textPrimary,
    fontSize: wp("3%"),
    marginBottom: 15,
  },
  boldText: {
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  exerciseImg: {
    width: 300,
    height: 300,
  },
});
