import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { File, Paths } from "expo-file-system";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import * as Speech from "expo-speech";
import { useHandsFreeCoach } from "../hooks/useHandsFreeCoach";
import {
  endWorkoutSession, startWorkoutSession, submitWorkoutFrames, uploadLiveCoachSnapshot, requestGeminiFeedback,
  type CoachExercise, type PoseLandmark, type WorkoutSession,
} from "../api/liveCoach";

// Keep the exact HTTPS origin and canvas capture path that worked on the emulator.
const CAMERA_URL = "https://webrtc.github.io/samples/src/content/getusermedia/gum/";
const INTERVAL_MS = 250;
const EXERCISES: { id: CoachExercise; label: string }[] = [
  { id: "squat", label: "Squats" },
  { id: "pushup", label: "Push-ups" },
  { id: "bicep_curl", label: "Bicep Curls" },
];

// This runs on the existing HTTPS page. It keeps its original Open camera button
// and getUserMedia() implementation, but removes the sample's unrelated text.
// IMPORTANT: We do not replace the working HTTPS origin with inline HTML.
const CAMERA_SETUP = `
(function () {
  if (window.__fitCoachInstalled) return true;
  window.__fitCoachInstalled = true;
  var style = document.createElement('style');
  style.textContent = \`
    html,body { margin:0!important; padding:0!important; background:#090c16!important; overflow:hidden!important; }
    body * { visibility:hidden!important; }
    video { visibility:visible!important; display:block!important; position:fixed!important;
      inset:0!important; width:100vw!important; height:100vh!important;
      object-fit:contain!important; background:#090c16!important; z-index:10!important; }
    button#showVideo, button#startButton, button#start,
    button[onclick] { visibility:visible!important; position:fixed!important;
      top:50%!important; left:50%!important; transform:translate(-50%,-50%)!important;
      z-index:20!important; background:#6c63ff!important; color:white!important;
      border:0!important; border-radius:12px!important; padding:16px 22px!important;
      font-size:16px!important; white-space:nowrap!important; }
    body.fit-camera-ready button { display:none!important; }
    canvas#fit-pose-overlay { visibility:visible!important; position:fixed!important;
      inset:0!important; width:100vw!important; height:100vh!important;
      z-index:15!important; pointer-events:none!important; background:transparent!important; }
  \`;
  document.head.appendChild(style);
  // Draw on a separate canvas: the original camera capture remains unchanged.
  var overlay = document.createElement('canvas');
  overlay.id = 'fit-pose-overlay';
  document.body.appendChild(overlay);
  var connections = [
    [11,12],[11,13],[13,15],[12,14],[14,16],
    [11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28],
    [27,29],[29,31],[28,30],[30,32],
    [15,17],[15,19],[15,21],[16,18],[16,20],[16,22],
    [0,1],[1,2],[2,3],[3,7],[0,4],[4,5],[5,6],[6,8],
    [9,10]
  ];
  window.__fitDrawPose = function (points, enabled) {
    var ctx = overlay.getContext('2d');
    if (!ctx) return;
    var w = window.innerWidth, h = window.innerHeight;
    if (overlay.width !== w || overlay.height !== h) {
      overlay.width = w; overlay.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    if (!enabled || !Array.isArray(points) || !points.length) return;
    var video = document.querySelector('video');
    if (!video || !video.videoWidth || !video.videoHeight) return;
    // Match CSS object-fit: contain and its letterboxing.
    var scale = Math.min(w / video.videoWidth, h / video.videoHeight);
    var drawW = video.videoWidth * scale, drawH = video.videoHeight * scale;
    var offX = (w - drawW) / 2, offY = (h - drawH) / 2;
    // The JPEG is captured unmirrored using drawImage(video,...).
    // If the video preview is mirrored, mirror only the overlay display.
    var mirrored = window.getComputedStyle(video).transform;
    var flip = mirrored && mirrored !== 'none' && mirrored.indexOf('matrix(-1,') === 0;
    var mapped = {};
    points.forEach(function (p) {
      if (p && Number.isFinite(p.x) && Number.isFinite(p.y) && (p.visibility == null || p.visibility >= 0.5)) {
        mapped[p.id] = {x:offX + (flip ? 1-p.x : p.x)*drawW, y:offY+p.y*drawH};
      }
    });
    ctx.strokeStyle = '#37ff94'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    connections.forEach(function (pair) {
      var a=mapped[pair[0]], b=mapped[pair[1]];
      if (!a || !b) return;
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
    });
    Object.keys(mapped).forEach(function (id) {
      var p=mapped[id];
      ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);
      ctx.fillStyle='#ffe66d';ctx.fill();
      ctx.lineWidth=1;ctx.strokeStyle='#101424';ctx.stroke();
    });
  };
  var reported = false;
  window.__fitCoachWatch = setInterval(function () {
    var video = document.querySelector('video');
    if (video && video.readyState >= 2 && video.videoWidth && video.videoHeight) {
      document.body.classList.add('fit-camera-ready');
      if (!reported) {
        reported = true;
        window.ReactNativeWebView.postMessage(JSON.stringify({type:'camera-ready'}));
      }
    }
  }, 350);
})();
true;
`;

