// Expo Router handles navigation between the main app screens.
import { router } from "expo-router";

// React Native components used to build and style the Home screen.
import {
    Image,
    Pressable,
    ScrollView,
    Text,
    View
} from "react-native";

// Shared color and layout constants keep the UI consistent
// across the entire application.

import { useTheme } from "@/components/theme/GetTheme";
import { useHomeStyles } from "@/components/theme/homeThemes";
import { useUser } from "../context/UserContext";


// --------------------------------------------------------------------------

// HomeScreen is the main dashboard users see after completing onboarding.
export default function HomeScreen() {
  const { colors: Colors } = useTheme();

  const styles = useHomeStyles(); // shared styles from GlobalStyles.ts
  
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

  // Navigate to the history screen.
  const handleHistory = () => {
    router.push("/history");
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

      {/* --------------------------------------------------------------------------- */}
      {/* Bottom Navigation */}

      <View style={styles.bottomNavigation}>
        <Pressable style={styles.navItem}>
          <Image
          source={require('@/assets/images/house.png')}
          style={styles.activeNavIcon}
          resizeMode="contain"
          />
          <Text style={styles.activeNavText}>Home</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleWorkouts}>
          <Image
          source={require('@/assets/images/dumbbell.png')}
          style={styles.navIcon}
          resizeMode="contain"
          />
          <Text style={styles.navText}>Workouts</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleCoach}>
          <Image
          source={require('@/assets/images/sparkles.png')}
          style={styles.navIcon}
          resizeMode="contain"
          />
          <Text style={styles.navText}>Coach</Text>
        </Pressable>

        {/* History is the currently active screen. */}
        <Pressable style={styles.navItem} onPress={handleHistory}>
          <Image
          source={require('@/assets/images/chart.png')}
          style={styles.navIcon}
          resizeMode="contain"
          />
          <Text style={styles.navText}>History</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleProfile}>
          <Image
          source={require('@/assets/images/user.png')}
          style={styles.navIcon}
          resizeMode="contain"
          />
          <Text style={styles.navText}>Profile</Text>
        </Pressable>
      </View>
    </View>
  );
}

