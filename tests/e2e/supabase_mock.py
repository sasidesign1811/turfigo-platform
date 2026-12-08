import json, base64, time, datetime, re, sys
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3100"
results, errors, calls = [], [], []
def check(name, cond, extra=""):
    results.append((name, bool(cond))); print(("PASS " if cond else "FAIL ") + name + (f"  [{extra}]" if extra and not cond else ""))

def b64(o): return base64.urlsafe_b64encode(json.dumps(o).encode()).rstrip(b"=").decode()
def jwt(sub, kind): return f"{b64({'alg':'HS256','typ':'JWT'})}.{b64({'sub':sub,'role':'authenticated','exp':int(time.time())+86400,'app_metadata':{'kind':kind}})}.sig"
def session(sub, kind, email):
    return {"access_token": jwt(sub, kind), "token_type": "bearer", "expires_in": 86400, "expires_at": int(time.time())+86400, "refresh_token": "r-"+sub,
            "user": {"id": sub, "aud": "authenticated", "role": "authenticated", "email": email, "app_metadata": {"kind": kind}, "user_metadata": {}, "created_at": "2026-01-01T00:00:00Z"}}

today = datetime.date.today(); tom = (today + datetime.timedelta(days=1)).isoformat()
def court(i, tid, name, sport): return {"id": f"c{tid}{i}", "turf_id": tid, "name": name, "sport": sport, "type": "5s", "capacity": 10, "price_off_peak": 800, "price_peak": 1300, "active": True}
def turf(tid, slug, name, status, lat, lng, loc=None):
    return {"id": tid, "owner_id": None, "business_id": None, "location_id": loc, "slug": slug, "name": name, "owner_name": "Owner", "owner_phone": "+91 98400 11111", "owner_email": "o@x.com",
            "city": "Chennai", "area": "Anna Nagar", "address": "Anna Nagar, Chennai", "lat": lat, "lng": lng, "sports": ["Football"], "amenities": ["Floodlights"], "open_hour": 6, "close_hour": 23,
            "advance_per_slot": 200, "cover_theme": "emerald", "rating": 4.5, "reviews": 10, "plan": "pro", "commission_rate": 6, "status": status, "status_reason": None, "kyc_verified": True, "featured": False,
            "submitted_at": "2026-11-01T00:00:00Z", "decided_at": None, "decided_by": None, "courts": [court(1, tid, "Court A", "Football"), court(2, tid, "Court B", "Football")]}
TURFS = [turf("t1", "arena-anna-nagar", "Arena Anna Nagar", "approved", 13.0868, 80.2012), turf("t2", "kickoff-velachery", "Kickoff Velachery", "approved", 12.979, 80.22),
         turf("t3", "perungudi-pitch", "Perungudi Pitch", "pending", 12.96, 80.24)]
PLANS = [{"key": "free", "name": "Starter", "monthly_price": 0, "commission_rate": 12}, {"key": "pro", "name": "Pro", "monthly_price": 1999, "commission_rate": 6}, {"key": "enterprise", "name": "Enterprise", "monthly_price": 4999, "commission_rate": 3}]
STAFF = {"user_id": "m1", "name": "Sasi", "email": "sasi@sasiux.com", "role": "owner", "active": True, "last_login_at": None, "created_at": "2026-12-01T00:00:00Z"}
state = {"turfs": TURFS, "taken": [{"turf_id": "t1", "court_name": "Court A", "date": tom, "hour": 19}, {"turf_id": "t1", "court_name": "Court B", "date": tom, "hour": 19}], "bookings": [], "kind": None}

def fulfil(route, status, body, headers=None):
    h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "content-type": "application/json"}
    if headers: h.update(headers)
    route.fulfill(status=status, headers=h, body=json.dumps(body))

