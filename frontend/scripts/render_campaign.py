import math
import subprocess
from pathlib import Path

import cv2

ROOT = Path(__file__).resolve().parents[1]
TOOLS = ROOT / "node_modules" / ".anni-video-tools"
PUBLIC = ROOT / "public"
SIZE = (960, 540)
FPS = 24

shots = [
    (PUBLIC / "anni-shop-campaign.mp4", 0.0, 1.8, 0.5),
    (TOOLS / "anni-india-lane.mp4", 1.0, 3.0, 0.5),
    (PUBLIC / "anni-shop-campaign.mp4", 3.75, 3.2, 0.5),
    (TOOLS / "anni-kids-hoodie.mp4", 0.0, 3.0, 0.38),
    (TOOLS / "anni-girl-reading.mp4", 0.0, 3.0, 0.37),
]


def crop(frame, vertical_focus):
    height, width = frame.shape[:2]
    scale = max(SIZE[0] / width, SIZE[1] / height)
    frame = cv2.resize(frame, (math.ceil(width * scale), math.ceil(height * scale)))
    y = round((frame.shape[0] - SIZE[1]) * vertical_focus)
    x = (frame.shape[1] - SIZE[0]) // 2
    return frame[y:y + SIZE[1], x:x + SIZE[0]].copy()


def encode_scene(source, start, length, vertical_focus, output, poster_path=None):
    capture = cv2.VideoCapture(str(source))
    source_fps = capture.get(cv2.CAP_PROP_FPS)
    if not source_fps:
        capture.release()
        raise RuntimeError(f"Could not read {source}")

    capture.set(cv2.CAP_PROP_POS_FRAMES, round(start * source_fps))
    local_index = -1
    current = None
    try:
        for i in range(round(length * FPS)):
            wanted = math.floor(i * source_fps / FPS + 0.05)
            while local_index < wanted:
                ok, current = capture.read()
                if not ok:
                    raise RuntimeError(f"Short source {source} at frame {wanted}")
                local_index += 1
            frame = crop(current, vertical_focus)
            if poster_path is not None:
                if not cv2.imwrite(str(poster_path), frame):
                    raise OSError(f"Could not write campaign poster: {poster_path}")
                poster_path = None
            output.write(frame.tobytes())
    finally:
        capture.release()


target = PUBLIC / "anni-indian-streetwear-campaign.mp4"
poster = PUBLIC / "anni-indian-streetwear-campaign-poster.jpg"
encoder = TOOLS / "package" / "ffmpeg.exe"
if not encoder.is_file():
    raise FileNotFoundError(f"Local FFmpeg is missing: {encoder}")

with subprocess.Popen(
    [str(encoder), "-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24",
     "-s", "960x540", "-r", str(FPS), "-i", "-", "-an", "-c:v", "libx264", "-threads", "2",
     "-preset", "fast", "-crf", "24", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(target)],
    stdin=subprocess.PIPE,
) as pipe:
    for index, scene in enumerate(shots):
        encode_scene(*scene, pipe.stdin, poster if index == 0 else None)
    pipe.stdin.close()
    if pipe.wait():
        raise RuntimeError("Video encoding failed")
