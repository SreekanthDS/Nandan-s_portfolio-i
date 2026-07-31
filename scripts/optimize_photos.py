import os
from PIL import Image

PHOTOS_DIR = r"d:\luminaview-3d-main\luminaview-3d-main\public\Photos"
THUMBS_DIR = r"d:\luminaview-3d-main\luminaview-3d-main\public\Photos_thumbs"

os.makedirs(THUMBS_DIR, exist_ok=True)

valid_exts = {".jpg", ".jpeg", ".png", ".webp", ".nef"}

files = [f for f in os.listdir(PHOTOS_DIR) if os.path.splitext(f)[1].lower() in valid_exts]
print(f"Found {len(files)} photos to optimize...")

processed = 0
for fname in files:
    src_path = os.path.join(PHOTOS_DIR, fname)
    # Output name as jpg/webp
    out_name = os.path.splitext(fname)[0] + ".jpg"
    out_path = os.path.join(THUMBS_DIR, out_name)

    if os.path.exists(out_path):
        processed += 1
        continue

    try:
        with Image.open(src_path) as img:
            img = img.convert("RGB")
            # Preserve aspect ratio, max width/height 800px
            img.thumbnail((800, 800), Image.Resampling.LANCZOS)
            img.save(out_path, "JPEG", quality=85, optimize=True)
            processed += 1
            if processed % 10 == 0 or processed == len(files):
                print(f"Optimized {processed}/{len(files)}: {out_name}")
    except Exception as e:
        print(f"Error processing {fname}: {e}")

print("Done optimizing photos!")