// Switch the active camera within the existing HTTPS WebView, without changing
// the working capture/MediaPipe pipeline.
function cameraSwitchScript(facing: "user" | "environment"): string {
  return `
  (async function () {
    try {
      var video = document.querySelector('video');
      if (!video) throw Error('Open the camera first');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
        throw Error('Camera switching is unavailable');
      var previous = video.srcObject;
      // Request the other facing camera before stopping the working one.
      var stream = await navigator.mediaDevices.getUserMedia({
        audio: false, video: { facingMode: { ideal: ${JSON.stringify(facing)} } }
      });
      var oldTrack = previous && previous.getVideoTracks && previous.getVideoTracks()[0];
      var newTrack = stream.getVideoTracks()[0];
      // On devices with only one camera, report that the switch is unavailable.
      if (oldTrack && newTrack && oldTrack.getSettings && newTrack.getSettings) {
        var oldId = oldTrack.getSettings().deviceId;
        var newId = newTrack.getSettings().deviceId;
        if (oldId && newId && oldId === newId) {
          stream.getTracks().forEach(function (t) { t.stop(); });
          throw Error('No alternate camera was selected on this device');
        }
      }
      video.srcObject = stream;
      await video.play();
      if (previous && previous !== stream && previous.getTracks) {
        previous.getTracks().forEach(function (t) { t.stop(); });
      }
      if (window.__fitDrawPose) window.__fitDrawPose([], false);
      window.ReactNativeWebView.postMessage(JSON.stringify({type:'camera-switched', facing:${JSON.stringify(facing)}}));
    } catch (e) {
      window.ReactNativeWebView.postMessage(JSON.stringify({type:'camera-switch-error', message:String(e)}));
    }
  })();
  true;
  `;
}

const CAPTURE_SCRIPT = `
(function () {
  try {
    var video = document.querySelector('video');
    if (!video || video.readyState < 2 || !video.videoWidth) throw Error('Camera not ready');
    var canvas = document.createElement('canvas');
    canvas.width = 480; canvas.height = 360;
    var context = canvas.getContext('2d');
    if (!context) throw Error('Canvas unavailable');
    context.drawImage(video,0,0,480,360);
    window.ReactNativeWebView.postMessage(JSON.stringify({type:'frame', imageData:canvas.toDataURL('image/jpeg',0.65)}));
  } catch(e) {
    window.ReactNativeWebView.postMessage(JSON.stringify({type:'frame-error',message:String(e)}));
  }
})();
true;
`;

function poseOverlayScript(points: PoseLandmark[], enabled: boolean): string {
  // JSON.stringify prevents the landmark data from being interpreted as JS source.
  return `window.__fitDrawPose && window.__fitDrawPose(${JSON.stringify(points)}, ${enabled}); true;`;
}

type CoachMessage = { text: string; kind: "good" | "tip" | "warning" };
const NEUTRAL: CoachMessage = { text: "Start moving. Gemini will analyze your joint measurements and provide coaching.", kind: "tip" };