def handler(route):
    req = route.request; url = req.url; m = req.method
    if m == "OPTIONS": return fulfil(route, 204, "")
    path = url.split("supabase.co", 1)[1]
    body = None
    try: body = json.loads(req.post_data) if req.post_data else None
    except Exception: pass
    calls.append((m, path.split("?")[0], body))
    if path.startswith("/rest/v1/plans"): return fulfil(route, 200, PLANS)
    if path.startswith("/rest/v1/turfs"):
        if m == "PATCH": 
            for t in state["turfs"]:
                if t["id"] in path: t.update(body)
            return fulfil(route, 204, "")
        rows = state["turfs"] if state["kind"] == "master" else [t for t in state["turfs"] if t["status"] == "approved"]
        return fulfil(route, 200, rows)
    if path.startswith("/rest/v1/rpc/taken_range"): return fulfil(route, 200, state["taken"])
    if path.startswith("/rest/v1/rpc/create_booking"):
        if any(k["turf_id"] == body["p_turf"] and k["court_name"] == body["p_court"] and k["date"] == body["p_date"] and k["hour"] in body["p_hours"] for k in state["taken"]):
            return fulfil(route, 400, {"message": "One of the slots was just taken. Please pick another."})
        amt = sum(1300 if 17 <= h <= 21 else 800 for h in body["p_hours"])
        row = {"id": "b-new", "code": "TF-ABC123", "turf_id": body["p_turf"], "court_id": "c", "court_name": body["p_court"], "sport": "Football", "customer_id": "p1", "customer_name": body["p_name"], "customer_phone": "+91 9840012345",
               "date": body["p_date"], "hours": body["p_hours"], "amount": amt, "online_paid": min(amt, 200*len(body["p_hours"])), "pay_at_venue": amt - min(amt, 200*len(body["p_hours"])), "commission": 50, "status": "confirmed", "source": "customer_app",
               "payment_ref": None, "refund_amount": None, "cancelled_at": None, "owner_booking_id": None, "created_at": "2026-12-07T00:00:00Z"}
        state["bookings"].append(row)
        for h in body["p_hours"]: state["taken"].append({"turf_id": body["p_turf"], "court_name": body["p_court"], "date": body["p_date"], "hour": h})
        return fulfil(route, 200, row)
    if path.startswith("/rest/v1/rpc/create_link_booking"):
        if state["kind"] != "player": return fulfil(route, 400, {"message": "Verify your phone number to book"})
        row = {"id": "b-link", "code": "TF-LNK001", "turf_id": body["p_turf"], "court_id": "c", "court_name": body["p_court"], "sport": "Football", "customer_id": "p1", "customer_name": body["p_name"], "customer_phone": "+91 9840012345",
               "date": body["p_date"], "hours": body["p_hours"], "amount": 800, "online_paid": 200, "pay_at_venue": 600, "commission": 0, "status": "confirmed", "source": "public_link",
               "payment_ref": None, "refund_amount": None, "cancelled_at": None, "owner_booking_id": None, "created_at": "2026-12-08T00:00:00Z"}
        state["bookings"].append(row); return fulfil(route, 200, row)
    if path.startswith("/rest/v1/rpc/submit_turf"): return fulfil(route, 200, {"id": body["p"]["id"], "slug": body["p"]["slug"]})
    if path.startswith("/rest/v1/rpc/turf_status_by_phone"): return fulfil(route, 200, [{"name": "Perungudi Pitch", "status": "pending", "status_reason": None, "submitted_at": "2026-11-01T00:00:00Z"}])
    if path.startswith("/rest/v1/rpc/"): return fulfil(route, 204, "")
    if path.startswith("/rest/v1/platform_bookings"): return fulfil(route, 200, state["bookings"])
    if path.startswith("/rest/v1/customer_profiles"): return fulfil(route, 200, [{"user_id": "p1", "phone": "+91 9840012345", "name": "Test Player", "created_at": "2026-12-07T00:00:00Z"}])
    if path.startswith("/rest/v1/master_users"): return fulfil(route, 200, [STAFF] if state["kind"] == "master" else [])
    if path.startswith("/rest/v1/activity_log"):
        return fulfil(route, 201 if m == "POST" else 200, [] if m != "POST" else "")
    if path.startswith("/rest/v1/"): return fulfil(route, 200, [])
    if path.startswith("/functions/v1/player-login"):
        state["kind"] = "player"; s = session("p1", "player", "p@players.turfigo.app")
        return fulfil(route, 200, {"access_token": s["access_token"], "refresh_token": s["refresh_token"], "phone": "+91 9840012345"})
    if path.startswith("/auth/v1/token"):
        if body and body.get("password") == "wrong": return fulfil(route, 400, {"error": "invalid_grant", "error_description": "Invalid login credentials"})
        state["kind"] = "master"; return fulfil(route, 200, session("m1", "master", "sasi@sasiux.com"))
    if path.startswith("/auth/v1/user"): return fulfil(route, 200, session("m1", state["kind"] or "master", "sasi@sasiux.com")["user"])
    if path.startswith("/auth/v1/logout"): return fulfil(route, 204, "")
    return fulfil(route, 200, {})

