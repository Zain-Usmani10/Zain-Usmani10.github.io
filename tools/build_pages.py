"""Generate the tab pages and the case study pages from index.html (the single source of truth).

Tab pages: index.html with a different <body data-page>, title, description and active tab;
CSS rules keyed on data-page decide which sections show.

Case study pages (work/<slug>.html): the head, nav and footer of index.html around the stories in
tools/cases.py, with a few of index.html's script blocks (top-bar bits, lightbox, reveals) copied in.
Diagrams come from tools/diagrams.json (node tools/export_diagrams.js). Edit index.html or cases.py, then run:

    python tools/build_pages.py
"""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from cases import CASES  # noqa: E402

SRC = (ROOT / "index.html").read_text(encoding="utf-8")

PAGES = {
    "hardware": ("hardware.html", "Hardware | Zain Usmani",
                 "FPGA flight computer with a pixel-exact VGA cockpit, plus RTL and analog projects."),
    "robotics": ("robotics.html", "Robotics and vision | Zain Usmani",
                 "Monocular depth and point clouds, race-car autonomy and drivers, wearable sensing and robot projects."),
    "experience": ("experience.html", "Experience | Zain Usmani",
                   "Zain Usmani: engineering experience at Formula Electric SAE, O-Hive and the Micro-Nano Mechatronics Lab, plus leadership and service."),
    "about": ("about.html", "About | Zain Usmani",
              "Zain Usmani: third-year Electrical and Computer Engineering student, hardware first, then vision and embedded."),
}

for key, (fname, title, desc) in PAGES.items():
    s = SRC.replace('<body data-page="home">', f'<body data-page="{key}">', 1)
    s = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", s, count=1)
    s = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', s, count=1)
    s = s.replace('<a href="index.html" class="act" aria-current="page">Home</a>', '<a href="index.html">Home</a>', 1)
    s = s.replace(f'<a href="{fname}">', f'<a href="{fname}" class="act" aria-current="page">', 1)
    (ROOT / fname).write_text(s, encoding="utf-8")
    print("wrote", fname)


# ---------------------------------------------------------------- case study pages
def between(s, a, b):
    i = s.index(a)
    return s[i:s.index(b, i)]


HEAD = between(SRC, "<!doctype html>", "</head>") if "<!doctype html>" in SRC else between(SRC, "<!DOCTYPE html>", "</head>")
NAV = between(SRC, '<nav class="nav" id="nav">', "</nav>") + "</nav>"
FOOT = between(SRC, "<footer>", "</footer>") + "</footer>"
JS = between(SRC, "<script>\nconst CLOUD=", "</script>")
SCRIPT = "\n".join([
    between(JS, "document.documentElement.classList.add('js');", "/* ---------- point cloud"),
    between(JS, "/* ---------- a stream of bits", "/* ---------- FSAE tabs"),
    between(JS, "/* ---------- lightbox", "/* ---------- skills"),
    between(JS, "/* ---------- reveals, counters", "/* ---------- kerf cut"),
    between(JS, "/* ---------- pinhole cursor", "addEventListener('load'"),
    # the top bar: solid once scrolled, fades back while reading down, returns on any scroll up
    """(function(){const nav=$('#nav');let y0=scrollY,dn=0,up=0;
  const f=()=>{const y=scrollY,d=y-y0;y0=y;nav.classList.toggle('on',y>20);
    if(y<90){dn=up=0;nav.classList.remove('hide')}else if(d>0){dn+=d;up=0;if(dn>24)nav.classList.add('hide')}else if(d<0){up-=d;dn=0;if(up>6)nav.classList.remove('hide')}};
  addEventListener('scroll',f,{passive:true});f()})();""",
])
DIAGRAMS = json.loads((ROOT / "tools" / "diagrams.json").read_text(encoding="utf-8"))
TAB = {"hardware": "hardware.html", "robotics": "robotics.html"}
esc = html.escape