function joint(points: PoseLandmark[], id: number) {
  const p = points.find(item => item.id === id);
  return p && p.visibility >= 0.55 ? p : null;
}
function angle(a: PoseLandmark, b: PoseLandmark, c: PoseLandmark) {
  const ux = a.x - b.x, uy = a.y - b.y;
  const vx = c.x - b.x, vy = c.y - b.y;
  const divisor = Math.hypot(ux, uy) * Math.hypot(vx, vy);
  if (!divisor) return null;
  return Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy) / divisor))) * 180 / Math.PI;
}
function measurePose(exercise: CoachExercise, points: PoseLandmark[]) {
  const sides = [
    { shoulder: 11, elbow: 13, wrist: 15, hip: 23, knee: 25, ankle: 27 },
    { shoulder: 12, elbow: 14, wrist: 16, hip: 24, knee: 26, ankle: 28 },
  ];
  for (const ids of sides) {
    const shoulder = joint(points, ids.shoulder), elbow = joint(points, ids.elbow);
    const wrist = joint(points, ids.wrist), hip = joint(points, ids.hip);
    const knee = joint(points, ids.knee), ankle = joint(points, ids.ankle);
    if (!shoulder || !hip) continue;
    const measurements: Record<string, number> = {};
    if (knee && ankle) {
      const kneeAngle = angle(hip, knee, ankle);
      if (kneeAngle !== null) measurements.kneeAngle = kneeAngle;
      const hipAngle = angle(shoulder, hip, knee);
      if (hipAngle !== null) measurements.hipAngle = hipAngle;
    }
    if (elbow && wrist) {
      const elbowAngle = angle(shoulder, elbow, wrist);
      if (elbowAngle !== null) measurements.elbowAngle = elbowAngle;
    }
    if (ankle) {
      const bodyAngle = angle(shoulder, hip, ankle);
      if (bodyAngle !== null) measurements.bodyAngle = bodyAngle;
    }
    const dx = shoulder.x - hip.x, dy = shoulder.y - hip.y;
    if (Math.hypot(dx, dy) > 0.001) {
      measurements.torsoLeanDegrees = Math.atan2(Math.abs(dx), Math.abs(dy)) * 180 / Math.PI;
    }
    const required = exercise === "squat" ? "kneeAngle" : "elbowAngle";
    if (required in measurements) return measurements;
  }
  return null;
}

