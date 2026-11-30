"""Floorplan for the Home page: where Quartus placed Interstellar on the MAX 10.

1. Copy Interstellar's app/hardware/fpga (db/, output_files/, rtl/, *.qpf, *.qsf, *.sdc) somewhere temporary.
2. In that copy:  quartus_cdb -t <this repo>/tools/die_placement.tcl   -> placement.tsv (type, location, node name)
3. python tools/export_die.py <copy>/placement.tsv <copy>/output_files/interstellar.fit.rpt   (reads the .fit.summary beside it)
   -> assets/data/interstellar-die.json
"""
import json, re, sys, collections
from pathlib import Path

GROUPS = [  # (key, label, what decides membership: first matching path prefix wins)
    ("tmr", "Triple copies and voter", ["sequencer:u_sequencer|tmr_lanes", "sequencer:u_sequencer|voter"]),
    ("seq", "Sequencer and mission clock", ["sequencer", "trip_clock", "tick_gen", "status_gen", "heartbeat", "reset_sync", "(top)"]),
    ("link", "Serial link and commands", ["frame_rx", "frame_tx", "uart_rx", "uart_tx", "cmd_handler", "link_watchdog"]),
    ("stars", "VGA starfield", ["vga_cockpit:u_vga|vga_stars"]),
    ("vga", "VGA text, gauges and sync", ["vga_cockpit"]),
    ("io", "Switches and 7-segment", ["cockpit_display", "debounce"]),
]

def group(path):
    for i, (_, _, pre) in enumerate(GROUPS):
        for p in pre:
            if p != "(top)" and path.startswith(p): return i
    return 1   # top-level glue logic counts with the sequencer

def main(tsv, rpt):
    tiles = collections.defaultdict(collections.Counter)
    for line in open(tsv, encoding="utf8"):
        t, loc, name = line.rstrip("\n").split("\t")
        m = re.match(r"(LCCOMB|FF)_X(\d+)_Y(\d+)", loc)
        if m: tiles[(int(m[2]), int(m[3]))][group(name)] += 1
    # headline from the fitter summary; each group's share from the placed cells (LUTs and registers)
    summ = Path(rpt).with_suffix(".summary").read_text(encoding="utf8")
    used, total = [int(v.replace(",", "")) for v in re.search(r"Total logic elements : ([\d,]+) / ([\d,]+)", summ).groups()]
    placed = collections.Counter()
    for c in tiles.values(): placed.update(c)
    n = sum(placed.values())
    out = {"w": 79, "h": 55, "device": "10M50DAF484C7G", "total": total, "used": used,
           "groups": [{"k": k, "label": l, "share": round(100 * placed[i] / n, 1)} for i, (k, l, _) in enumerate(GROUPS)],
           "tiles": [[x, y, c.most_common(1)[0][0], sum(c.values())] for (x, y), c in sorted(tiles.items())]}
    Path("assets/data").mkdir(parents=True, exist_ok=True)
    Path("assets/data/interstellar-die.json").write_text(json.dumps(out, separators=(",", ":")), encoding="utf8")
    print(len(out["tiles"]), "tiles;", out["used"], "/", out["total"], [(g["k"], g["share"]) for g in out["groups"]])

if __name__ == "__main__": main(*sys.argv[1:3])
