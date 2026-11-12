from .base import RepetitionAnalyzer


class BicepCurlAnalyzer(RepetitionAnalyzer):
    exercise = 'bicep_curl'
    joint_sides = ((11, 13, 15), (12, 14, 16))  # shoulder-elbow-wrist
    extended_angle = 150
    flexed_angle = 65
    extended_label = 'extended'
    flexed_label = 'curled'
