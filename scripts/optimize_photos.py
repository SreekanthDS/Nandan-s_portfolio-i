import os
from PIL import Image

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PHOTOS_DIR = os.path.join(BASE_DIR, "public", "Photos_web")
OUT_DIR = os.path.join(BASE_DIR, "public", "Photos_thumbs")


def main():
    if not os.path.exists(PHOTOS_DIR):
        print(f"Photos directory {PHOTOS_DIR} does not exist.")
        return

    os.makedirs(OUT_DIR, exist_ok=True)
    valid_exts = {".jpg", ".jpeg", ".png", ".webp"}
    files = sorted(
        f for f in os.listdir(PHOTOS_DIR) if os.path.splitext(f)[1].lower() in valid_exts
    )
    print(f"Found {len(files)} photos to optimize...")

    processed = 0
    for fname in files:
        src_path = os.path.join(PHOTOS_DIR, fname)
        out_name = os.path.splitext(fname)[0] + ".jpg"
        out_path = os.path.join(OUT_DIR, out_name)

        if os.path.exists(out_path):
            processed += 1
            continue

        try:
            with Image.open(src_path) as img:
                img = img.convert("RGB")
                img.thumbnail((800, 800), Image.Resampling.LANCZOS)
                img.save(out_path, "JPEG", quality=85, optimize=True)
                processed += 1
                if processed % 10 == 0 or processed == len(files):
                    print(f"Optimized {processed}/{len(files)}: {out_name}")
        except Exception as e:
            print(f"Error processing {fname}: {e}")

    print("Done optimizing photos!")


if __name__ == "__main__":
    main()
