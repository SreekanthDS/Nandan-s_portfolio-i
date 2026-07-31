import os
import cv2
from PIL import Image

def main():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    video_dir = os.path.join(base_dir, "public", "Vertical_Cuts")
    output_dir = os.path.join(base_dir, "public", "Vertical_Cuts_thumbs")

    os.makedirs(output_dir, exist_ok=True)

    if not os.path.exists(video_dir):
        print(f"Video directory {video_dir} does not exist.")
        return

    files = [f for f in os.listdir(video_dir) if f.lower().endswith(('.mp4', '.mov', '.webm', '.m4v'))]
    print(f"Found {len(files)} videos in {video_dir}")

    for file in files:
        video_path = os.path.join(video_dir, file)
        stem = os.path.splitext(file)[0]
        out_path = os.path.join(output_dir, f"{stem}.jpg")

        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            print(f"Failed to open video: {file}")
            continue

        fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
        frame_target = int(fps * 1.0) # frame at 1 second

        cap.set(cv2.CAP_PROP_POS_FRAMES, frame_target)
        ret, frame = cap.read()

        if not ret:
            # fallback to frame 0
            cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
            ret, frame = cap.read()

        cap.release()

        if ret and frame is not None:
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            img = Image.fromarray(rgb_frame)
            img.save(out_path, "JPEG", quality=85)
            print(f"[OK] Saved thumbnail: {stem}.jpg")
        else:
            print(f"[FAIL] Could not read frames from {file}")

if __name__ == "__main__":
    main()
