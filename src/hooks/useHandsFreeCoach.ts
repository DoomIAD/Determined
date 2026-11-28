
import { useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import * as Speech from "expo-speech";

import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";

import {
  askLiveCoach,
  type CoachConversationRequest,
  type CoachConversationMessage,
} from "../api/liveCoach";

export type HandsFreeCoachState =
  | "DISABLED"
  | "STANDBY"
  | "LISTENING"
  | "THINKING"
  | "SPEAKING"
  | "FOLLOW_UP";

type WorkoutContext = Omit<
  CoachConversationRequest,
  "question" | "history"
>;

type HandsFreeCoachOptions = {
  getWorkoutContext: () => WorkoutContext;
};

const FOLLOW_UP_TIMEOUT_MS = 20000;
const RESTART_DELAY_MS = 750;
const MAX_HISTORY = 10;

const WAKE_PHRASE = /\b(?:hey|okay|ok)\s+coach\b/i;

export function useHandsFreeCoach(
  options: HandsFreeCoachOptions
) {
  const [enabled, setEnabled] = useState(false);

  const [state, setState] =
    useState<HandsFreeCoachState>("DISABLED");

  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [error, setError] = useState<string | null>(null);

  const enabledRef = useRef(false);
  const mountedRef = useRef(true);
  const startingRef = useRef(false);
  const generationRef = useRef(0);

  const stateRef =
    useRef<HandsFreeCoachState>("DISABLED");

  const optionsRef = useRef(options);
  optionsRef.current = options;

  const historyRef =
    useRef<CoachConversationMessage[]>([]);

  const pendingQuestionRef = useRef<string | null>(null);
  const followUpUntilRef = useRef(0);

  const restartTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  const followUpTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  function changeState(next: HandsFreeCoachState) {
    stateRef.current = next;

    if (mountedRef.current) {
      setState(next);
    }
  }

  function clearRestartTimer() {
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  }

  function clearFollowUpTimer() {
    if (followUpTimerRef.current) {
      clearTimeout(followUpTimerRef.current);
      followUpTimerRef.current = null;
    }
  }

  function isCurrent(generation: number) {
    return (
      mountedRef.current &&
      enabledRef.current &&
      generationRef.current === generation
    );
  }

  function openFollowUpWindow(
    next: "LISTENING" | "FOLLOW_UP"
  ) {
    clearFollowUpTimer();

    followUpUntilRef.current =
      Date.now() + FOLLOW_UP_TIMEOUT_MS;

    changeState(next);

    followUpTimerRef.current = setTimeout(() => {
      if (!enabledRef.current) return;

      if (
        stateRef.current === "LISTENING" ||
        stateRef.current === "FOLLOW_UP"
      ) {
        followUpUntilRef.current = 0;
        changeState("STANDBY");
      }
    }, FOLLOW_UP_TIMEOUT_MS);
  }

  async function startListening() {
    if (
      !enabledRef.current ||
      !mountedRef.current ||
      startingRef.current ||
      AppState.currentState !== "active" ||
      stateRef.current === "THINKING" ||
      stateRef.current === "SPEAKING"
    ) {
      return;
    }

    const generation = generationRef.current;
    startingRef.current = true;

    try {
      const recognitionState =
        await ExpoSpeechRecognitionModule.getStateAsync();

      if (!isCurrent(generation)) return;

      if (recognitionState !== "inactive") {
        scheduleRestart();
        return;
      }

      ExpoSpeechRecognitionModule.start({
        lang: "en-US",
        interimResults: false,
        continuous: false,
        maxAlternatives: 1,
        contextualStrings: [
          "Hey Coach",
          "squat",
          "pushup",
          "bicep curl",
          "repetitions",
          "workout",
        ],
      });
    } catch (cause) {
      if (isCurrent(generation)) {
        disable();

        setError(
          cause instanceof Error
            ? cause.message
            : "Could not start speech recognition."
        );
      }
    } finally {
      startingRef.current = false;
    }
  }

  function scheduleRestart(
    delay = RESTART_DELAY_MS
  ) {
    clearRestartTimer();

    if (!enabledRef.current) return;

    restartTimerRef.current = setTimeout(() => {
      restartTimerRef.current = null;
      void startListening();
    }, delay);
  }

  function disable() {
    enabledRef.current = false;
    generationRef.current++;

    clearRestartTimer();
    clearFollowUpTimer();

    pendingQuestionRef.current = null;
    followUpUntilRef.current = 0;
    historyRef.current = [];

    try {
      ExpoSpeechRecognitionModule.abort();
    } catch {
      // Recognition may already be inactive.
    }

    void Speech.stop().catch(() => {});

    changeState("DISABLED");

    if (mountedRef.current) {
      setEnabled(false);
    }
  }

  async function enable() {
    if (enabledRef.current) return;

    const generation = ++generationRef.current;

    try {
      setError(null);

      const permission =
        await ExpoSpeechRecognitionModule
          .requestPermissionsAsync();

      if (
        !mountedRef.current ||
        generation !== generationRef.current
      ) {
        return;
      }

      if (!permission.granted) {
        setError("Microphone permission was denied.");
        return;
      }

      if (
        !ExpoSpeechRecognitionModule
          .isRecognitionAvailable()
      ) {
        setError(
          "Speech recognition is unavailable on this device."
        );
        return;
      }

      await Speech.stop();

      if (
        !mountedRef.current ||
        generation !== generationRef.current
      ) {
        return;
      }

      historyRef.current = [];
      pendingQuestionRef.current = null;

      setTranscript("");
      setResponse("");

      enabledRef.current = true;
      setEnabled(true);

      changeState("STANDBY");

      await startListening();
    } catch (cause) {
      if (
        mountedRef.current &&
        generation === generationRef.current
      ) {
        disable();

        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to enable hands-free coaching."
        );
      }
    }
  }

  async function processQuestion(question: string) {
    const generation = generationRef.current;

    if (!isCurrent(generation)) return;

    clearRestartTimer();
    clearFollowUpTimer();

    changeState("THINKING");

    try {
      const workout =
        optionsRef.current.getWorkoutContext();

      const result = await askLiveCoach({
        ...workout,
        question,
        history: historyRef.current.slice(-MAX_HISTORY),
      });

      if (!isCurrent(generation)) return;

      const message = result.message?.trim();

      if (!message) {
        throw new Error("The coach returned an empty response.");
      }

      historyRef.current = [
        ...historyRef.current,
        { role: "user", text: question },
        { role: "coach", text: message },
      ].slice(-MAX_HISTORY) as CoachConversationMessage[];

      setResponse(message);
      setError(null);

      changeState("SPEAKING");

      let finished = false;

      const finishSpeaking = () => {
        if (finished) return;
        finished = true;

        if (!isCurrent(generation)) return;

        openFollowUpWindow("FOLLOW_UP");
        scheduleRestart();
      };

      Speech.speak(message, {
        language: "en-US",
        rate: 0.95,
        pitch: 1.0,

        onDone: finishSpeaking,
        onStopped: finishSpeaking,

        onError: () => {
          if (isCurrent(generation)) {
            setError("Unable to play the coach response.");
          }

          finishSpeaking();
        },
      });
    } catch (cause) {
      if (!isCurrent(generation)) return;

      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to contact the AI Coach."
      );

      openFollowUpWindow("FOLLOW_UP");
      scheduleRestart();
    }
  }

  useSpeechRecognitionEvent("result", (event) => {
    if (
      !enabledRef.current ||
      !event.isFinal ||
      pendingQuestionRef.current ||
      stateRef.current === "THINKING" ||
      stateRef.current === "SPEAKING"
    ) {
      return;
    }

    const text =
      event.results[0]?.transcript?.trim();

    if (!text) return;

    const wakeMatch = text.match(WAKE_PHRASE);

    const followUpActive =
      (
        stateRef.current === "LISTENING" ||
        stateRef.current === "FOLLOW_UP"
      ) &&
      Date.now() < followUpUntilRef.current;

    // Ignore unrelated speech while waiting
    // for the wake phrase.
    if (!wakeMatch && !followUpActive) {
      return;
    }

    const question = wakeMatch
      ? text
          .slice(
            (wakeMatch.index ?? 0) +
              wakeMatch[0].length
          )
          .replace(/^[\s,.:!?-]+/, "")
          .trim()
      : text;

    // The user only said "Hey Coach".
    if (!question) {
      setTranscript(text);
      openFollowUpWindow("LISTENING");
      return;
    }

    // Allow the user to end the conversation.
    if (
      /^(stop listening|goodbye coach|never mind)[.!]?$/i
        .test(question)
    ) {
      clearFollowUpTimer();
      followUpUntilRef.current = 0;
      historyRef.current = [];
      changeState("STANDBY");
      return;
    }

    setTranscript(question);
    setError(null);

    pendingQuestionRef.current = question;

    clearFollowUpTimer();
    clearRestartTimer();

    changeState("THINKING");

    // Wait for the native "end" event before
    // contacting Gemini and speaking its response.
  });

  useSpeechRecognitionEvent("end", () => {
    if (!enabledRef.current) return;

    const question = pendingQuestionRef.current;

    if (question) {
      pendingQuestionRef.current = null;
      void processQuestion(question);
      return;
    }

    if (
      stateRef.current !== "THINKING" &&
      stateRef.current !== "SPEAKING"
    ) {
      scheduleRestart();
    }
  });

  useSpeechRecognitionEvent("error", (event) => {
    if (!enabledRef.current) return;

    switch (event.error) {
      case "aborted":
        return;

      case "no-speech":
      case "speech-timeout":
        scheduleRestart();
        return;

      case "busy":
        scheduleRestart(1500);
        return;

      case "too-many-requests":
        scheduleRestart(5000);
        return;

      default:
        disable();
        setError(`${event.error}: ${event.message}`);
    }
  });

  useEffect(() => {
    mountedRef.current = true;

    const subscription = AppState.addEventListener(
      "change",
      (nextState) => {
        if (
          nextState === "background" &&
          enabledRef.current
        ) {
          disable();
        }
      }
    );

    return () => {
      mountedRef.current = false;
      subscription.remove();
      disable();
    };
  }, []);

  return {
    enabled,
    enabledRef,
    state,
    transcript,
    response,
    error,
    enable,
    disable,
  };
}
