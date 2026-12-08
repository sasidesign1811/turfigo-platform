"""Screenshot every surface at phone / tablet / desktop / wide sizes and flag sideways overflow.
Needs `vite preview` on :3100. Output: /tmp/shots/<surface>-<screen>-<width>.png"""
import json, base64, time, re, sys, os, datetime
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3100"
OUT = "/tmp/shots"; os.makedirs(OUT, exist_ok=True)
SIZES = [(390, 844), (820, 1180), (1440, 900), (2200, 1100)]
HERE = os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else '/home/claude/turfigo-platform/tests/e2e'

def load(fn):
    """Load a harness file's handler + helpers without running its test body."""
    src = open(os.path.join(HERE, fn)).read().split("def hook")[0]
    ns = {}
    exec(compile(src, fn, "exec"), ns)
    return ns

PLAYER = load("supabase_mock.py")      # turfs + master data
OWNER = load("owner_access.py")        # owner / master sessions
OVERFLOW = """() => { const w=document.documentElement.clientWidth; const bad=[];
 document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();
  if(r.width>0 && r.right>w+1 && getComputedStyle(e).position!=='fixed' && !e.closest('[class*=overflow-x-auto]') && !e.closest('[class*=overflow-auto]') && !e.closest('[role=tablist]')) bad.push(e.tagName+'.'+(e.className||'').toString().slice(0,50));});
 return {sw: document.documentElement.scrollWidth, w, bad: bad.slice(0,3)}; }"""
issues = []
def owner_login(pg, email="ravi@arena.in", pw="a-long-password"):
    pg.goto(BASE + "/"); pg.wait_for_selector("input[type=email]")
    pg.fill("input[type=email]", email); pg.fill("input[type=password]", pw)
    pg.get_by_role("button", name=re.compile("^Sign In")).click(); pg.wait_for_timeout(1500)

def snap(pg, surface, name, w):
    pg.wait_for_timeout(500)
    pg.screenshot(path=f"{OUT}/{surface}-{name}-{w}.png")
    o = pg.evaluate(OVERFLOW)
    if o["sw"] > o["w"] + 1 or o["bad"]: issues.append((surface, name, w, o))

with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h) in SIZES:
        # ── player ──
        ctx = b.new_context(viewport={"width": w, "height": h}, geolocation={"latitude": 13.085, "longitude": 80.21}, permissions=["geolocation"])
        ctx.route(re.compile(r".*supabase\.co.*"), PLAYER["handler"]); pg = ctx.new_page()
        pg.goto(BASE + "/explore"); pg.wait_for_selector("[data-testid^=turf-card-]"); snap(pg, "player", "home", w)
        pg.goto(BASE + "/explore/t/arena-anna-nagar"); pg.wait_for_selector("[data-testid=slot-grid]"); snap(pg, "player", "turf", w)
        pg.goto(BASE + "/explore/bookings"); snap(pg, "player", "bookings", w)
        pg.goto(BASE + "/explore/me"); snap(pg, "player", "profile", w)
        pg.goto(BASE + "/explore/saved"); snap(pg, "player", "saved", w)
        ctx.close()
        # ── master ──
        ctx = b.new_context(viewport={"width": w, "height": h}); ctx.route(re.compile(r".*supabase\.co.*"), PLAYER["handler"]); pg = ctx.new_page()
        pg.goto(BASE + "/master"); pg.fill("#mail", "sasi@sasiux.com"); pg.fill("#pw", "x-long-password"); pg.get_by_role("button", name="Sign in").click()
        pg.get_by_text("Needs your attention").wait_for(timeout=8000); snap(pg, "master", "overview", w)
        nav = pg.get_by_label("Master navigation") if w >= 1024 else pg.get_by_label("Master tabs")
        for n in ["Approvals", "Owners", "Turfs"]:
            nav.get_by_role("button", name=re.compile(f"^{n}")).first.click(); snap(pg, "master", n.lower(), w)
        if w >= 1024:
            for n in ["Finance", "Bookings"]: nav.get_by_role("button", name=re.compile(f"^{n}")).first.click(); snap(pg, "master", n.lower(), w)
        else:
            pg.get_by_role("button", name="More").click(); pg.wait_for_timeout(400); snap(pg, "master", "more-sheet", w)
            pg.get_by_role("button", name=re.compile("^Finance")).last.click(); snap(pg, "master", "finance", w)
            pg.get_by_role("button", name="More").click(); pg.wait_for_timeout(400)
            pg.get_by_role("button", name=re.compile("^Bookings")).last.click(); snap(pg, "master", "bookings", w)
        ctx.close()
        # ── owner ──
        ctx = b.new_context(viewport={"width": w, "height": h}); ctx.route(re.compile(r".*supabase\.co.*"), OWNER["handler"]); pg = ctx.new_page()
        owner_login(pg); snap(pg, "owner", "overview", w)
        for label, key in [("Bookings", "bookings"), ("Customers", "customers"), ("Finance", "finance")]:
            try:
                tgt = pg.get_by_role("button", name=re.compile(f"^{label}")) if w < 1024 else pg.get_by_role("button", name=re.compile({"Bookings":"^Bookings","Customers":"^Customers","Finance":"^Financial"}[label]))
                tgt.first.click(timeout=4000); snap(pg, "owner", key, w)
            except Exception as e: issues.append(("owner", key, w, "nav failed: " + str(e)[:60]))
        if w < 1024:
            try: pg.get_by_role("button", name=re.compile("^Menu")).first.click(timeout=4000); snap(pg, "owner", "menu", w)
            except Exception as e: issues.append(("owner", "menu", w, "nav failed"))
        ctx.close()
    b.close()

print(f"{len(SIZES)*10} screens captured to {OUT}")
for i in issues: print("OVERFLOW", i)
print("issues:", len(issues))
