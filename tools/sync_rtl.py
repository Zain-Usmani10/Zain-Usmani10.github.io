"""Copy the cockpit RTL from the Interstellar repo into assets/rtl/ for the pixel inspector.

The inspector in assets/js/interstellar-demo.js shows these files line by line and links each
line to GitHub at RTL_SHA. After re-running this, update RTL_SHA there to the printed commit.

    python tools/sync_rtl.py [path/to/Interstellar]
"""
import shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPO = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "Interstellar"
RTL = REPO / "app" / "hardware" / "fpga" / "rtl"
OUT = ROOT / "assets" / "rtl"
OUT.mkdir(parents=True, exist_ok=True)
for f in ("vga_cockpit.v", "vga_stars.v", "vga_text.v", "vga_font.v"):
    shutil.copyfile(RTL / f, OUT / f)
    print("copied", f)
sha = subprocess.run(["git", "-C", str(REPO), "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
print("source commit", sha)
