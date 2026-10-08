// Expo Router is used to move between screens in the app.
import { router } from "expo-router";

// React Native components used to build this screen.
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

// Shared design constants used throughout the app.
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

// --------------------------------------------------------------------------

// WorkoutsScreen is the main landing page for workout management.
export default function WorkoutsScreen() {
  // Navigation bar functions
  // Navigate to the home page.
  const handleHome = () => {
    router.push("/home");
  };
  // Navigate to the workout section.
  const handleWorkouts = () => {
    router.push("/workouts");
  };

  // Navigate to workout history and progress.
  const handleHistory = () => {
    router.push("/history");
  };

  // Navigate to the user profile screen.
  const handleProfile = () => {
    router.push("/profile");
  };

    // Navigate to the AI Coach screen
  const handleCoach = () => {
    router.push("/coach");
  };
  //------------------------------------------------------------
  /*
  My design idea:

  */

  // Temporary mock workout data.
  // Workouts will come from the backend
  const workouts = [
    {
      id: 1,
      name: "Upper Body",
      description: "Chest, shoulders, back, and arms",
      exerciseCount: 4,
    },
    {
      id: 2,
      name: "Leg Day",
      description: "Quads, hamstrings, glutes, and calves",
      exerciseCount: 5,
    },
    {
      id: 3,
      name: "Full Body",
      description: "A balanced full-body workout",
      exerciseCount: 6,
    },
  ];

  // Temporary handler for workout selection.
  // Will need updated later to navigate to a workout detail screen.
  const handleWorkoutPress = (workoutId: number) => {
    console.log("Selected workout:", workoutId);
  };

  // Temporary handler for creating a workout.
  // Will need updated later to navigate to a workout creation screen.
  const handleCreateWorkout = () => {
    console.log("Create workout selected");
  };

  return (
    <View style={styles.screen}>
      {/* ScrollView allows the screen to support more workouts
          than can fit on a single phone screen. */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Workouts</Text>

            <Text style={styles.subtitle}>
              Choose a workout or create your own.
            </Text>
          </View>
        </View>


        <Pressable
          style={styles.createButton}
          onPress={handleCreateWorkout}
        >
          <Text style={styles.createButtonText}>
            + Create Workout
          </Text>
        </Pressable>


        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Your Workouts
          </Text>

          {/* map() create one workout card for each workout object. */}
          {workouts.map((workout) => (
            <Pressable
              key={workout.id}
              style={styles.workoutCard}
              onPress={() => handleWorkoutPress(workout.id)}
            >
              <View style={styles.workoutInfo}>
                <Text style={styles.workoutName}>
                  {workout.name}
                </Text>

                <Text style={styles.workoutDescription}>
                  {workout.description}
                </Text>

                <Text style={styles.exerciseCount}>
                  {workout.exerciseCount} exercises
                </Text>
              </View>

              {/* Arrow helps indicate that the card is clickable. */}
              <Text style={styles.arrow}>›</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      
      {/* -------------------------------------------------------------- */}
      {/* Bottom Navigation */}

      <View style={styles.bottomNavigation}>
        {/* Home is the currently active screen. */}

        <Pressable style={styles.navItem} onPress={handleHome}>
          <Text style={styles.navIcon}>⌂</Text>
          <Text style={styles.navText}>Home</Text>
        </Pressable>

        <Pressable style={styles.navItem}>
          <Text style={styles.activeNavIcon}>🏋️</Text>
          <Text style={styles.activeNavText}>Workouts</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleCoach}>
          <Text style={styles.navIcon}>✨</Text>
          <Text style={styles.navText}>Coach</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleHistory}>
          <Text style={styles.navIcon}>📊</Text>
          <Text style={styles.navText}>History</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleProfile}>
          <Text style={styles.navIcon}>👤</Text>
          <Text style={styles.navText}>Profile</Text>
        </Pressable>
      </View>
    </View>
  );
}

// Screen-specific styles.

const styles = StyleSheet.create({
  // Main screen container.
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // Adds consistent padding around the scrollable content.
  scrollContent: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Layout.spacingXl,
    paddingBottom: Layout.spacingXl,
  },

  // Header section containing title and subtitle.
  header: {
    marginBottom: Layout.spacingLg,
  },

  title: {
    color: Colors.textPrimary,
    fontSize: 32,
    fontWeight: "700",
    marginBottom: Layout.spacingSm,
  },

  subtitle: {
    color: Colors.textSecondary,
    fontSize: 16,
  },

  // Main Create Workout action.
  createButton: {
    backgroundColor: Colors.primary,
    borderRadius: Layout.borderRadiusMd,
    paddingVertical: Layout.spacingMd,
    alignItems: "center",
    marginBottom: Layout.spacingXl,
  },

  createButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },

  section: {
    marginBottom: Layout.spacingXl,
  },

  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: Layout.spacingMd,
  },

  // Individual workout card.
  workoutCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    backgroundColor: Colors.surface,

    borderRadius: Layout.borderRadiusLg,

    padding: Layout.spacingLg,

    marginBottom: Layout.spacingMd,
  },

  workoutInfo: {
    flex: 1,
  },

  workoutName: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: Layout.spacingXs,
  },

  workoutDescription: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginBottom: Layout.spacingSm,
  },

  exerciseCount: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: "600",
  },

  arrow: {
    color: Colors.textSecondary,
    fontSize: 30,
    marginLeft: Layout.spacingMd,
  },

  // Temporary navigation button back to the dashboard.
  backButton: {
    borderWidth: 1,
    borderColor: Colors.border,

    borderRadius: Layout.borderRadiusMd,

    paddingVertical: Layout.spacingMd,

    alignItems: "center",
  },

  backButtonText: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },


  // Navigation bar taken from coach.tsx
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