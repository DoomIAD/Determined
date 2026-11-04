from pathlib import Path
from threading import Lock
import os
import tempfile

import cv2
import mediapipe as mp
import numpy as np

from fastapi import FastAPI, File, HTTPException, UploadFile
from mediapipe.tasks import python
from mediapipe.tasks.python import vision

from analysis.engine import analyze_frames, workout_sessions

from pydantic import BaseModel
from typing import Any


# ============================================================
# APPLICATION CONFIGURATION
# ============================================================

app = FastAPI(
    title="FitFitness Live Coach Pose Service",
    description="AI-powered pose detection and exercise analysis",
    version="1.0.0",
)

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "pose_landmarker_lite.task"

SUPPORTED_EXERCISES = {
    "squat",
    "pushup",
    "bicep_curl",
}

SUPPORTED_VIDEO_EXTENSIONS = {
    ".mp4",
    ".mov",
    ".avi",
}


# ============================================================
# INITIALIZE IMAGE POSE DETECTOR
# ============================================================

if not MODEL_PATH.exists():
    raise RuntimeError(
        f"MediaPipe model not found: {MODEL_PATH}"
    )

image_options = vision.PoseLandmarkerOptions(
    base_options=python.BaseOptions(
        model_asset_path=str(MODEL_PATH)
    ),
    running_mode=vision.RunningMode.IMAGE,
    num_poses=1,
)

image_landmarker = (
    vision.PoseLandmarker.create_from_options(
        image_options
    )
)

model_lock = Lock()


# ============================================================
# HELPER FUNCTIONS
# ============================================================

def decode_image(image_bytes: bytes):
    """
    Decode JPEG or PNG image bytes into RGB format.
    """

    image_array = np.frombuffer(
        image_bytes,
        dtype=np.uint8
    )

    image = cv2.imdecode(
        image_array,
        cv2.IMREAD_COLOR
    )

    if image is None:
        raise ValueError("Invalid image data")

    return cv2.cvtColor(
        image,
        cv2.COLOR_BGR2RGB
    )


def serialize_landmarks(pose):
    """
    Convert MediaPipe landmarks into JSON-compatible data.
    """

    return [
        {
            "id": index,
            "x": round(landmark.x, 5),
            "y": round(landmark.y, 5),
            "z": round(landmark.z, 5),
            "visibility": round(
                landmark.visibility or 0,
                5
            ),
        }
        for index, landmark in enumerate(pose)
    ]


def create_video_landmarker():
    """
    Create a MediaPipe detector configured for video.
    """

    options = vision.PoseLandmarkerOptions(
        base_options=python.BaseOptions(
            model_asset_path=str(MODEL_PATH)
        ),
        running_mode=vision.RunningMode.VIDEO,
        num_poses=1,
        min_pose_detection_confidence=0.5,
        min_pose_presence_confidence=0.5,
        min_tracking_confidence=0.5,
    )

    return vision.PoseLandmarker.create_from_options(
        options
    )


# ============================================================
# HEALTH ENDPOINT
# ============================================================

@app.get("/health")
def health():
    return {
        "status": "ok",
        "model": "pose_landmarker_lite",
        "supportedExercises": sorted(
            SUPPORTED_EXERCISES
        ),
    }


# ============================================================
# IMAGE POSE DETECTION
# ============================================================

@app.post("/detect")
async def detect_pose(
    image: UploadFile = File(...)
):
    """
    Detect a person's body landmarks in a JPEG or PNG image.
    """

    if image.content_type not in (
        "image/jpeg",
        "image/png",
    ):
        raise HTTPException(
            status_code=400,
            detail="Only JPEG and PNG images are supported",
        )

    image_bytes = await image.read()

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Empty image",
        )

    try:
        rgb_image = decode_image(
            image_bytes
        )

        mp_image = mp.Image(
            image_format=mp.ImageFormat.SRGB,
            data=rgb_image,
        )

        with model_lock:
            detection = image_landmarker.detect(
                mp_image
            )

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=f"Unable to process image: {error}",
        )

    if not detection.pose_landmarks:
        return {
            "personDetected": False,
            "landmarks": [],
        }

    return {
        "personDetected": True,
        "landmarks": serialize_landmarks(
            detection.pose_landmarks[0]
        ),
    }


# ============================================================
# VIDEO POSE DETECTION + EXERCISE ANALYSIS
# ============================================================

