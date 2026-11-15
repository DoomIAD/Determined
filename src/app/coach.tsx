// Expo Router handles navigation between application screens.
import { useTheme } from "@/components/theme/GetTheme";
import { router } from "expo-router";

import {
    Alert,
    StyleSheet,
    Image,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View
} from "react-native";

import { faCameraRetro, faMessage } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import * as ImagePicker from 'expo-image-picker';

// Import the AI video analysis function from the API module.
import { useCoachStyles } from "@/components/theme/coachThemes";
import { useState } from "react";
import { ActivityIndicator } from "react-native";
import { AiVideoAnalysisResponse, analyzeExerciseVideo } from "../api/ai";



export default function CoachScreen() {
  const styles = useCoachStyles(); // shared styles from GlobalStyles.ts
  const { colors: Colors, preference: theme, setPreference: setTheme } = useTheme();

  //state variables for loading and analysis results
  const [exerciseName, setExerciseName] = useState("");
  const [analysis, setAnalysis] = useState<AiVideoAnalysisResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");




  // Navigate to the workout section.
  const handlesHome = () => {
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
  // Navigate to the AI coaching section.
  const handleCoach = () => {
    router.push("/coach");
  };

  const handleLiveCoach = () => {
    router.push("../liveCoach");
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
        </View>

        {/* Sprint 12: Live camera-based AI coaching entry point. */}
        <View style={liveCoachStyles.section}>
          <View style={liveCoachStyles.headingRow}>
            <Text style={[liveCoachStyles.heading, { color: Colors.primaryText }]}>Live AI Coach</Text>
            <Text style={liveCoachStyles.tag}>LIVE TRACKING</Text>
          </View>
          <Text style={[liveCoachStyles.description, { color: Colors.secondaryText }]}>
            Track exercise repetitions, see your MediaPipe skeleton, and hear real-time AI coaching.
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open Live AI Coach camera"
            onPress={handleLiveCoach}
            style={({ pressed }) => [liveCoachStyles.button, pressed && liveCoachStyles.buttonPressed]}
          >
            <Text style={liveCoachStyles.buttonText}>Open Live AI Coach</Text>
          </Pressable>
        </View>

        {/* Quicks actions buttons */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <TextInput style={styles.exerciseInput} 
            placeholder="Exercise name (e.g., Squat)"
            placeholderTextColor={Colors.secondaryText}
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
                color={Colors.primaryText}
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
                color={Colors.primaryText}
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
              Lorem ipsum dolor sit amet consectetur adipisicing elit.
              Dolorem, doloribus?
            </Text>

            <Text style={styles.coachDescription}>
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Vitae
              fugiat cum illo odit veniam voluptates!
            </Text>
          </View>
        </View>
        {/* </View> */}
      </ScrollView>

      

      {/* --------------------------------------------------------------------------- */}
      {/* Bottom Navigation */}

      <View style={styles.bottomNavigation}>
        <Pressable style={styles.navItem} onPress={handlesHome}>
          <Image
          source={require('@/assets/images/house.png')}
          style={styles.navIcon}
          resizeMode="contain"
          />
          <Text style={styles.navText}>Home</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleWorkouts}>
          <Image
          source={require('@/assets/images/dumbbell.png')}
          style={styles.navIcon}
          resizeMode="contain"
          />
          <Text style={styles.navText}>Workouts</Text>
        </Pressable>

        <Pressable style={styles.navItem}>
          <Image
          source={require('@/assets/images/sparkles.png')}
          style={styles.activeNavIcon}
          resizeMode="contain"
          />
          <Text style={styles.activeNavText}>Coach</Text>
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


// Isolated styles keep the team's existing coachThemes and navigation unchanged.
const liveCoachStyles = StyleSheet.create({
  section: {
    backgroundColor: "#ede9ff",
    borderRadius: 18,
    padding: 18,
    marginBottom: 18,
  },
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },
  heading: { fontSize: 20, fontWeight: "800" },
  tag: {
    color: "#5545b8",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  description: { fontSize: 14, lineHeight: 21, marginBottom: 14 },
  button: {
    backgroundColor: "#6c63ff",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonPressed: { opacity: 0.8 },
  buttonText: { color: "#ffffff", fontSize: 15, fontWeight: "800" },
});
