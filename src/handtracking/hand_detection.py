
import cv2
import mediapipe as mp

from src.gesture_recognition.gesture import (
    is_open_palm,
    is_fist,
    is_pinch
)


mp_hands = mp.solutions.hands
mp_draw = mp.solutions.drawing_utils

hands = mp_hands.Hands(
    max_num_hands=2,
    min_detection_confidence=0.7,
    min_tracking_confidence=0.7
)

cap = cv2.VideoCapture(0)

if not cap.isOpened():
    print("Error: Could not access webcam!")
    exit()

print("VOID Gesture Recognition Running!")
print("Press Q to exit.")


while True:

    success, frame = cap.read()

    if not success:
        break

    frame = cv2.flip(frame, 1)

    rgb_frame = cv2.cvtColor(
        frame,
        cv2.COLOR_BGR2RGB
    )

    results = hands.process(rgb_frame)

    message = "NO HAND DETECTED"
    color = (0, 0, 255)

    if results.multi_hand_landmarks:

        for hand_landmarks in results.multi_hand_landmarks:

            mp_draw.draw_landmarks(
                frame,
                hand_landmarks,
                mp_hands.HAND_CONNECTIONS
            )

            # Check fist first to avoid confusing it with pinch
            if is_fist(hand_landmarks):

                message = "FIST DETECTED"
                color = (255, 0, 0)

            elif is_open_palm(hand_landmarks):

                message = "OPEN PALM DETECTED"
                color = (0, 255, 0)

            elif is_pinch(hand_landmarks):

                message = "PINCH DETECTED"
                color = (255, 255, 0)

            else:

                message = "HAND DETECTED"
                color = (255, 255, 255)

    cv2.putText(
        frame,
        message,
        (40, 80),
        cv2.FONT_HERSHEY_SIMPLEX,
        1,
        color,
        2
    )

    cv2.imshow("VOID - Gesture Recognition", frame)

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break


cap.release()
hands.close()
cv2.destroyAllWindows()




