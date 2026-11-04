import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";

import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { WebView } from "react-native-webview";
import { File, Paths } from "expo-file-system";

import {
  uploadLiveCoachSnapshot,
  startWorkoutSession,
  submitWorkoutFrames,
  endWorkoutSession,
  type WorkoutSession,
} from "../api/liveCoach";

const CAMERA_TEST_URL =
  "https://webrtc.github.io/samples/src/content/getusermedia/gum/";

const CAPTURE_INTERVAL_MS = 500;

const CAPTURE_SCRIPT = `
  (function () {
    try {
      const video = document.querySelector("video");

      if (!video || !video.videoWidth || !video.videoHeight) {
        throw new Error("Camera video is not ready");
      }

      const canvas = document.createElement("canvas");

      canvas.width = 320;
      canvas.height = 240;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Canvas unavailable");
      }

      context.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const imageData = canvas.toDataURL(
        "image/jpeg",
        0.7
      );

      window.ReactNativeWebView.postMessage(
        JSON.stringify({
          type: "frame-captured",
          imageData: imageData
        })
      );
    } catch (error) {
      window.ReactNativeWebView.postMessage(
        JSON.stringify({
          type: "frame-error",
          message: String(error)
        })
      );
    }
  })();

  true;
`;

export default function WebviewCameraTest() {
  const router = useRouter();

  const webViewRef = useRef<WebView>(null);

  const sessionIdRef = useRef<string | null>(null);

  const trackingRef = useRef(false);
  const processingRef = useRef(false);
  const stoppingRef = useRef(false);
  const mountedRef = useRef(true);

  const startedAtRef = useRef(0);
  const lastCaptureAtRef = useRef(0);
  const captureTimeoutRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  const [status, setStatus] = useState(
    "Open the camera, then start tracking."
  );

  const [tracking, setTracking] = useState(false);
  const [busy, setBusy] = useState(false);

  const [session, setSession] =
    useState<WorkoutSession | null>(null);

  const [personDetected, setPersonDetected] =
    useState(false);

  const [landmarkCount, setLandmarkCount] =
    useState(0);

  const [processingTime, setProcessingTime] =
    useState(0);

  const [cameraReady, setCameraReady] =
    useState(false);

  const repetitions =
    session?.analysis?.totalRepetitions ?? 0;

  const framesAnalyzed =
    session?.analysis?.framesAnalyzed ?? 0;

  const usableFrames =
    session?.analysis?.framesWithUsableJoints ?? 0;

  const movementPhase =
    session?.analysis?.finalPhase ?? "Waiting";

  const clearCaptureTimeout = () => {
    if (captureTimeoutRef.current) {
      clearTimeout(captureTimeoutRef.current);
      captureTimeoutRef.current = null;
    }
  };

  const scheduleNextCapture = () => {
    clearCaptureTimeout();

    if (
      !trackingRef.current ||
      stoppingRef.current ||
      !mountedRef.current
    ) {
      return;
    }

    const elapsed =
      Date.now() - lastCaptureAtRef.current;

    const delay = Math.max(
      0,
      CAPTURE_INTERVAL_MS - elapsed
    );

    captureTimeoutRef.current = setTimeout(() => {
      if (
        !trackingRef.current ||
        stoppingRef.current ||
        processingRef.current ||
        !mountedRef.current
      ) {
        return;
      }

      processingRef.current = true;
      lastCaptureAtRef.current = Date.now();

      webViewRef.current?.injectJavaScript(
        CAPTURE_SCRIPT
      );
    }, delay);
  };

  const processCapturedFrame = async (
    imageData: string
  ) => {
    const sessionId = sessionIdRef.current;

    if (!sessionId || !trackingRef.current) {
      processingRef.current = false;
      return;
    }

    const processingStarted = Date.now();

    try {
      setStatus("Analyzing camera frame...");

      if (
        !imageData.startsWith(
          "data:image/jpeg;base64,"
        )
      ) {
        throw new Error("Invalid JPEG data");
      }

      const base64Data = imageData.replace(
        /^data:image\/jpeg;base64,/,
        ""
      );

      const file = new File(
        Paths.cache,
        "webview-live-frame.jpg"
      );

      file.create({ overwrite: true });

      file.write(base64Data, {
        encoding: "base64",
      });

      const poseResult =
        await uploadLiveCoachSnapshot(file.uri);

      const timestampSeconds =
        (Date.now() - startedAtRef.current) / 1000;

      const updatedSession =
        await submitWorkoutFrames(sessionId, [
          {
            timestampSeconds,
            personDetected:
              poseResult.personDetected,
            landmarks: poseResult.landmarks,
          },
        ]);

      if (!mountedRef.current) {
        return;
      }

      setSession(updatedSession);

      setPersonDetected(
        poseResult.personDetected
      );

      setLandmarkCount(
        poseResult.landmarks.length
      );

      setProcessingTime(
        Date.now() - processingStarted
      );

      setStatus(
        `Tracking active — ${updatedSession.analysis.framesAnalyzed} frames analyzed`
      );
    } catch (error) {
      if (mountedRef.current) {
        setStatus(
          error instanceof Error
            ? `Frame processing error: ${error.message}`
            : "Frame processing error"
        );
      }
    } finally {
      processingRef.current = false;

      if (
        trackingRef.current &&
        !stoppingRef.current
      ) {
        scheduleNextCapture();
      }
    }
  };

  const startTracking = async () => {
    if (
      busy ||
      trackingRef.current ||
      stoppingRef.current
    ) {
      return;
    }

    if (!cameraReady) {
      setStatus(
        "Open the WebView camera before starting tracking."
      );
      return;
    }

    setBusy(true);
    setStatus("Starting squat workout...");

    try {
      const created =
        await startWorkoutSession("squat");

      sessionIdRef.current =
        created.sessionId;

      startedAtRef.current = Date.now();
      lastCaptureAtRef.current = 0;

      setSession(created);
      setPersonDetected(false);
      setLandmarkCount(0);
      setProcessingTime(0);

      trackingRef.current = true;
      setTracking(true);

      setStatus(
        "Workout started. Capturing camera frames..."
      );

      scheduleNextCapture();
    } catch (error) {
      setStatus(
        error instanceof Error
          ? `Unable to start: ${error.message}`
          : "Unable to start workout"
      );
    } finally {
      setBusy(false);
    }
  };

  const stopTracking = async () => {
    if (stoppingRef.current) {
      return;
    }

    stoppingRef.current = true;
    trackingRef.current = false;

    clearCaptureTimeout();

    setTracking(false);
    setBusy(true);
    setStatus("Finishing workout...");

    // Allow any frame already being processed to finish
    // before ending the backend session.
    while (processingRef.current) {
      await new Promise((resolve) =>
        setTimeout(resolve, 100)
      );
    }

    const sessionId = sessionIdRef.current;

    if (sessionId) {
      try {
        const completed =
          await endWorkoutSession(sessionId);
          console.log(
            "FITFITNESS SQUAT TIMELINE:",
            JSON.stringify(completed.analysis.timeline, null, 2)
          );

        if (mountedRef.current) {
          setSession(completed);
          setStatus(
            `Workout completed! Total repetitions: ${completed.analysis.totalRepetitions}`
          );
        }

        sessionIdRef.current = null;
      } catch (error) {
        if (mountedRef.current) {
          setStatus(
            error instanceof Error
              ? `Unable to end workout: ${error.message}`
              : "Unable to end workout"
          );
        }
      }
    }

    stoppingRef.current = false;

    if (mountedRef.current) {
      setBusy(false);
    }
  };

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      trackingRef.current = false;

      clearCaptureTimeout();

      // Best-effort cleanup if the user leaves the test
      // screen while a workout is active.
      if (sessionIdRef.current) {
        void endWorkoutSession(
          sessionIdRef.current
        ).catch(console.error);
      }
    };
  }, []);

  const handleMessage = (
    message: string
  ) => {
    try {
      const data = JSON.parse(message);

      if (data.type === "camera-ready") {
        setCameraReady(true);
        setStatus("Camera ready! Press START TRACKING.");
        return;
      }

      if (data.type === "frame-captured") {
        if (
          !trackingRef.current ||
          stoppingRef.current
        ) {
          processingRef.current = false;
          return;
        }

        void processCapturedFrame(
          data.imageData as string
        );

        return;
      }

      if (data.type === "frame-error") {
        processingRef.current = false;

        setStatus(
          `Camera capture error: ${data.message}`
        );

        if (trackingRef.current) {
          scheduleNextCapture();
        }

        return;
      }
    } catch (error) {
      processingRef.current = false;

      setStatus(
        "Unable to process WebView message"
      );

      if (trackingRef.current) {
        scheduleNextCapture();
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>
        FitFitness Continuous Camera Test
      </Text>

      <WebView
        ref={webViewRef}
        originWhitelist={["*"]}
        source={{
          uri: CAMERA_TEST_URL,
        }}
        javaScriptEnabled
        injectedJavaScript={`
        (function () {
          const checkCamera = setInterval(function () {
            const video = document.querySelector("video");

            if (
              video &&
              video.videoWidth > 0 &&
              video.videoHeight > 0
            ) {
              clearInterval(checkCamera);

              window.ReactNativeWebView.postMessage(
                JSON.stringify({
                  type: "camera-ready"
                })
              );
            }
          }, 500);
        })();

        true;
      `}
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback
        onLoadEnd={() => {
          setCameraReady(false);
          setStatus(
            "Press Open camera inside WebView, then Start Tracking."
          );
        }}
        onMessage={(event) =>
          handleMessage(event.nativeEvent.data)
        }
        style={styles.webview}
      />

      <View style={styles.metrics}>
        <Text style={styles.metricTitle}>
          LIVE WORKOUT TRACKING
        </Text>

        <Text style={styles.repCount}>
          {repetitions}
        </Text>

        <Text style={styles.repLabel}>
          REPETITIONS
        </Text>

        <Text style={styles.metric}>
          Movement: {movementPhase}
        </Text>

        <Text style={styles.metric}>
          Frames analyzed: {framesAnalyzed}
        </Text>

        <Text style={styles.metric}>
          Usable frames: {usableFrames}
        </Text>

        <Text style={styles.metric}>
          Person detected: {personDetected ? "Yes" : "No"}
        </Text>

        <Text style={styles.metric}>
          Landmarks: {landmarkCount}
        </Text>

        <Text style={styles.metric}>
          Processing time: {processingTime} ms
        </Text>
      </View>

      <Text style={styles.status}>
        {status}
      </Text>

      <Pressable
        disabled={busy}
        onPress={() => {
          if (tracking) {
            void stopTracking();
          } else {
            void startTracking();
          }
        }}
        style={[
          styles.button,
          tracking && styles.stopButton,
          busy && styles.disabled,
        ]}
      >
        {busy ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>
            {tracking
              ? "STOP TRACKING"
              : "START TRACKING"}
          </Text>
        )}
      </Pressable>

      <Pressable
        onPress={() => {
          if (tracking || busy) {
            setStatus(
              "Stop tracking before leaving the test screen."
            );
            return;
          }

          router.back();
        }}
        style={styles.backButton}
      >
        <Text style={styles.buttonText}>
          Back
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F7F7",
    padding: 12,
  },

  title: {
    fontSize: 19,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
  },

  webview: {
    flex: 1,
    borderRadius: 12,
  },

  metrics: {
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
    alignItems: "center",
  },

  metricTitle: {
    fontSize: 14,
    fontWeight: "bold",
  },

  repCount: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#6C63FF",
  },

  repLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#777",
  },

  metric: {
    fontSize: 12,
    color: "#333",
    marginTop: 3,
  },

  status: {
    fontSize: 12,
    textAlign: "center",
    color: "#555",
    marginVertical: 8,
  },

  button: {
    backgroundColor: "#6C63FF",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 8,
  },

  stopButton: {
    backgroundColor: "#D9534F",
  },

  backButton: {
    backgroundColor: "#444",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },

  disabled: {
    opacity: 0.5,
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
});