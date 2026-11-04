class RepetitionAnalyzer:
    exercise = 'unknown'
    # Thresholds are starting heuristics; validate on real recordings.
    extended_angle = 155
    flexed_angle = 100
    joint_sides = ()
    extended_label = 'extended'
    flexed_label = 'flexed'

    def __init__(self):
        self.repetitions = 0
        self.phase = 'unknown'
        self.smoothed_angle = None
        self.timeline = []

    def process(self, frame):
        from analysis.geometry import most_visible_angle
        angle = most_visible_angle(frame.get('landmarks', []), self.joint_sides)
        if angle is not None:
            self.smoothed_angle = angle if self.smoothed_angle is None else (0.4 * angle + 0.6 * self.smoothed_angle)
            if self.phase == 'unknown' and self.smoothed_angle >= self.extended_angle:
                self.phase = self.extended_label
            elif self.phase == self.extended_label and self.smoothed_angle <= self.flexed_angle:
                self.phase = self.flexed_label
            elif self.phase == self.flexed_label and self.smoothed_angle >= self.extended_angle:
                self.repetitions += 1
                self.phase = self.extended_label
        observation = {
            'timestampSeconds': frame.get('timestampSeconds'),
            'jointAngle': round(self.smoothed_angle, 1) if angle is not None else None,
            'phase': self.phase,
            'repetitions': self.repetitions,
            'poseValid': angle is not None,
        }
        self.timeline.append(observation)
        return observation

    def summary(self):
        return {
            'exercise': self.exercise,
            'totalRepetitions': self.repetitions,
            'finalPhase': self.phase,
            'framesAnalyzed': len(self.timeline),
            'framesWithUsableJoints': sum(x['poseValid'] for x in self.timeline),
            'timeline': self.timeline,
        }