def page(c, nxt):
    title = f"{c['title']} | Case study | Zain Usmani"
    head = HEAD.replace("<head>", '<head>\n<base href="../">', 1)
    head = re.sub(r"<title>.*?</title>", f"<title>{esc(title)}</title>", head, count=1)
    head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(c["deck"])}">', head, count=1)
    if c.get("figs"):
        head = re.sub(r'<meta property="og:image" content="[^"]*">', f'<meta property="og:image" content="assets/img/{c["figs"][0][0]}">', head, count=1)
    nav = NAV.replace(' class="act" aria-current="page"', "", 1)
    if c["group"] in TAB:
        nav = nav.replace(f'<a href="{TAB[c["group"]]}">', f'<a href="{TAB[c["group"]]}" class="act">', 1)

    facts = "".join(f'<div class="cs-row"><dt>{esc(k)}</dt><dd>{esc(v)}</dd></div>' for k, v in c["facts"])
    nums = "".join(f"<div><b>{esc(a)}</b><span>{esc(b)}</span></div>" for a, b in c["nums"])
    if c.get("figs"):
        f0, rest = c["figs"][0], c["figs"][1:]
        media = (f'<figure class="cs-hero rv" data-ph><img src="assets/img/{f0[0]}" alt="{esc(f0[1])}" decoding="async"></figure>')
        gal = ("<div class=\"cs-gal\">" + "".join(
            f'<figure class="rv" data-ph><img src="assets/img/{f}" alt="{esc(a)}" loading="lazy" decoding="async"></figure>' for f, a in rest)
            + "</div>") if rest else ""
    elif c.get("diagram"):
        media = f'<figure class="cs-hero cs-dg rv" aria-hidden="true"><div class="diagram">{DIAGRAMS[c["diagram"]]}</div></figure>'
        gal = ""
    else:
        media, gal = "", ""
    chapters = "".join(
        f'<section class="cs-ch cs-row rv"><div class="cs-n">{i:02d}</div><div><h2>{esc(h)}</h2>{body.strip()}</div></section>'
        for i, (h, body) in enumerate(c["chapters"], 1))
    links = "".join(f'<a class="btn" href="{u}" target="_blank" rel="noopener">{esc(t)} ↗</a>' for t, u in c.get("links", []))
    nx = (f'<a class="cs-next" href="work/{nxt["slug"]}.html"><span class="cs-next-k">Next case study</span>'
          f'<b>{esc(nxt["title"])}</b><span class="cs-next-d">{esc(nxt["deck"])}</span><i aria-hidden="true">→</i></a>')
    body = f"""<body data-page="case">
{nav}
<main class="case" id="top">
 <section class="wrap">
  <a class="cs-back" href="{c['back'][0]}">← {esc(c['back'][1])}</a>
  <header class="cs-head cs-row">
   <div class="tag">Case study</div>
   <div><div class="cs-kick">{esc(c['kicker'])}</div><h1>{esc(c['title'])}</h1><p class="cs-deck">{esc(c['deck'])}</p></div>
  </header>
  <dl class="cs-facts">{facts}</dl>
  <div class="stats cs-nums rv">{nums}</div>
  {media}
  <div class="cs-story">{chapters}</div>
  {gal}
  <div class="cs-end cs-row"><div class="tag">Built with</div><div><p>{esc(c['built'])}</p>{f'<div class="cta">{links}</div>' if links else ''}</div></div>
  {nx}
 </section>
</main>
{FOOT}
<div id="ph" aria-hidden="true"><div class="rt"></div><div class="rd" id="phr"></div></div>
<dialog id="lb"><button aria-label="Close" id="lbx">×</button><img decoding="async" id="lbimg" alt=""><p id="lbcap"></p></dialog>
<script>
{SCRIPT}
</script>
</body>
</html>
"""
    return head + "</head>\n" + body


(ROOT / "work").mkdir(exist_ok=True)
for i, c in enumerate(CASES):
    out = page(c, CASES[(i + 1) % len(CASES)])
    (ROOT / "work" / f"{c['slug']}.html").write_text(out, encoding="utf-8")
    print("wrote", f"work/{c['slug']}.html")
