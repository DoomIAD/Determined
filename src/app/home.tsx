// Expo Router handles navigation between the main app screens.
import { router } from "expo-router";

// React Native components used to build and style the Home screen.
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

// Shared color and layout constants keep the UI consistent
// across the entire application.
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

import { useUser } from "../context/UserContext";

// --------------------------------------------------------------------------

// HomeScreen is the main dashboard users see after completing onboarding.
export default function HomeScreen() {
  // Get the account returned by the login endpoint.
  const { user } = useUser();

  // Temporary mock data for Sprint 1.
  // Later, this data will come from the Spring Boot backend.
  const todaysWorkout = {
    name: "Upper Body",
    exercises: [
      "Bench Press - 3 sets",
      "Barbell Row - 3 sets",
      "Shoulder Press - 3 sets",
      "Bicep Curl - 3 sets",
    ],
  };

  // Temporary recent workout data.
  // This will eventually come from completed workout sessions.
  const recentActivity = [
    {
      id: 1,
      workout: "Push Day",
      date: "Aug 28",
    },
    {
      id: 2,
      workout: "Leg Day",
      date: "Aug 26",
    },
  ];

  // Navigate to the workout section.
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

  // --------------------------------------------------------------------------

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
            <Text style={styles.greeting}>
              Welcome Back{user ? `, ${user.displayName}` : ""}
            </Text>
            <Text style={styles.title}>Home</Text>
          </View>

          {/* Temporary profile shortcut.
              This can later be replaced with an avatar or profile image. */}
          <Pressable
            style={styles.profileButton}
            onPress={handleProfile}
          >
            <Text style={styles.profileButtonText}>👤</Text>
          </Pressable>
        </View>

        {/* -------------------------------------------------------------- */}
        {/* Today's Workout */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Workout</Text>

          <View style={styles.card}>
            <Text style={styles.workoutName}>
              {todaysWorkout.name}
            </Text>

            {/* Display each exercise in today's workout plan. */}
            {todaysWorkout.exercises.map((exercise) => (
              <Text key={exercise} style={styles.exerciseText}>
                • {exercise}
              </Text>
            ))}

            {/* For Sprint 1 this button only navigates to Workouts.
                Later, it will begin an actual workout session. */}
            <Pressable
              style={styles.primaryAction}
              onPress={handleWorkouts}
            >
              <Text style={styles.primaryActionText}>
                Start Workout
              </Text>
            </Pressable>
          </View>
        </View>

        {/* -------------------------------------------------------------- */}
        {/* AI Coach */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Form Coach</Text>

          <Pressable
            style={styles.coachCard}
            onPress={handleCoach}
          >
            <View style={styles.coachIconContainer}>
              <Text style={styles.coachIcon}>✨</Text>
            </View>

            <View style={styles.coachContent}>
              <Text style={styles.coachTitle}>
                Analyze Your Form
              </Text>

              <Text style={styles.coachDescription}>
                Record an exercise and receive AI-powered feedback
                on your movement and technique.
              </Text>

              <Text style={styles.coachLink}>
                Open AI Coach →
              </Text>
            </View>
          </Pressable>
        </View>

        {/* -------------------------------------------------------------- */}
        {/* Quick Actions */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <View style={styles.quickActionRow}>
            {/* Workout shortcut */}
            <Pressable
              style={styles.quickActionCard}
              onPress={handleWorkouts}
            >
              <Text style={styles.quickActionIcon}>🏋️</Text>
              <Text style={styles.quickActionText}>
                Workouts
              </Text>
            </Pressable>

            {/* Progress shortcut */}
            <Pressable
              style={styles.quickActionCard}
              onPress={handleHistory}
            >
              <Text style={styles.quickActionIcon}>📈</Text>
              <Text style={styles.quickActionText}>
                Progress
              </Text>
            </Pressable>
          </View>
        </View>

        {/* -------------------------------------------------------------- */}
        {/* Recent Activity */}

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>
              Recent Activity
            </Text>

            <Pressable onPress={handleHistory}>
              <Text style={styles.seeAllText}>
                See All
              </Text>
            </Pressable>
          </View>

          <View style={styles.card}>
            {/* Render each recent workout entry. */}
            {recentActivity.map((activity, index) => (
              <View
                key={activity.id}
                style={[
                  styles.activityRow,

                  // Add a divider between activity rows,
                  // but not after the final item.
                  index !== recentActivity.length - 1 &&
                    styles.activityDivider,
                ]}
              >
                <View>
                  <Text style={styles.activityWorkout}>
                    {activity.workout}
                  </Text>

                  <Text style={styles.activityDate}>
                    {activity.date}
                  </Text>
                </View>

                <Text style={styles.activityArrow}>›</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* -------------------------------------------------------------- */}
      {/* Bottom Navigation */}

      <View style={styles.bottomNavigation}>
        {/* Home is the currently active screen. */}
        <Pressable style={styles.navItem}>
          <Text style={styles.activeNavIcon}>⌂</Text>
          <Text style={styles.activeNavText}>Home</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={handleWorkouts}
        >
          <Text style={styles.navIcon}>🏋️</Text>
          <Text style={styles.navText}>Workouts</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={handleCoach}
        >
          <Text style={styles.navIcon}>✨</Text>
          <Text style={styles.navText}>Coach</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={handleHistory}
        >
          <Text style={styles.navIcon}>📊</Text>
          <Text style={styles.navText}>History</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={handleProfile}
        >
          <Text style={styles.navIcon}>👤</Text>
          <Text style={styles.navText}>Profile</Text>
        </Pressable>
      </View>
    </View>
  );
}

// --------------------------------------------------------------------------
// Styles
// --------------------------------------------------------------------------

const styles = StyleSheet.create({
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

  // Temporary circular profile button.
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

  // AI Coach feature card.
  coachCard: {
    flexDirection: "row",
    backgroundColor: Colors.primaryLight,
    borderRadius: Layout.borderRadiusLg,
    padding: Layout.spacingLg,
  },

  coachIconContainer: {
    marginRight: Layout.spacingMd,
  },

  coachIcon: {
    fontSize: 28,
  },

  coachContent: {
    flex: 1,
  },

  coachTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: Layout.spacingSm,
  },

  coachDescription: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: Layout.spacingMd,
  },

  coachLink: {
    color: Colors.primary,
    fontWeight: "600",
  },

  // Holds the two quick-action cards.
  quickActionRow: {
    flexDirection: "row",
    gap: Layout.spacingMd,
  },

  quickActionCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusLg,
    paddingVertical: Layout.spacingLg,
    alignItems: "center",
  },

  quickActionIcon: {
    fontSize: 26,
    marginBottom: Layout.spacingSm,
  },

  quickActionText: {
    color: Colors.textPrimary,
    fontWeight: "600",
  },

  // Header row for sections that include an action such as "See All".
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  seeAllText: {
    color: Colors.primary,
    fontWeight: "600",
    marginBottom: Layout.spacingMd,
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
});