"""Render the actual Rive scene into a review GIF and acceptance stills.

This generates capture commands only. RML artwork and animation remain edited
directly in byte.rml, controller.rml, and preview.rml.
"""
from pathlib import Path
import json
import os
import shutil
import subprocess
from PIL import Image, ImageDraw, ImageFont, ImageChops

project = Path(__file__).resolve().parents[1]
repo = project.parents[2]
workspace = repo.parent
rive = shutil.which("rive") or str(workspace / ".build/rive-tools/rive.exe")
out = repo / "output/rive-byte-prototype"
frames_dir = out / "frames"
frames_dir.mkdir(parents=True, exist_ok=True)

def rel(path):
    return path.relative_to(repo).as_posix()

commands = []
frames = []
index = 0
cases = [
    ("Idle", "Waiting for the next instruction", 24, []),
    ("Walk", "isMoving = true", 24, ["data isMoving=true"]),
    ("Collect", "collect fires while the feet keep moving", 12, ["data collect=true"]),
    ("Bump", "isMoving = false, then bump", 16, ["data isMoving=false", "data bump=true"]),
    ("Cheer", "The game reports a win", 24, ["data cheer=true"]),
]
for label, detail, count, setup in cases:
    commands.extend(setup)
    for step in range(count):
        path = frames_dir / f"frame-{index:03}.png"
        commands.extend(["advance 3", f"screenshot {rel(path)}"])
        frames.append((path, label, detail))
        index += 1

# Reset during a reaction; check that the normal face and hand position recover.
commands += ["data cheer=true", "advance 8", "data isMoving=false", "data reset=true", "advance 1",
             f"screenshot {rel(out / 'reset.png')}",
             "data reducedMotion=true", "advance 3",
             f"screenshot {rel(out / 'reduced-a.png')}", "advance 120",
             f"screenshot {rel(out / 'reduced-b.png')}",
             "data cheer=true", "data collect=true", "advance 30",
             f"screenshot {rel(out / 'reduced-triggers.png')}",
             "data reducedMotion=false", "advance 10", "data isMoving=true", "advance 10",
             f"screenshot {rel(out / 'walk-resumed.png')}",
             f"data-dump {rel(out / 'controller.json')}", "quit"]
capture_file = out / "captures.commands"
capture_file.write_text("\n".join(commands) + "\n", encoding="utf-8")
result = subprocess.run([rive, str(project), f"--commands={capture_file}",
                         "--artboard=MotionPreview", "--fit=contain"], cwd=repo,
                        capture_output=True, text=True, encoding="utf-8")
(out / "capture.log").write_text(result.stdout + result.stderr, encoding="utf-8")
if result.returncode or "err " in result.stdout:
    raise RuntimeError(result.stdout + result.stderr)

font_path = repo / "public/fonts/Nunito-SemiBold.ttf"
font = ImageFont.truetype(str(font_path), 22)
small = ImageFont.truetype(str(font_path), 15)
review_frames = []
for path, label, detail in frames:
    im = Image.open(path).convert("RGB")
    card = Image.new("RGB", (480, 560), "#eeebf8")
    card.paste(im, (0, 0))
    draw = ImageDraw.Draw(card)
    draw.text((24, 480), label, font=font, fill="#241259")
    draw.text((24, 516), detail, font=small, fill="#5136ab")
    review_frames.append(card)
review_frames[0].save(out / "byte-motion-preview.gif", save_all=True,
                      append_images=review_frames[1:], duration=50, loop=0,
                      optimize=False, disposal=2)

def identical(a, b):
    return ImageChops.difference(Image.open(a).convert("RGB"),
                                 Image.open(b).convert("RGB")).getbbox() is None

checks = {
    "capture_count": len(frames),
    "reduced_motion_stays_static": identical(out / "reduced-a.png", out / "reduced-b.png"),
    "reduced_motion_ignores_spatial_triggers": identical(out / "reduced-a.png", out / "reduced-triggers.png"),
    "idle_has_motion": not identical(frames[0][0], frames[15][0]),
    "walk_has_motion": not identical(frames[26][0], frames[32][0]),
    "movement_resumes_after_reduced_motion": not identical(out / "reduced-a.png", out / "walk-resumed.png"),
}
(out / "checks.json").write_text(json.dumps(checks, indent=2) + "\n", encoding="utf-8")
print(json.dumps(checks))
assert all(value for key, value in checks.items() if isinstance(value, bool))
print(out / "byte-motion-preview.gif")