@app.post("/detect-video")
async def detect_video(
    file: UploadFile = File(...),
    exercise: str = "squat",
):
    """
    Analyze an uploaded exercise video.

    Workflow:
    1. Validate the exercise and video.
    2. Save the video temporarily.
    3. Extract frames with OpenCV.
    4. Detect body landmarks with MediaPipe.
    5. Analyze the selected exercise.
    6. Return repetition counts and frame data.
    """

    # --------------------------------------------------------
    # VALIDATE EXERCISE
    # --------------------------------------------------------

    exercise = exercise.strip().lower()

    if exercise not in SUPPORTED_EXERCISES:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Unsupported exercise: {exercise}. "
                f"Supported exercises: "
                f"{', '.join(sorted(SUPPORTED_EXERCISES))}"
            ),
        )

    # --------------------------------------------------------
    # VALIDATE VIDEO
    # --------------------------------------------------------

    extension = Path(
        file.filename or ""
    ).suffix.lower()

    if extension not in SUPPORTED_VIDEO_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=(
                "Unsupported video format. "
                "Use MP4, MOV, or AVI."
            ),
        )

    temp_path = None
    capture = None
    video_landmarker = None

    try:

        # ----------------------------------------------------
        # READ VIDEO
        # ----------------------------------------------------

        video_bytes = await file.read()

        if not video_bytes:
            raise HTTPException(
                status_code=400,
                detail="Uploaded video is empty.",
            )

        # ----------------------------------------------------
        # SAVE TEMPORARY VIDEO
        # ----------------------------------------------------

        with tempfile.NamedTemporaryFile(
            suffix=extension,
            delete=False,
        ) as temp_file:

            temp_file.write(
                video_bytes
            )

            temp_path = temp_file.name

        # ----------------------------------------------------
        # OPEN VIDEO WITH OPENCV
        # ----------------------------------------------------

        capture = cv2.VideoCapture(
            temp_path
        )

        if not capture.isOpened():
            raise HTTPException(
                status_code=400,
                detail="Could not open uploaded video.",
            )

        fps = capture.get(
            cv2.CAP_PROP_FPS
        )

        if fps <= 0:
            fps = 30.0

        total_frames = int(
            capture.get(
                cv2.CAP_PROP_FRAME_COUNT
            )
        )

        duration = (
            total_frames / fps
            if total_frames > 0
            else 0
        )

        # Analyze approximately five frames per second.
        sample_interval = max(
            1,
            round(fps / 5)
        )

        # ----------------------------------------------------
        # INITIALIZE VIDEO MEDIAPIPE MODEL
        # ----------------------------------------------------

        video_landmarker = (
            create_video_landmarker()
        )

        # ----------------------------------------------------
        # PROCESS VIDEO FRAMES
        # ----------------------------------------------------

        frames_analyzed = 0
        frames_with_person = 0
        frame_index = 0

        results = []

        while True:

            success, frame = (
                capture.read()
            )

            if not success:
                break

            if (
                frame_index % sample_interval
                != 0
            ):
                frame_index += 1
                continue

            # Convert OpenCV BGR to RGB.
            rgb_frame = cv2.cvtColor(
                frame,
                cv2.COLOR_BGR2RGB
            )

            mp_image = mp.Image(
                image_format=mp.ImageFormat.SRGB,
                data=rgb_frame,
            )

            # VIDEO mode requires increasing timestamps.
            timestamp_ms = round(
                frame_index * 1000 / fps
            )

            detection = (
                video_landmarker.detect_for_video(
                    mp_image,
                    timestamp_ms
                )
            )

            person_detected = bool(
                detection.pose_landmarks
            )

            landmarks = []

            if person_detected:

                frames_with_person += 1

                landmarks = serialize_landmarks(
                    detection.pose_landmarks[0]
                )

            results.append({
                "timestampSeconds": round(
                    frame_index / fps,
                    2
                ),
                "personDetected": person_detected,
                "landmarkCount": len(
                    landmarks
                ),
                "landmarks": landmarks,
            })

            frames_analyzed += 1
            frame_index += 1

        # ----------------------------------------------------
        # ANALYZE SELECTED EXERCISE
        # ----------------------------------------------------

        exercise_analysis = analyze_frames(
            results,
            exercise
        )

        # ----------------------------------------------------
        # RETURN COMPLETE RESPONSE
        # ----------------------------------------------------

        return {
            "success": True,

            "exercise": exercise,

            "durationSeconds": round(
                duration,
                2
            ),

            "fps": round(
                fps,
                2
            ),

            "totalFrames": total_frames,

            "framesAnalyzed": frames_analyzed,

            "framesWithPerson": frames_with_person,

            "personDetected": (
                frames_with_person > 0
            ),

            "exerciseAnalysis": exercise_analysis,

            "frames": results,
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=(
                f"Video pose detection failed: "
                f"{error}"
            ),
        )

    finally:

        # ----------------------------------------------------
        # RELEASE VIDEO RESOURCES
        # ----------------------------------------------------

        if capture is not None:
            capture.release()

        if video_landmarker is not None:
            video_landmarker.close()

        if (
            temp_path
            and os.path.exists(temp_path)
        ):
            os.remove(
                temp_path
            )



# ============================================================
# PERSISTENT WORKOUT SESSIONS
# ============================================================

class StartWorkoutRequest(BaseModel):
    exercise: str


class WorkoutFramesRequest(BaseModel):
    frames: list[dict[str, Any]]


@app.post("/sessions/start")
def start_workout_session(request: StartWorkoutRequest):
    exercise = request.exercise.strip().lower()

    if exercise not in SUPPORTED_EXERCISES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported exercise: {exercise}",
        )

    return workout_sessions.start_session(exercise)


@app.post("/sessions/{session_id}/frames")
def process_workout_frames(
    session_id: str,
    request: WorkoutFramesRequest,
):
    try:
        return workout_sessions.process_frames(
            session_id,
            request.frames,
        )
    except KeyError:
        raise HTTPException(
            status_code=404,
            detail="Workout session not found",
        )


@app.get("/sessions/{session_id}")
def get_workout_session(session_id: str):
    try:
        return workout_sessions.get_session(session_id)
    except KeyError:
        raise HTTPException(
            status_code=404,
            detail="Workout session not found",
        )


@app.post("/sessions/{session_id}/end")
def end_workout_session(session_id: str):
    try:
        return workout_sessions.end_session(session_id)
    except KeyError:
        raise HTTPException(
            status_code=404,
            detail="Workout session not found",
        )