export default function LiveCoachScreen() {
  const router = useRouter();
  const webRef = useRef<WebView>(null);
  const mounted = useRef(true);
  const active = useRef(false);
  const processing = useRef(false);
  const stopping = useRef(false);
  const sessionId = useRef<string | null>(null);
  const sessionSnapshot = useRef<WorkoutSession | null>(null);
  const startedAt = useRef(0);
  const lastCapture = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFeedback = useRef({ text: "", at: 0 });
  const geminiBusy = useRef(false);
  const lastGeminiAt = useRef(0);
  const geminiRequestToken = useRef(0);
  const voiceEnabledRef = useRef(true);
  const lastSpokenRef = useRef({ text: "", at: 0 });
  const speakingRef = useRef(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [showSkeleton, setShowSkeleton] = useState(true);
  const showSkeletonRef = useRef(true);
  const latestPoseRef = useRef<PoseLandmark[]>([]);
  const latestPoseAtRef = useRef(0);
  const enablingHandsFreeRef = useRef(false);
  const GEMINI_INTERVAL_MS = 5000;
  const [exercise,setExercise] = useState<CoachExercise>("squat");
  const [cameraReady,setCameraReady] = useState(false);
  const [tracking,setTracking] = useState(false);
  const [busy,setBusy] = useState(false);
  const [session,setSession] = useState<WorkoutSession | null>(null);
  const [detected,setDetected] = useState(false);
  const [feedback,setFeedback] = useState<CoachMessage>(NEUTRAL);
  const [status,setStatus] = useState("Tap Open camera in the preview to begin.");
  const [cameraFacing, setCameraFacing] = useState<"user" | "environment">("user");
  const [switchingCamera, setSwitchingCamera] = useState(false);
  const reps = session?.analysis?.totalRepetitions ?? 0;
  const phase = session?.analysis?.finalPhase ?? "Waiting";

  const handsFree = useHandsFreeCoach({
  getWorkoutContext: () => {
    const currentSession = sessionSnapshot.current;

    const poseIsFresh =
      active.current &&
      Date.now() - latestPoseAtRef.current < 3000;

    const measurements = poseIsFresh
      ? measurePose(exercise, latestPoseRef.current)
      : null;

    return {
      exercise,
      phase:
        currentSession?.analysis?.finalPhase ?? "Waiting",
      repetitions:
        currentSession?.analysis?.totalRepetitions ?? 0,
      measurements: measurements ?? {},
    };
  },
});

const handsFreeStatus = {
  DISABLED: "Hands-free disabled",
  STANDBY: 'Say "Hey Coach"',
  LISTENING: "Listening to your question...",
  THINKING: "Coach is thinking...",
  SPEAKING: "Coach is responding...",
  FOLLOW_UP: "Ask a follow-up question...",
}[handsFree.state];

async function toggleHandsFree() {
  if (handsFree.enabledRef.current) {
    handsFree.disable();
    return;
  }

  if (
    !active.current ||
    stopping.current ||
    enablingHandsFreeRef.current
  ) {
    return;
  }

  enablingHandsFreeRef.current = true;

  try {
    voiceEnabledRef.current = true;
    setVoiceEnabled(true);
    await handsFree.enable();
  } finally {
    enablingHandsFreeRef.current = false;

    if (!active.current || stopping.current) {
      handsFree.disable();
    }
  }
}

  function clearCapture() { if (timer.current) { clearTimeout(timer.current); timer.current = null; } }
  function scheduleCapture() {
    clearCapture();
    if (!mounted.current || !active.current || stopping.current) return;
    timer.current = setTimeout(() => {
      if (!mounted.current || !active.current || stopping.current || processing.current) return;
      processing.current = true;
      lastCapture.current = Date.now();
      webRef.current?.injectJavaScript(CAPTURE_SCRIPT);
    }, Math.max(0, INTERVAL_MS - (Date.now() - lastCapture.current)));
  }


 function speakFeedback(message: string) {
  if (
    !voiceEnabledRef.current ||
    !active.current ||
    stopping.current ||
    handsFree.enabledRef.current ||
    enablingHandsFreeRef.current
  ) {
    return;
  }
    const now = Date.now();
    if (message === lastSpokenRef.current.text || now - lastSpokenRef.current.at < 6500 || speakingRef.current) return;
    lastSpokenRef.current = { text: message, at: now };
    speakingRef.current = true;
    Speech.speak(message, {
      language: "en-US", rate: 0.95, pitch: 1.0,
      onDone: () => { speakingRef.current = false; },
      onStopped: () => { speakingRef.current = false; },
      onError: () => { speakingRef.current = false; },
    });
  }

  function toggleVoice() {
    const next = !voiceEnabledRef.current;

    voiceEnabledRef.current = next;
    setVoiceEnabled(next);

    if (!next) {
      handsFree.disable();
      speakingRef.current = false;
      void Speech.stop();
    }
  }

  function toggleSkeleton() {
    const enabled = !showSkeletonRef.current;
    showSkeletonRef.current = enabled;
    setShowSkeleton(enabled);
    webRef.current?.injectJavaScript(
      poseOverlayScript(active.current ? latestPoseRef.current : [], enabled)
    );
  }

  function clearSkeleton() {
    latestPoseRef.current = [];
    latestPoseAtRef.current = 0;

    webRef.current?.injectJavaScript(
      poseOverlayScript([], false)
    );
  }

  function flipCamera() {
    if (!cameraReady || switchingCamera || processing.current) return;
    const next = cameraFacing === "user" ? "environment" : "user";
    setSwitchingCamera(true);
    clearSkeleton();
    webRef.current?.injectJavaScript(cameraSwitchScript(next));
  }
  function updateFeedback(next: CoachMessage) {
    if (!mounted.current || !active.current) return;
    if (next.text === lastFeedback.current.text) return;
    lastFeedback.current = { text: next.text, at: Date.now() };
    setFeedback(next);
    // Only speak generated Gemini instructions, not diagnostic or fallback text.
  }
  function maybeRequestGemini(points: PoseLandmark[], currentSession: WorkoutSession | null) {
    if (!active.current || stopping.current || geminiBusy.current) return;
    const now = Date.now();
    if (now - lastGeminiAt.current < GEMINI_INTERVAL_MS) return;
    const measurements = measurePose(exercise, points);
    if (!measurements) return;
    lastGeminiAt.current = now;
    geminiBusy.current = true;
    const token = geminiRequestToken.current;
    // Intentionally don't await Gemini: camera capture and rep counting must not stall.
    void requestGeminiFeedback({
      exercise,
      phase: currentSession?.analysis?.finalPhase ?? "unknown",
      repetitions: currentSession?.analysis?.totalRepetitions ?? 0,
      ...measurements,
    }).then(result => {
      if (token !== geminiRequestToken.current || !active.current || stopping.current) return;
      updateFeedback({ text: result.message, kind: "tip" });
      speakFeedback(result.message);
    }).catch(error => {
      console.warn("Gemini feedback unavailable:", error);
      // Don't replace a valid coaching message with a network error.
    }).finally(() => { geminiBusy.current = false; });
  }
  async function processFrame(imageData: string) {
    try {
      if (!imageData.startsWith("data:image/jpeg;base64,")) throw Error("Invalid camera image");
      const file = new File(Paths.cache, `coach-${Date.now()}.jpg`);
      file.create({ overwrite:true });
      file.write(imageData.slice("data:image/jpeg;base64,".length), { encoding:"base64" });
      const pose = await uploadLiveCoachSnapshot(file.uri);
      // Remove temporary frames to avoid growing the emulator's cache.
      try { file.delete(); } catch { /* no-op */ }
      if (!mounted.current) return;
      setDetected(pose.personDetected);
      // Draw the landmarks returned by MediaPipe on the live camera preview.
      const visiblePose = pose.personDetected ? pose.landmarks : [];
      latestPoseRef.current = visiblePose;
      latestPoseAtRef.current = pose.personDetected ? Date.now() : 0;
      if (active.current && !stopping.current) {
        webRef.current?.injectJavaScript(poseOverlayScript(visiblePose, showSkeletonRef.current));
      }
      if (!pose.personDetected) updateFeedback({text:"Move back so the camera can see your full body.",kind:"warning"});
      else maybeRequestGemini(pose.landmarks, sessionSnapshot.current);
      if (active.current && !stopping.current && sessionId.current) {
        const updated = await submitWorkoutFrames(sessionId.current,[{
          timestampSeconds:(Date.now()-startedAt.current)/1000,
          personDetected:pose.personDetected, landmarks:pose.landmarks,
        }]);
        if (mounted.current) { sessionSnapshot.current = updated; setSession(updated); }
      }
    } catch (e) {
      latestPoseAtRef.current = 0;
      if (mounted.current) setStatus(`Frame processing error: ${String(e)}`);
    } finally {
      processing.current = false;
      if (active.current && !stopping.current) scheduleCapture();
    }
  }
  function onMessage(event: WebViewMessageEvent) {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === "camera-ready") {
        setCameraReady(true); setStatus("Camera ready. Start your workout.");
      } else if (data.type === "camera-switched") {
        setCameraFacing(data.facing === "environment" ? "environment" : "user");
        setSwitchingCamera(false);
        setStatus("Camera switched. Continue your workout.");
      } else if (data.type === "camera-switch-error") {
        setSwitchingCamera(false);
        setStatus(`Camera switch unavailable: ${data.message}`);
      } else if (data.type === "frame") {
        void processFrame(data.imageData);
      } else if (data.type === "frame-error") {
        processing.current = false;
        setStatus(`Camera error: ${data.message}`);
        if (active.current) scheduleCapture();
      }
    } catch (e) {
      processing.current = false; setStatus(String(e));
      if (active.current) scheduleCapture();
    }
  }
  async function startWorkout() {
    if (busy || active.current || stopping.current || !cameraReady) return;
    setBusy(true);
    try {
      const created = await startWorkoutSession(exercise);
      sessionId.current = created.sessionId;
      startedAt.current = Date.now(); lastCapture.current = 0;
      sessionSnapshot.current = created; setSession(created); setDetected(false);
      geminiRequestToken.current += 1; lastGeminiAt.current = 0;
      lastSpokenRef.current = { text: "", at: 0 }; speakingRef.current = false;
      void Speech.stop();
      lastFeedback.current = {text:"",at:0}; setFeedback(NEUTRAL);
      clearSkeleton();
      active.current = true; setTracking(true);
      setStatus("Workout in progress"); scheduleCapture();
    } catch(e) { setStatus(`Could not start: ${String(e)}`); }
    finally { if(mounted.current) setBusy(false); }
  }
  async function stopWorkout() {
    if (stopping.current || !sessionId.current) return;
    handsFree.disable();
    stopping.current = true; active.current = false; geminiRequestToken.current += 1; clearCapture();
    clearSkeleton();
    speakingRef.current = false; void Speech.stop();
    setTracking(false); setBusy(true);
    const deadline = Date.now()+10000;
    while(processing.current && Date.now()<deadline) await new Promise(r=>setTimeout(r,100));
    try {
      const id = sessionId.current;
      if (id) {
        const finished = await endWorkoutSession(id);
        sessionId.current = null;
        if (mounted.current) {
          sessionSnapshot.current = finished; setSession(finished);
          setFeedback({text:`Workout complete! ${finished.analysis.totalRepetitions} repetitions recorded.`,kind:"good"});
          setStatus("Workout completed");
        }
      }
    } catch(e) { if(mounted.current) setStatus(`Could not stop: ${String(e)}`); }
    finally { stopping.current = false; if(mounted.current) setBusy(false); }
  }
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false; active.current = false; geminiRequestToken.current += 1; clearCapture();
      clearSkeleton();
      speakingRef.current = false; void Speech.stop();
      if (sessionId.current) void endWorkoutSession(sessionId.current).catch(console.error);
    };
  },[]);
  return <SafeAreaView style={styles.root}>
    <View style={styles.header}><Text style={styles.heading}>Live AI Coach</Text>
      <Pressable disabled={tracking || busy} onPress={()=>router.canGoBack()?router.back():router.replace("/coach")}><Text style={styles.back}>Back</Text></Pressable>
    </View>
    <View style={styles.exercises}>{EXERCISES.map(e=><Pressable key={e.id} disabled={tracking || busy}
      onPress={()=>{setExercise(e.id);sessionSnapshot.current=null;setSession(null);setFeedback(NEUTRAL);}}
      style={[styles.exercise,exercise===e.id && styles.exerciseActive]}>
      <Text style={[styles.exerciseLabel,exercise===e.id && styles.exerciseLabelActive]}>{e.label}</Text>
    </Pressable>)}</View>
    <View style={styles.cameraBox}>
      <WebView ref={webRef} source={{uri:CAMERA_URL}} originWhitelist={["*"]}
        javaScriptEnabled domStorageEnabled mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback injectedJavaScript={CAMERA_SETUP}
        onMessage={onMessage} onLoadStart={()=>{setCameraReady(false);setSwitchingCamera(false);setCameraFacing("user");}}
        onError={e=>setStatus(`Camera page: ${e.nativeEvent.description}`)}
        style={styles.camera}/>
      <Pressable onPress={toggleSkeleton} accessibilityRole="button"
        accessibilityLabel={showSkeleton ? "Hide pose skeleton" : "Show pose skeleton"}
        style={styles.skeletonToggle}>
        <Text style={styles.skeletonToggleText}>{showSkeleton ? "Skeleton ON" : "Skeleton OFF"}</Text>
      </Pressable>
      <Pressable onPress={flipCamera} disabled={!cameraReady || switchingCamera || processing.current}
        accessibilityRole="button" accessibilityLabel="Switch between front and rear camera"
        style={[styles.flipCameraButton, (!cameraReady || switchingCamera) && styles.disabled]}>
        <Text style={styles.flipCameraText}>{switchingCamera ? "Switching..." : "↻ Flip Camera"}</Text>
      </Pressable>
      <View pointerEvents="none" style={styles.cameraBadge}><Text style={styles.cameraBadgeText}>{cameraReady?tracking?"● LIVE TRACKING":"● CAMERA READY":"○ CAMERA OFF"}</Text></View>
    </View>
    <View style={styles.repStrip}>
      <View><Text style={styles.smallLabel}>REPETITIONS</Text><Text style={styles.reps}>{reps}</Text></View>
      <View style={styles.phaseBox}><Text style={styles.smallLabel}>MOVEMENT</Text><Text style={styles.phase}>{phase}</Text></View>
    </View>
    <View style={[styles.feedback,feedback.kind==="warning" && styles.feedbackWarning]}>
      <View style={styles.feedbackHeader}>
        <Text style={styles.feedbackTitle}>✦ LIVE COACH</Text>
        <Pressable onPress={toggleVoice} accessibilityRole="button" accessibilityLabel={voiceEnabled ? "Mute coaching voice" : "Enable coaching voice"} style={styles.voiceButton}>
          <Text style={styles.voiceButtonText}>{voiceEnabled ? "🔊 Voice on" : "🔇 Voice off"}</Text>
        </Pressable>
      </View>
