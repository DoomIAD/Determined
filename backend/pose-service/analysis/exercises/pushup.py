from .base import RepetitionAnalyzer


class PushupAnalyzer(RepetitionAnalyzer):
    exercise = 'pushup'
    joint_sides = ((11, 13, 15), (12, 14, 16))  # shoulder-elbow-wrist
    extended_angle = 155
    flexed_angle = 100
    extended_label = 'up'
    flexed_label = 'down'
