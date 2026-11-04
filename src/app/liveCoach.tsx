import { useEffect, useRef, useState } from "react";

import {
    ActivityIndicator,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";

import {
    endWorkoutSession,
    getWorkoutSession,
    startWorkoutSession,
    type CoachExercise,
    type WorkoutSession,
} from "../api/liveCoach";

const EXERCISES: { id: CoachExercise; label: string }[] = [
  { id: "squat", label: "Squats" },
  { id: "pushup", label: "Push-ups" },
  { id: "bicep_curl", label: "Bicep Curls" },
];

export default function LiveCoachScreen() {
  const router = useRouter();

  const [permission, requestPermission] = useCameraPermissions();

  const [exercise, setExercise] = useState<CoachExercise>("squat");

  const [session, setSession] = useState<WorkoutSession | null>(null);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const sessionIdRef = useRef<string | null>(null);
  const requestInProgress = useRef(false);

  const sessionActive = !!session && !session.completed;

  const repetitions = session?.analysis?.totalRepetitions ?? 0;

  const movementPhase = session?.analysis?.finalPhase ?? "Waiting";

  const framesAnalyzed = session?.analysis?.framesAnalyzed ?? 0;

  const usableFrames = session?.analysis?.framesWithUsableJoints ?? 0;

  // Refresh the session periodically while active.
  // Camera frames are not being submitted yet.
  useEffect(() => {
    if (!sessionActive || !sessionIdRef.current) {
      return;
    }

    const interval = setInterval(async () => {
      if (requestInProgress.current || !sessionIdRef.current) {
        return;
      }

      requestInProgress.current = true;

      try {
        const updated = await getWorkoutSession(sessionIdRef.current);

        setSession(updated);
      } catch (err) {
        console.error("Live Coach session refresh failed:", err);
      } finally {
        requestInProgress.current = false;
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [sessionActive]);

  const startWorkout = async () => {
    if (busy || sessionActive) return;

    setBusy(true);
    setError(null);

    try {
      const created = await startWorkoutSession(exercise);

      sessionIdRef.current = created.sessionId;

      setSession(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start workout");
    } finally {
      setBusy(false);
    }
  };

  const stopWorkout = async () => {
    if (busy || !sessionIdRef.current) return;

    setBusy(true);
    setError(null);

    try {
      const completed = await endWorkoutSession(sessionIdRef.current);

      setSession(completed);
      sessionIdRef.current = null;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to end workout");
    } finally {
      setBusy(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Checking camera permissions...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Camera Permission Required</Text>

        <Text style={styles.description}>
          FitFitness needs camera access for exercise tracking.
        </Text>

        <Pressable style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Allow Camera Access</Text>
        </Pressable>

        <Pressable onPress={() => router.replace("/coach")}>
          <Text style={styles.backText}>Back to Coach</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Live AI Coach</Text>
      </View>

      <Pressable
        onPress={() => {
          console.log("Opening WebView camera test");
          router.push("/webviewCameraTest");
        }}
        style={{
          backgroundColor: "#6C63FF",
          paddingVertical: 18,
          paddingHorizontal: 24,
          marginHorizontal: 16,
          marginTop: 20,
          marginBottom: 12,
          borderRadius: 12,
          alignItems: "center",
        }}
      >
        <Text
          style={{
            color: "#FFFFFF",
            fontSize: 17,
            fontWeight: "bold",
          }}
        >
          OPEN WEBVIEW CAMERA TEST
        </Text>
      </Pressable>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Choose Exercise</Text>

        <View style={styles.exerciseRow}>
          {EXERCISES.map((item) => (
            <Pressable
              key={item.id}
              disabled={sessionActive || busy}
              onPress={() => {
                setExercise(item.id);
                setSession(null);
                sessionIdRef.current = null;
                setError(null);
              }}
              style={[
                styles.exerciseButton,
                exercise === item.id && styles.exerciseSelected,
                (sessionActive || busy) && styles.disabled,
              ]}
            >
              <Text
                style={[
                  styles.exerciseText,
                  exercise === item.id && styles.exerciseTextSelected,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.cameraContainer}>
          <CameraView style={styles.camera} facing="front" mode="video" mute />

          <View style={styles.cameraOverlay}>
            <Text style={styles.cameraOverlayText}>
              Position your full body in the camera view.
            </Text>
          </View>
        </View>

        <View style={styles.metricsCard}>
          <Text style={styles.metricsTitle}>Workout Progress</Text>

          <Text style={styles.repNumber}>{repetitions}</Text>
          <Text style={styles.repLabel}>REPETITIONS</Text>

          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Movement</Text>
            <Text style={styles.metricValue}>{movementPhase}</Text>
          </View>

          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Frames analyzed</Text>
            <Text style={styles.metricValue}>{framesAnalyzed}</Text>
          </View>

          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Usable frames</Text>
            <Text style={styles.metricValue}>{usableFrames}</Text>
          </View>
        </View>

        <View style={styles.feedbackCard}>
          <Text style={styles.feedbackTitle}>Coach Feedback</Text>

          <Text style={styles.feedbackText}>
            {!session
              ? "Select an exercise and start your workout."
              : session.completed
                ? "Workout completed."
                : "Session connected. Waiting for live camera-frame analysis."}
          </Text>
        </View>

        <View style={styles.trackingCard}>
          <Text style={styles.trackingTitle}>Tracking Status</Text>

          <Text style={styles.trackingText}>
            {!session
              ? "Not started"
              : session.completed
                ? "Session ended"
                : framesAnalyzed === 0
                  ? "Waiting for camera-frame pipeline"
                  : usableFrames === 0
                    ? "No usable body landmarks"
                    : "Landmark data received"}
          </Text>
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        <Pressable
          disabled={busy}
          onPress={() => {
            if (sessionActive) {
              void stopWorkout();
            } else {
              void startWorkout();
            }
          }}
          style={[
            styles.button,
            sessionActive && styles.stopButton,
            busy && styles.disabled,
          ]}
        >
          {busy ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              {sessionActive ? "End Workout" : "Start Workout"}
            </Text>
          )}
        </Pressable>

        <Text style={styles.disclaimer}>
          Live movement tracking will activate when continuous camera frame
          processing is connected.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F7F7",
  },

  header: {
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#222",
  },

  backText: {
    color: "#6C63FF",
    fontSize: 16,
    fontWeight: "600",
  },

  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#222",
  },

  exerciseRow: {
    flexDirection: "row",
    gap: 8,
  },

  exerciseButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D6D6D6",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },

  exerciseSelected: {
    backgroundColor: "#6C63FF",
    borderColor: "#6C63FF",
  },

  exerciseText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#333",
  },

  exerciseTextSelected: {
    color: "#FFFFFF",
  },

  disabled: {
    opacity: 0.5,
  },

  cameraContainer: {
    height: 360,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#000",
  },

  camera: {
    flex: 1,
  },

  cameraOverlay: {
    position: "absolute",
    bottom: 15,
    left: 15,
    right: 15,
    alignItems: "center",
  },

  cameraOverlayText: {
    color: "#FFF",
    fontSize: 14,
    textAlign: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 10,
    borderRadius: 10,
  },

  metricsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    gap: 8,
  },

  metricsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#222",
  },

  repNumber: {
    fontSize: 64,
    fontWeight: "bold",
    color: "#6C63FF",
  },

  repLabel: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#777",
    letterSpacing: 2,
  },

  metricRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },

  metricLabel: {
    color: "#666",
    fontSize: 14,
  },

  metricValue: {
    color: "#222",
    fontWeight: "600",
    fontSize: 14,
  },

  feedbackCard: {
    backgroundColor: "#ECE9FF",
    borderRadius: 14,
    padding: 16,
    gap: 8,
  },

  feedbackTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#222",
  },

  feedbackText: {
    color: "#444",
    fontSize: 14,
  },

  trackingCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    gap: 8,
  },

  trackingTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#222",
  },

  trackingText: {
    color: "#666",
    fontSize: 14,
  },

  errorText: {
    color: "#C62828",
    fontSize: 14,
    textAlign: "center",
  },

  button: {
    backgroundColor: "#6C63FF",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
  },

  stopButton: {
    backgroundColor: "#D9534F",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  description: {
    color: "#666",
    textAlign: "center",
    fontSize: 14,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 16,
  },

  disclaimer: {
    color: "#888",
    fontSize: 12,
    textAlign: "center",
    paddingHorizontal: 10,
  },
});