def hook(page, label):
    page.on("pageerror", lambda e: errors.append(f"{label}: {e}"))
    page.on("console", lambda m: errors.append(f"{label}: {m.text}") if m.type == "error" and not any(x in m.text for x in ("favicon", "Failed to load resource", "WebSocket", "websocket", "fonts.g")) else None)

with sync_playwright() as p:
    b = p.chromium.launch()
    # ───── customer ─────
    ctx = b.new_context(viewport={"width": 390, "height": 844}, geolocation={"latitude": 13.0850, "longitude": 80.2101}, permissions=["geolocation"])
    ctx.route(re.compile(r".*supabase\.co.*"), handler)
    page = ctx.new_page(); hook(page, "player")
    page.goto(f"{BASE}/explore"); page.wait_for_selector("[data-testid^=turf-card-]")
    check("player: only approved turfs listed from the database", page.locator("[data-testid^=turf-card-]").count() == 2)
    check("player: no sideways scroll", not page.evaluate("document.documentElement.scrollWidth>innerWidth"))
    page.goto(f"{BASE}/explore/t/arena-anna-nagar?date={tom}&hour=19"); page.wait_for_selector("[data-testid=slot-grid]")
    taken = page.locator("[data-hour='19']").first
    check("player: slot taken in the database shows as unavailable", taken.get_attribute("data-state") not in ("open", "selected"), taken.get_attribute("data-state"))
    page.goto(f"{BASE}/explore/t/arena-anna-nagar?date={tom}&hour=20"); page.wait_for_selector("[data-testid=slot-grid]")
    page.locator("[data-hour='20'][data-state=selected]").first.wait_for()
    page.get_by_test_id("continue").click()
    page.fill("#c-name", "Test Player"); page.fill("#c-phone", "9840012345"); page.get_by_role("button", name="Send OTP").click()
    page.fill("#c-otp", "123456"); page.get_by_role("button", name="Verify & continue").click()
    page.get_by_test_id("pay").wait_for(); page.get_by_test_id("pay").click(); page.get_by_test_id("ticket").wait_for(timeout=8000)
    check("player: login via server function + booking returns ticket", page.get_by_test_id("booking-code").inner_text().startswith("TF-"))
    rpc = [c for c in calls if c[1].endswith("rpc/create_booking")]
    check("player: create_booking called with turf id, court, date and hour array", rpc and rpc[0][2]["p_court"] and rpc[0][2]["p_hours"] == [20] and rpc[0][2]["p_pay"] in ("advance", "full"), rpc)
    page.goto(f"{BASE}/explore/bookings"); page.wait_for_timeout(800)
    check("player: bookings tab shows the booking", "TF-ABC123" in page.locator("body").inner_text())
    # public partner form is gone: /partner falls back to the player home
    page.goto(f"{BASE}/partner"); page.wait_for_timeout(700)
    check("partner: public turf-submission page no longer exists", page.get_by_test_id("partner-submit").count() == 0)

    # ───── master ─────
    mctx = b.new_context(viewport={"width": 1366, "height": 800}); mctx.route(re.compile(r".*supabase\.co.*"), handler)
    mp = mctx.new_page(); hook(mp, "master"); state["kind"] = None
    mp.goto(f"{BASE}/master"); mp.wait_for_selector("#mail")
    mp.fill("#mail", "sasi@sasiux.com"); mp.fill("#pw", "wrong"); mp.get_by_role("button", name="Sign in").click()
    mp.get_by_role("alert").wait_for(); check("master: wrong password rejected", True)
    mp.fill("#pw", "anything-right"); mp.get_by_role("button", name="Sign in").click()
    mp.get_by_text("Needs your attention").wait_for(timeout=8000)
    check("master: signs in through Supabase Auth and loads the overview", mp.get_by_text("Turfs onboarded").is_visible())
    check("master: demo credentials no longer shown on the login or app", "Master@2025" not in mp.locator("body").inner_text())
    mp.get_by_label("Master navigation").get_by_text("Turfs").click(); mp.wait_for_timeout(500)
    check("master: pending turf is listed", mp.get_by_text("Perungudi Pitch").first.is_visible())
    mp.get_by_text("Perungudi Pitch").first.click(); mp.wait_for_timeout(400)
    mp.get_by_role("button", name=re.compile("Approve")).first.click(); mp.wait_for_timeout(300)
    if mp.get_by_role("button", name=re.compile("^(Approve|Confirm)")).count() > 1: mp.get_by_role("button", name=re.compile("^(Approve|Confirm)")).last.click()
    mp.wait_for_timeout(1200)
    patch = [c for c in calls if c[0] == "PATCH" and "turfs" in c[1]]
    check("master: approve is written to the turfs table with status approved", patch and patch[-1][2].get("status") == "approved", patch[-1:] )
    audit = [c for c in calls if c[0] == "POST" and c[1].endswith("activity_log")]
    check("master: approval recorded in the audit log", len(audit) >= 1)
    mp.reload(); mp.get_by_text("Needs your attention").wait_for(timeout=8000)
    check("master: session survives reload", True)
    # ───── public booking link (owner origin) ─────
    state["bookings"] = []; state["kind"] = None
    state["turfs"] = state["turfs"] + [dict(turf("t4", "turfigo-ecr", "Turfigo ECR", "approved", 12.9, 80.25, loc="loc-2"))]
    lctx = b.new_context(viewport={"width": 390, "height": 844}); lctx.route(re.compile(r".*supabase\.co.*"), handler)
    lp = lctx.new_page(); hook(lp, "link")
    lp.goto(f"{BASE}/book/turfigo-ecr"); lp.wait_for_timeout(1500)
    check("link: /book/<slug> opens that venue (not always the first)", "Turfigo ECR" in lp.locator("body").inner_text())
    lp.locator("button:not([disabled])").filter(has_text=re.compile(r"^\s*\d{1,2}(:00)?\s*(AM|PM)", re.I)).first.click()
    lp.get_by_role("button", name=re.compile("Proceed to Book")).click()
    lp.get_by_label("OTP").wait_for()
    lp.get_by_placeholder("e.g. Karthik Narayanan").first.fill("Link Player")
    lp.get_by_placeholder("98402 11223").first.fill("9840012345")
    lp.get_by_label("OTP").fill("123456")
    lp.get_by_role("button", name=re.compile("Confirm Booking")).click()
    lp.get_by_text("TF-LNK001").first.wait_for(timeout=8000)
    check("link: booking confirmed with the server's code", True)
    lb = [c for c in calls if c[1].endswith("rpc/create_link_booking")]
    check("link: saved through create_link_booking with turf, court, date, hours", lb and lb[0][2]["p_turf"] == "t4" and lb[0][2]["p_hours"] and lb[0][2]["p_pay"] in ("advance", "full"), lb)
    check("link: phone verified through player-login first", any(c[1].endswith("functions/v1/player-login") for c in calls))
    check("link: booking is on the server with source public_link and 0 commission", state["bookings"] and state["bookings"][0]["source"] == "public_link" and state["bookings"][0]["commission"] == 0)
    b.close()

print("\nconsole/page errors:", [e for e in errors][:8])
fails = [n for n, ok in results if not ok]
print(f"\n{len(results) - len(fails)}/{len(results)} passed"); sys.exit(1 if fails else 0)
