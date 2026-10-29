import math


def joint_angle(a, b, c):
    """Return the 2D angle (degrees) at b, or None for invalid points."""
    if not all(p is not None for p in (a, b, c)):
        return None
    u = (a['x'] - b['x'], a['y'] - b['y'])
    v = (c['x'] - b['x'], c['y'] - b['y'])
    denominator = math.hypot(*u) * math.hypot(*v)
    if denominator < 1e-9:
        return None
    cosine = max(-1.0, min(1.0, (u[0] * v[0] + u[1] * v[1]) / denominator))
    return math.degrees(math.acos(cosine))


def most_visible_angle(landmarks, sides, min_visibility=0.5):
    """Pick the best-visible complete joint triplet; do not mix left/right joints."""
    by_id = {p['id']: p for p in landmarks}
    candidates = []
    for a_id, b_id, c_id in sides:
        points = [by_id.get(i) for i in (a_id, b_id, c_id)]
        if any(p is None for p in points):
            continue
        visibility = min(p.get('visibility', 0) for p in points)
        if visibility < min_visibility:
            continue
        angle = joint_angle(*points)
        if angle is not None:
            candidates.append((visibility, angle))
    return max(candidates)[1] if candidates else None