<Text style={styles.feedbackText}>{feedback.text}</Text>
</View>

<View style={styles.handsFreePanel}>
  <View style={styles.feedbackHeader}>
    <Text style={styles.feedbackTitle}>
      HANDS-FREE COACH
    </Text>

    <Pressable
      disabled={!tracking || busy}
      onPress={() => void toggleHandsFree()}
      accessibilityRole="button"
      accessibilityLabel={
        handsFree.enabled
          ? "Disable hands-free coaching"
          : "Enable hands-free coaching"
      }
      style={[
        styles.handsFreeButton,
        handsFree.enabled && styles.handsFreeButtonActive,
        (!tracking || busy) && styles.disabled,
      ]}
    >
      <Text
        style={[
          styles.handsFreeButtonText,
          handsFree.enabled && { color: "white" },
        ]}
      >
        {handsFree.enabled ? "MIC ON" : "MIC OFF"}
      </Text>
    </Pressable>
  </View>

  <Text style={styles.handsFreeStatus}>
    {handsFreeStatus}
  </Text>

  {handsFree.enabled && !!handsFree.transcript && (
    <Text
      style={styles.conversationQuestion}
      numberOfLines={2}
    >
      You: {handsFree.transcript}
    </Text>
  )}

  {handsFree.enabled && !!handsFree.response && (
    <Text
      style={styles.conversationResponse}
      numberOfLines={3}
    >
      Coach: {handsFree.response}
    </Text>
  )}

  {!!handsFree.error && (
    <Text style={styles.conversationError}>
      {handsFree.error}
    </Text>
  )}
