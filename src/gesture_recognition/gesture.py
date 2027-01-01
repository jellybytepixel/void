
import math


def calculate_distance(point1, point2):
    return math.sqrt(
        (point1.x - point2.x) ** 2 +
        (point1.y - point2.y) ** 2
    )


def is_finger_open(hand_landmarks, tip_id, pip_id):
    tip = hand_landmarks.landmark[tip_id]
    pip = hand_landmarks.landmark[pip_id]

    return tip.y < pip.y


def get_finger_states(hand_landmarks):
    return {
        "index": is_finger_open(hand_landmarks, 8, 6),
        "middle": is_finger_open(hand_landmarks, 12, 10),
        "ring": is_finger_open(hand_landmarks, 16, 14),
        "pinky": is_finger_open(hand_landmarks, 20, 18)
    }


def is_open_palm(hand_landmarks):
    fingers = get_finger_states(hand_landmarks)
    return all(fingers.values())


def is_fist(hand_landmarks):
    fingers = get_finger_states(hand_landmarks)
    return not any(fingers.values())


def is_pinch(hand_landmarks):

    thumb_tip = hand_landmarks.landmark[4]
    index_tip = hand_landmarks.landmark[8]

    wrist = hand_landmarks.landmark[0]
    middle_mcp = hand_landmarks.landmark[9]

    # Distance between thumb and index fingertip
    pinch_distance = calculate_distance(thumb_tip, index_tip)

    # Estimate palm size to normalise the pinch distance
    palm_size = calculate_distance(wrist, middle_mcp)

    if palm_size == 0:
        return False

    normalized_distance = pinch_distance / palm_size

    # A smaller ratio means the fingers are close together
    return normalized_distance < 0.40

