// Expo Router handles navigation between application screens.
import { router } from "expo-router";

import { Pressable, StyleSheet, Text, View, ScrollView } from "react-native";

import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

import { LineChart, yAxisSides } from "react-native-gifted-charts";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faDumbbell, faCalendar } from "@fortawesome/free-solid-svg-icons";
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

  // Navigate to workout history and progress.
  const handleHistory = () => {
    router.push("/history");
  };

  // Navigate to the AI coaching section.
  const handleCoach = () => {
    router.push("/coach");
  };

  // Navigate to the user profile screen.
  const handleProfile = () => {
    router.push("/profile");
  };

  const recentWorkouts = [
    {
      id: "1",
      name: "Upper Body Hypertrophy",
      date: "Sep 15, 2026 • 45 mins",
      list: [
        { name: "Bench Press", weight: "135 lbs", reps: "10" },
        { name: "Incline Dumbbell Press", weight: "40 lbs", reps: "12" },
        { name: "Dumbbell Flyes", weight: "25 lbs", reps: "15" },
      ],
    },
    {
      id: "2",
      name: "Leg Day Focus",
      date: "Sep 12, 2026 • 60 mins",
      list: [
        { name: "Squats", weight: "185 lbs", reps: "8" },
        { name: "Leg Press", weight: "200 lbs", reps: "10" },
        { name: "Lunges", weight: "30 lbs", reps: "12" },
      ],
    },
    {
      id: "3",
      name: "Back and Biceps ",
      date: "Sep 10, 2026 • 30 mins",
      list: [
        { name: "Pull-Ups", weight: "Bodyweight", reps: "10" },
        { name: "Barbell Rows", weight: "95 lbs", reps: "12" },
        { name: "Bicep Curls", weight: "25 lbs", reps: "15" },
      ],
    },
  ];

  // open details page for a specific workout and pass the workout id as a parameter
  const handleDetailedWorkouts = (item: (typeof recentWorkouts)[0]) => {
    router.push({
      pathname: "/showDetailedWorkout",
      params: {
        workoutId: item.id,
      },
    });
  };

  const pastExercises = [
    {
      id: "1",
      name: "Bench Press",
      date: "Sep 15, 2026 ",
    },
    {
      id: "2",
      name: "Squats",
      date: "Sep 12, 2026 ",
    },
    {
      id: "3",
      name: "Pull-Ups",
      date: "Sep 10, 2026 ",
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
  return (
    <View style={styles.screen}>
      {/* Main page content.
          The extra bottom padding prevents content from being hidden
          behind the navigation bar. */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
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
            <Text style={styles.graphTitle}>154 lbs</Text>
          </View>

          {/* Chart Container with goal overlayed on top*/}
          <View style={styles.chartWrapper}>
            {/* Goal Weight Overlay Badge */}
            <View style={styles.goalWidget}>
              <Text style={styles.goalWidgetLabel}>Target</Text>
              <Text style={styles.goalWidgetValue}>150 lbs</Text>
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
              color={"#10B981"}
              dataPointsColor="#10B981"
              dataPointsRadius={2}
              customDataPoint={() => (
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: "#10B981",
                    borderWidth: 2,
                    borderColor: "white",
                  }}
                />
              )}
            />

            {/* log weight btn */}
            <Pressable style={styles.primaryAction}>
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
              <Text style={styles.dataCardSubtitle}>12</Text>
            </View>

            <View style={styles.dataCard}>
              <View>
                <Text style={styles.dataCardTitle}>
                  <FontAwesomeIcon icon={faCalendar} />
                  Workouts
                </Text>
              </View>
              <Text style={styles.dataCardSubtitle}>5/7</Text>
            </View>
          </View>
        </View>

        {/* Recent Workouts list */}
        <View style={styles.listContainer}>
          <Text style={styles.listTitle}>Recent Workouts</Text>

          {/* make a view for each item in list */}
          {recentWorkouts.map((workout) => (
            <View>
              <Pressable
                key={workout.id}
                style={styles.activityRow}
                onPress={() => handleDetailedWorkouts(workout)}
              >
                <View>
                  <Text style={styles.activityWorkout}>{workout.name}</Text>
                  <Text style={styles.activityDate}>{workout.date}</Text>
                </View>
                <Text style={styles.activityArrow}>›</Text>
              </Pressable>
              <View style={styles.activityDivider} />
            </View>
          ))}
          {/* 

          <Pressable style={styles.activityRow} onPress={handleDetailedWorkouts}>
            <View>
              <Text style={styles.activityWorkout}>Upper Body Hypertrophy</Text>
              <Text style={styles.activityDate}>Sep 15, 2026 • 45 mins</Text>
            </View>
            <Text style={styles.activityArrow}>›</Text>
          </Pressable>

          <View style={styles.activityDivider} /> */}
        </View>

        {/* Past exercises list */}

        <View style={styles.listContainer}>
          <Text style={styles.listTitle}>Past Exercises</Text>

          {pastExercises.map((exercise) => (
            <View>
              <Pressable key={exercise.id} style={styles.activityRow}>
                <View>
                  <Text style={styles.activityWorkout}>{exercise.name}</Text>
                  <Text style={styles.activityDate}>{exercise.date}</Text>
                </View>
                <Text style={styles.activityArrow}>›</Text>
              </Pressable>
              <View style={styles.activityDivider} />
            </View>
          ))}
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
        <Pressable style={styles.navItem} onPress={handleHistory}>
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

  backButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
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
    color: "#1f2937",
  },
  graphSubtitle: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 2,
  },
  chartWrapper: {
    position: "relative",
    width: "100%",
    marginRight: 10,
    overflow: "hidden",
  },
  goalWidget: {
    position: "absolute",
    top: 10,
    right: 15,
    zIndex: 10,
    backgroundColor: "#f3f4f6",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    alignItems: "center",
  },
  goalWidgetLabel: {
    fontSize: 10,
    fontWeight: "500",
    color: "#6b7280",
    textTransform: "uppercase",
  },
  goalWidgetValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#10b981",
  },
  cardContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: Layout.spacingLg,
  },
  dataCard: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 30,
    marginHorizontal: 5,
    flex: 1,
  },
  dataCardTitle: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 2,
  },
  dataCardSubtitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
  },
  listContainer: {
    marginTop: Layout.spacingLg,
  },
  listTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1f2937",
  },
});
