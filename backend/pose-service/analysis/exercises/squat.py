from .base import RepetitionAnalyzer


class SquatAnalyzer(RepetitionAnalyzer):
    exercise = "squat"

    # MediaPipe hip-knee-ankle landmarks
    joint_sides = (
        (23, 25, 27),
        (24, 26, 28),
    )

    # Standing position
    extended_angle = 152

    # Squatting position
    flexed_angle = 140

    extended_label = "standing"
    flexed_label = "squatting"