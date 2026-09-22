// Expo Router handles navigation between application screens.
import { router } from "expo-router";

import { Pressable, StyleSheet, Text, View, ScrollView, Alert } from "react-native";

import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faMessage, faCameraRetro } from "@fortawesome/free-solid-svg-icons";
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
// --------------------------------------------------------------------------

// Placeholder for the AI fitness coach.
// Video recording and Gemini analysis will be implemented later.
export default function CoachScreen() {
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

    // Navigate to the user chat screen.
  const handleChat = () => {
    router.push("/coachChat");
  };


  const handlePickVideo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      const video = result.assets[0];
      console.log('Selected Video URI:', video.uri);
    }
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
            <Text style={styles.title}>AI Coach</Text>
            <Text style={styles.greeting}>Move better. Train smarter.</Text>
          </View>

          {/* Temporary profile shortcut.
                This can later be replaced with an avatar or profile image. */}
          <Pressable style={styles.profileButton} onPress={handleProfile}>
            <Text style={styles.profileButtonText}>👤</Text>
          </Pressable>
        </View>

        {/* Quicks actions buttons */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <View style={styles.quickActionRow}>
            <Pressable
              style={({ pressed }) => [
                styles.quickActionCard,
                pressed && styles.buttonHovered,
              ]} onPress={handleChat}
            >
              <FontAwesomeIcon
                icon={faMessage}
                style={styles.quickActionIcon}
              />
              <Text style={styles.quickActionText}>Open Chat</Text>
            </Pressable>

            {/* Progress shortcut */}
            <Pressable
              style={({ pressed }) => [
                styles.quickActionCard,
                pressed && styles.buttonHovered,
              ]}
              onPress={handlePickVideo}
            >
              <FontAwesomeIcon
                icon={faCameraRetro}
                style={styles.quickActionIcon}
              />
              <Text style={styles.quickActionText}>Upload Video</Text>
            </Pressable>
          </View>
        </View>

        {/* AI Insights/Tips */}
        {/* <View style={styles.section}> */}
        {/* <Text style={styles.sectionTitle}>AI Inisghts</Text> */}

        <View style={styles.coachCard}>
          <View style={styles.coachIconContainer}>
            <Text style={styles.coachIcon}>✨</Text>
          </View>

          <View style={styles.coachContent}>
            <Text style={styles.coachTitle}>AI Insights</Text>

            <Text style={styles.coachDescription}>
              * Lorem ipsum dolor sit amet consectetur adipisicing elit.
              Dolorem, doloribus?
            </Text>
            <Text style={styles.coachDescription}>
              * Lorem ipsum dolor sit amet consectetur adipisicing elit. Vitae
              fugiat cum illo odit veniam voluptates!
            </Text>
          </View>
        </View>
        {/* </View> */}
      </ScrollView>

      

      {/* -------------------------------------------------------------- */}
      {/* Bottom Navigation */}

      <View style={styles.bottomNavigation}>
        {/* Home is the currently active screen. */}

        <Pressable style={styles.navItem} onPress={handleHome}>
          <Text style={styles.navIcon}>⌂</Text>
          <Text style={styles.navText}>Home</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleWorkouts}>
          <Text style={styles.navIcon}>🏋️</Text>
          <Text style={styles.navText}>Workouts</Text>
        </Pressable>

        <Pressable style={styles.navItem}>
          <Text style={styles.activeNavIcon}>✨</Text>
          <Text style={styles.activeNavText}>Coach</Text>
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

// --------------------------------------------------------------------------

const styles = StyleSheet.create({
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

  buttonHovered: {
    backgroundColor: Colors.primaryLight2,
  },
});
