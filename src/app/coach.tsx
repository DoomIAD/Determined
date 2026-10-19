// Expo Router handles navigation between application screens.
import { router } from "expo-router";

import { Pressable, StyleSheet, Text, View, ScrollView, Alert, TextInput } from "react-native";

import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faMessage, faCameraRetro } from "@fortawesome/free-solid-svg-icons";
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

// Import the AI video analysis function from the API module.
import { useState } from "react";
import { ActivityIndicator } from "react-native";
import { analyzeExerciseVideo, AiVideoAnalysisResponse } from "../api/ai";



export default function CoachScreen() {

  //state variables for loading and analysis results
  const [exerciseName, setExerciseName] = useState("");
  const [analysis, setAnalysis] = useState<AiVideoAnalysisResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");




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
    router.push("./coachChat");
  };


  const handlePickVideo = async () => {
    if(!exerciseName.trim()) {
      Alert.alert("Exercise Name Required", "Please enter an exercise name before uploading a video.");
      return;
    }

    try{
      setErrorMessage("");

      // Launch the image picker to select a video from the device's library.
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["videos"],
        quality: 1,
      });

      if (result.canceled || !result.assets[0]) {
        return;
      }
      
      const video = result.assets[0];

      //This is need removed
      console.log("Video duration:", video.duration);
      console.log("Video URI:", video.uri);

      const durationSeconds = video.duration != null ? video.duration / 1000 : null;

      if(durationSeconds !== null && (durationSeconds < 5 || durationSeconds > 60)) {
        Alert.alert("Invalid Video Duration", "Please select a video between 5 and 60 seconds.");
        return;
      }

      if (durationSeconds === null) {
        setErrorMessage("Unable to determine video duration. Please select a valid video.");
        return;
      }

      setAnalysis(null);
      setIsAnalyzing(true);

      const response = await analyzeExerciseVideo(video, exerciseName);

      setAnalysis(response);

    }

    catch (error) {
      const message = error instanceof Error ? error.message : "Unable to analyze the video. Please try again.";
      setErrorMessage(message);
    } finally {
      setIsAnalyzing(false);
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
          <TextInput style={styles.exerciseInput} 
            placeholder="Exercise name (e.g., Squat)"
            placeholderTextColor={Colors.textSecondary}
            value={exerciseName}
            onChangeText={setExerciseName}
            editable={!isAnalyzing}
            autoCapitalize="words"
          />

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
              disabled={isAnalyzing}
            >
              <FontAwesomeIcon
                icon={faCameraRetro}
                style={styles.quickActionIcon}
              />
              <Text style={styles.quickActionText}>Upload Video</Text>
            </Pressable>
          </View>
        </View>

        {isAnalyzing && (
          <View style={styles.analysisCard}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.analysisText}>
              Analyzing your exercise video. Please wait...
            </Text>
            <Text style={styles.analysisText}>
              This may take a few moments depending on the video length.
            </Text>
          </View>
        )}

        {!!errorMessage && (
          <View style={styles.analysisCard}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        )}

        {analysis && (
          <View style={styles.analysisCard}>
            <Text style={styles.sectionTitle}>
              {analysis.exerciseName} Analysis
            </Text>

            <Text style={styles.scoreText}>
              Score: {analysis.score ?? "N/A"} / 100  
            </Text>

            <Text style={styles.analysisText}>
              Grade: {analysis.grade}
            </Text>

            <Text style={styles.analysisText}>
              {analysis.summary}
            </Text>
            
            <Text style={styles.resultHeading}>Strengths</Text>
          {analysis.strengths.map((item, index) => (
            <Text key={`strength-${index}`} style={styles.analysisText}>
              • {item}
            </Text>
          ))}

          <Text style={styles.resultHeading}>Improvements</Text>
          {analysis.improvements.map((item, index) => (
            <Text key={`improvement-${index}`} style={styles.analysisText}>
              • {item}
            </Text>
          ))}

          <Text style={styles.resultHeading}>Recommendations</Text>
          {analysis.recommendations.map((item, index) => (
            <Text key={`recommendation-${index}`} style={styles.analysisText}>
              • {item}
            </Text>
          ))}

          <Text style={styles.analysisText}>
            Confidence: {analysis.confidence}
          </Text>
        </View>
      )}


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

  exerciseInput: {
  backgroundColor: Colors.surface,
  borderColor: Colors.border,
  borderWidth: 1,
  borderRadius: Layout.borderRadiusLg,
  padding: Layout.spacingMd,
  marginBottom: Layout.spacingMd,
  color: Colors.textPrimary,
  fontSize: 16,
},

analysisCard: {
  backgroundColor: Colors.surface,
  borderRadius: Layout.borderRadiusLg,
  padding: Layout.spacingLg,
  marginBottom: Layout.spacingXl,
},

analysisText: {
  color: Colors.textSecondary,
  fontSize: 14,
  lineHeight: 22,
  marginBottom: Layout.spacingSm,
},

scoreText: {
  color: Colors.primary,
  fontSize: 26,
  fontWeight: "700",
  marginBottom: Layout.spacingMd,
},

resultHeading: {
  color: Colors.textPrimary,
  fontSize: 17,
  fontWeight: "700",
  marginTop: Layout.spacingMd,
  marginBottom: Layout.spacingSm,
},

errorText: {
  color: "#DC2626",
  fontSize: 14,
  lineHeight: 20,
},


});