</View>

<Pressable disabled={busy || (!tracking && !cameraReady)}
      onPress={()=>void(tracking?stopWorkout():startWorkout())}
      style={[styles.mainButton,tracking && styles.stopButton,(busy || (!tracking && !cameraReady)) && styles.disabled]}>
      {busy?<ActivityIndicator color="white"/>:<Text style={styles.mainButtonText}>{tracking?"STOP WORKOUT":"START WORKOUT"}</Text>}
    </Pressable>
    <Text style={styles.status}>{status}</Text>
  </SafeAreaView>;
}
const styles=StyleSheet.create({
  handsFreePanel: { backgroundColor: "#e8f4ee", padding: 12, borderRadius: 14, marginTop: 10 },
  handsFreeButton: { backgroundColor: "#ffffff", paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  handsFreeButtonActive: { backgroundColor: "#238b57" },
  handsFreeButtonText: { fontSize: 12, fontWeight: "800", color: "#454555" },
  handsFreeStatus: { fontSize: 13, fontWeight: "700", color: "#238b57", marginTop: 5 },
  conversationQuestion: { fontSize: 12, color: "#666677", marginTop: 6 },
  conversationResponse: { fontSize: 14, fontWeight: "600", color: "#24243b", marginTop: 5, lineHeight: 19 },
  conversationError: { fontSize: 12, color: "#c0392b", marginTop: 5 },
  root:{flex:1,backgroundColor:"#f5f5fa",paddingHorizontal:14,paddingTop:52},
  header:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:12},
  heading:{fontSize:24,fontWeight:"800",color:"#151525"},back:{fontSize:15,color:"#6c63ff",fontWeight:"700",paddingVertical:10,paddingHorizontal:8},
  exercises:{flexDirection:"row",gap:7,marginBottom:12},
  exercise:{flex:1,paddingVertical:13,borderRadius:12,backgroundColor:"white",alignItems:"center",borderWidth:1,borderColor:"#e5e5ee"},
  exerciseActive:{backgroundColor:"#6c63ff",borderColor:"#6c63ff"},
  exerciseLabel:{fontSize:12,fontWeight:"700",color:"#454555"},exerciseLabelActive:{color:"white"},
  cameraBox:{flex:1,minHeight:220,borderRadius:18,overflow:"hidden",backgroundColor:"#090c16"},camera:{flex:1,backgroundColor:"#090c16"},
  skeletonToggle:{position:"absolute",top:10,right:10,zIndex:2,backgroundColor:"#101424dd",paddingHorizontal:10,paddingVertical:8,borderRadius:20},
  skeletonToggleText:{color:"#e7e7ff",fontSize:11,fontWeight:"800"},
  flipCameraButton:{position:"absolute",bottom:12,right:12,zIndex:2,backgroundColor:"#101424dd",paddingHorizontal:12,paddingVertical:10,borderRadius:20},
  flipCameraText:{color:"#e7e7ff",fontSize:12,fontWeight:"800"},
  cameraBadge:{position:"absolute",top:10,left:10,backgroundColor:"#101424cc",paddingHorizontal:10,paddingVertical:7,borderRadius:20},
  cameraBadgeText:{color:"#e7e7ff",fontWeight:"800",fontSize:10},
  repStrip:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",backgroundColor:"white",borderRadius:14,paddingHorizontal:20,paddingVertical:10,marginTop:10},
  smallLabel:{fontSize:10,fontWeight:"800",color:"#858596",letterSpacing:1.2},reps:{fontSize:42,fontWeight:"900",color:"#6c63ff",lineHeight:48},
  phaseBox:{alignItems:"flex-end"},phase:{fontSize:16,fontWeight:"700",color:"#242438",marginTop:6},
  feedback:{backgroundColor:"#ece9ff",padding:14,borderRadius:14,marginTop:10,minHeight:88,justifyContent:"center"},
  feedbackWarning:{backgroundColor:"#fff0e4"},feedbackTitle:{fontSize:11,fontWeight:"900",color:"#6c63ff",letterSpacing:1},
  feedbackText:{fontSize:16,fontWeight:"700",color:"#24243b",marginTop:6,lineHeight:22},
  feedbackHeader:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:8},
  voiceButton:{backgroundColor:"#ffffffaa",paddingHorizontal:10,paddingVertical:7,borderRadius:10},
  voiceButtonText:{fontSize:12,fontWeight:"700",color:"#5148bd"},
  mainButton:{backgroundColor:"#6c63ff",borderRadius:13,alignItems:"center",padding:16,marginTop:10},
  stopButton:{backgroundColor:"#df555f"},disabled:{opacity:.45},mainButtonText:{color:"white",fontWeight:"900",fontSize:15},
  status:{fontSize:11,color:"#666677",textAlign:"center",marginTop:8},
});
