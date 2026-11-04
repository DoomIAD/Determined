from threading import RLock
from uuid import uuid4

from analysis.exercises.squat import SquatAnalyzer
from analysis.exercises.pushup import PushupAnalyzer
from analysis.exercises.bicep_curl import BicepCurlAnalyzer


EXERCISES = {
    "squat": SquatAnalyzer,
    "pushup": PushupAnalyzer,
    "bicep_curl": BicepCurlAnalyzer,
}


def create_analyzer(exercise):
    try:
        return EXERCISES[exercise]()
    except KeyError as exc:
        raise ValueError(
            f'Unsupported exercise: {exercise}. '
            f'Supported: {", ".join(EXERCISES)}'
        ) from exc


# Existing video analysis remains unchanged.
def analyze_frames(frames, exercise):
    analyzer = create_analyzer(exercise)

    for frame in frames:
        analyzer.process(frame)

    return analyzer.summary()


class WorkoutSessionManager:
    """
    Maintains one exercise analyzer per active workout session.

    Each session preserves movement state between frame batches.
    """

    def __init__(self):
        self.sessions = {}
        self.lock = RLock()

    def start_session(self, exercise):
        analyzer = create_analyzer(exercise)
        session_id = str(uuid4())

        with self.lock:
            self.sessions[session_id] = {
                "exercise": exercise,
                "analyzer": analyzer,
            }

        return {
            "sessionId": session_id,
            "exercise": exercise,
            "analysis": analyzer.summary(),
        }

    def process_frames(self, session_id, frames):
        with self.lock:
            session = self.sessions.get(session_id)

            if session is None:
                raise KeyError(f"Workout session not found: {session_id}")

            analyzer = session["analyzer"]

            for frame in frames:
                analyzer.process(frame)

            return {
                "sessionId": session_id,
                "exercise": session["exercise"],
                "analysis": analyzer.summary(),
            }

    def get_session(self, session_id):
        with self.lock:
            session = self.sessions.get(session_id)

            if session is None:
                raise KeyError(f"Workout session not found: {session_id}")

            return {
                "sessionId": session_id,
                "exercise": session["exercise"],
                "analysis": session["analyzer"].summary(),
            }

    def end_session(self, session_id):
        with self.lock:
            session = self.sessions.pop(session_id, None)

            if session is None:
                raise KeyError(f"Workout session not found: {session_id}")

            return {
                "sessionId": session_id,
                "exercise": session["exercise"],
                "analysis": session["analyzer"].summary(),
                "completed": True,
            }


# Shared manager for active workout sessions.
workout_sessions = WorkoutSessionManager()