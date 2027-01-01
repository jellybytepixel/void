
import cv2

# Open the default webcam
cap = cv2.VideoCapture(0)

if not cap.isOpened():
    print("Error: Could not access webcam!")
    exit()

print("VOID webcam initialized!")
print("Press Q to close the webcam.")

while True:
    success, frame = cap.read()

    if not success:
        print("Failed to capture frame.")
        break

    # Flip the frame horizontally for mirror view
    frame = cv2.flip(frame, 1)

    # Display webcam feed
    cv2.imshow("VOID - Webcam Test", frame)

    # Exit when Q is pressed
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
