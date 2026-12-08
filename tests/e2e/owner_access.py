"""Owner invite + approval flow, against a simulated Supabase (no real data touched). Needs `vite preview` on :3100."""
import json, base64, time, re, sys
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3100"
results, errors, calls = [], [], []
def check(name, cond, extra=""):
    results.append((name, bool(cond))); print(("PASS " if cond else "FAIL ") + name + (f"  [{extra}]" if extra and not cond else ""))

def b64(o): return base64.urlsafe_b64encode(json.dumps(o).encode()).rstrip(b"=").decode()
def jwt(sub, kind): return f"{b64({'alg':'HS256','typ':'JWT'})}.{b64({'sub':sub,'role':'authenticated','exp':int(time.time())+86400,'app_metadata':{'kind':kind}})}.sig"
def session(sub, kind, email):
    return {"access_token": jwt(sub, kind), "token_type": "bearer", "expires_in": 86400, "expires_at": int(time.time())+86400, "refresh_token": "r-"+sub,
            "user": {"id": sub, "aud": "authenticated", "role": "authenticated", "email": email, "app_metadata": {"kind": kind}, "user_metadata": {}, "created_at": "2026-12-01T00:00:00Z"}}

GOOD = "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6a7b8c9d0"
STAFF = {"user_id": "m1", "name": "Sasi", "email": "sasi@sasiux.com", "role": "owner", "active": True, "last_login_at": None, "created_at": "2026-12-01T00:00:00Z"}
def owner_row(status, reason=None, uid="o1", email="ravi@arena.in", name="Ravi K", biz="Arena Velachery"):
    return {"user_id": uid, "invite_id": "i1", "name": name, "phone": "9840011111", "email": email, "business_name": biz, "city": "Chennai", "notes": "2 turfs",
            "status": status, "status_reason": reason, "created_at": "2026-12-08T05:00:00Z", "decided_at": None, "decided_by": None}
state = {"owner_status": "approved", "owner_reason": None, "apps": [owner_row("pending", uid="o9", email="new@owner.in", name="Meena S", biz="Kick Off Arena")], "invites": []}

def fulfil(route, status, body, headers=None):
    h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "content-type": "application/json"}
    if headers: h.update(headers)
    route.fulfill(status=status, headers=h, body=json.dumps(body))

def handler(route):
    req = route.request; url = req.url; m = req.method
    if m == "OPTIONS": return fulfil(route, 204, "")
    path = url.split("supabase.co", 1)[1]
    try: body = json.loads(req.post_data) if req.post_data else None
    except Exception: body = None
    calls.append((m, path.split("?")[0], body))
    single = "vnd.pgrst.object" in (req.headers.get("accept") or "")
    try:
        tok = (req.headers.get("authorization") or "").split(" ")[-1].split(".")[1]
        kind = json.loads(base64.urlsafe_b64decode(tok + "=" * (-len(tok) % 4)))["app_metadata"]["kind"]
    except Exception: kind = None
    if path.startswith("/functions/v1/owner-signup"):
        if body["code"] != GOOD: return fulfil(route, 404, {"error": "This invite link is invalid or has expired. Ask Turfigo for a new one."})
        if body["action"] == "signup" and body.get("email") == "taken@x.in": return fulfil(route, 409, {"error": "That email is already registered. Sign in instead."})
        return fulfil(route, 200, {"ok": True})
    if path.startswith("/auth/v1/token"):
        email = (body or {}).get("email", ""); pw = (body or {}).get("password", "")
        if pw == "wrong" or email == "admin@gmail.com": return fulfil(route, 400, {"error": "invalid_grant", "error_description": "Invalid login credentials"})
        if email == "sasi@sasiux.com": return fulfil(route, 200, session("m1", "master", email))
        return fulfil(route, 200, session("o1", "owner", email))
    if path.startswith("/auth/v1/user"): return fulfil(route, 200, session("o1", "owner", "ravi@arena.in")["user"])
    if path.startswith("/auth/v1/logout"): return fulfil(route, 204, "")
    if path.startswith("/rest/v1/owner_profiles"):
        if "user_id=eq." in path:
            return fulfil(route, 200, [owner_row(state["owner_status"], state["owner_reason"])])
        return fulfil(route, 200, state["apps"])
    if path.startswith("/rest/v1/owner_invites"): return fulfil(route, 200, state["invites"])
    if path.startswith("/rest/v1/rpc/create_owner_invite"):
        state["invites"].insert(0, {"id": "i2", "label": body["p_label"], "max_uses": body["p_max_uses"], "uses": 0, "expires_at": None, "revoked": False, "created_by": "Sasi", "created_at": "2026-12-08T06:00:00Z"})
        return fulfil(route, 200, GOOD)
    if path.startswith("/rest/v1/rpc/decide_owner"):
        for a in state["apps"]:
            if a["user_id"] == body["p_user"]: a["status"] = body["p_status"]; a["status_reason"] = body.get("p_reason")
        return fulfil(route, 204, "")
    if path.startswith("/rest/v1/master_users"):
        if kind != "master": return fulfil(route, 200, [])
        return fulfil(route, 200, [STAFF])
    if path.startswith("/rest/v1/plans"): return fulfil(route, 200, [])
    if path.startswith("/rest/v1/rpc/taken_range"): return fulfil(route, 200, [])
    if path.startswith("/rest/v1/rpc/"): return fulfil(route, 204, "")
    if path.startswith("/rest/v1/"): return fulfil(route, 200, [])
    return fulfil(route, 200, {})

def hook(page, label):
    page.on("pageerror", lambda e: errors.append(f"{label}: {e}"))
    page.on("console", lambda m: errors.append(f"{label}: {m.text}") if m.type == "error" and not any(x in m.text for x in ("favicon", "Failed to load resource", "WebSocket", "websocket", "fonts.g", "406")) else None)

def login(pg, email="ravi@arena.in", pw="a-long-password"):
    pg.goto(BASE + "/"); pg.wait_for_selector("input[type=email]")
    pg.fill("input[type=email]", email); pg.fill("input[type=password]", pw)
    pg.get_by_role("button", name=re.compile("^Sign In")).click(); pg.wait_for_timeout(1200)

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1100, "height": 900}); ctx.route(re.compile(r".*supabase\.co.*"), handler)
    pg = ctx.new_page(); hook(pg, "owner")

    # ── invite link ──
    pg.goto(BASE + "/join/" + "0" * 40); pg.get_by_test_id("join-invalid").wait_for()
    check("join: a bad or used link is refused", "invalid or has expired" in pg.get_by_test_id("join-invalid").inner_text())
    pg.goto(BASE + "/join/" + GOOD); pg.wait_for_selector("#j-name")
    check("join: valid link shows the application form", pg.locator("#j-email").is_visible())
    pg.fill("#j-name", "Taken Person"); pg.fill("#j-biz", "Dup Turf"); pg.fill("#j-phone", "98400 22222"); pg.fill("#j-email", "taken@x.in"); pg.fill("#j-pw", "a-long-password")
    pg.get_by_role("button", name="Submit application").click(); pg.get_by_test_id("join-error").wait_for()
    check("join: already-registered email shows a clear error", "already registered" in pg.get_by_test_id("join-error").inner_text())
    pg.fill("#j-email", "ravi@arena.in"); pg.fill("#j-pw", "short")
    pg.get_by_role("button", name="Submit application").click(); pg.wait_for_timeout(300)
    check("join: short password blocked before sending", not [c for c in calls if c[1].endswith("owner-signup") and c[2].get("email") == "ravi@arena.in"])
    pg.fill("#j-pw", "a-long-password"); pg.get_by_role("button", name="Submit application").click(); pg.get_by_test_id("join-done").wait_for()
    sent = [c for c in calls if c[1].endswith("owner-signup") and c[2].get("action") == "signup" and c[2].get("email") == "ravi@arena.in"]
    check("join: application sent with invite code and details", sent and sent[-1][2]["code"] == GOOD and sent[-1][2]["businessName"] == "Dup Turf" and sent[-1][2]["phone"] == "98400 22222", sent[-1:] )

    # ── sign-in gate ──
    pg.evaluate("localStorage.clear()")
    login(pg, "admin@gmail.com", "Admin@2025")
    check("login: the old built-in demo login no longer works", pg.locator("input[type=password]").count() == 1 and "Invalid email or password" in pg.locator("body").inner_text())
    state["owner_status"] = "pending"; login(pg)
    check("gate: pending owner sees 'under review', not the app", pg.get_by_test_id("owner-gate-pending").is_visible() and pg.locator("input[type=password]").count() == 0)
    pg.reload(); pg.get_by_test_id("owner-gate-pending").wait_for()
    check("gate: still blocked after a page reload", pg.get_by_test_id("owner-gate-pending").is_visible())
    state["owner_status"] = "approved"; pg.get_by_role("button", name="Check again").click(); pg.wait_for_timeout(1200)
    check("gate: after approval, 'Check again' opens the app", pg.get_by_test_id("owner-gate-pending").count() == 0 and pg.locator("input[type=password]").count() == 0, pg.locator("body").inner_text()[:200])
    pg.get_by_role("button", name=re.compile("log ?out|sign ?out", re.I)).first.click() if pg.get_by_role("button", name=re.compile("log ?out|sign ?out", re.I)).count() else None
    pg.evaluate("localStorage.clear()")
    state["owner_status"] = "suspended"; state["owner_reason"] = "Unpaid invoices"; login(pg)
    check("gate: suspended owner is blocked and sees the reason", pg.get_by_test_id("owner-gate-suspended").count() == 1 and "Unpaid invoices" in pg.locator("body").inner_text(), pg.locator("body").inner_text()[:200])
    pg.evaluate("localStorage.clear()")
    login(pg, "ravi@arena.in", "wrong")
    check("login: wrong password rejected", "Invalid email or password" in pg.locator("body").inner_text())

    # ── master ──
    mctx = b.new_context(viewport={"width": 1366, "height": 800}); mctx.route(re.compile(r".*supabase\.co.*"), handler)
    mp = mctx.new_page(); hook(mp, "master")
    mp.goto(BASE + "/master"); mp.wait_for_selector("#mail"); mp.fill("#mail", "sasi@sasiux.com"); mp.fill("#pw", "right-password")
    mp.get_by_role("button", name="Sign in").click(); mp.get_by_label("Master navigation").get_by_text("Owners").wait_for(timeout=8000)
    mp.get_by_label("Master navigation").get_by_text("Owners").click(); mp.get_by_test_id("owner-new@owner.in").wait_for()
    check("master: pending owner application is listed", "Kick Off Arena" in mp.get_by_test_id("owner-new@owner.in").inner_text() and "Pending" in mp.get_by_test_id("owner-new@owner.in").inner_text())
    mp.get_by_test_id("new-invite").click(); mp.fill("#inv-label", "Ravi"); mp.get_by_test_id("create-invite").click()
    mp.get_by_test_id("invite-link").wait_for()
    link = mp.get_by_test_id("invite-link").input_value()
    rc = [c for c in calls if c[1].endswith("create_owner_invite")]
    check("master: one-time invite created (1 use, 7 days) and link shown once", rc and rc[-1][2]["p_max_uses"] == 1 and rc[-1][2]["p_days"] == 7 and re.search(r"/join/[a-f0-9]{40}$", link), (rc[-1:], link))
    mp.keyboard.press("Escape"); mp.wait_for_timeout(400)
    mp.get_by_test_id("owner-new@owner.in").get_by_role("button", name="Approve").click(); mp.wait_for_timeout(800)
    dc = [c for c in calls if c[1].endswith("decide_owner")]
    check("master: Approve calls decide_owner with approved", dc and dc[-1][2]["p_user"] == "o9" and dc[-1][2]["p_status"] == "approved", dc[-1:])
    check("master: list refreshes to Approved", "Approved" in mp.get_by_test_id("owner-new@owner.in").inner_text())
    mp.get_by_test_id("owner-new@owner.in").get_by_role("button", name="Suspend").click()
    btn = mp.get_by_role("button", name="Suspend").last
    check("master: suspend needs a reason", btn.is_disabled())
    mp.get_by_label("Reason").fill("Fake listing"); btn.click(); mp.wait_for_timeout(800)
    dc = [c for c in calls if c[1].endswith("decide_owner")]
    check("master: suspend sends the reason", dc[-1][2]["p_status"] == "suspended" and dc[-1][2]["p_reason"] == "Fake listing", dc[-1:])

    # ── owner detail page ("View more") ──
    TURF = {"id": "t9", "owner_id": "o9", "business_id": None, "location_id": None, "slug": "kick-off-arena", "name": "Kick Off Arena Velachery", "owner_name": "Meena S",
            "owner_phone": "9840011111", "owner_email": "new@owner.in", "city": "Chennai", "area": "Velachery", "address": "Velachery", "lat": None, "lng": None,
            "sports": ["Football"], "amenities": [], "open_hour": 6, "close_hour": 23, "advance_per_slot": 200, "cover_theme": "emerald", "rating": 4.2, "reviews": 5,
            "plan": "pro", "commission_rate": 5, "status": "approved", "status_reason": None, "kyc_verified": True, "featured": False,
            "submitted_at": "2026-12-01T00:00:00Z", "decided_at": None, "decided_by": None,
            "courts": [{"id": "c91", "turf_id": "t9", "name": "Court A", "sport": "Football", "type": "5s", "capacity": 10, "price_off_peak": 800, "price_peak": 1300, "active": True}]}
    OTHER = dict(TURF, id="t8", owner_id="someone-else", slug="not-hers", name="Someone Else Arena", owner_email="x@y.in", owner_phone="9000000000", plan="scale")
    PEND = dict(TURF, id="t7", owner_id="someone-else", slug="pending-arena", name="Pending Arena", owner_name="Ganesh T", owner_email="g@t.in", owner_phone="9000000001", plan="lite", commission_rate=8, status="pending", kyc_verified=False, submitted_at="2026-12-05T00:00:00Z", courts=[])
    state["apps"].append(owner_row("pending", uid="o10", email="p2@owner.in", name="Ravi K", biz="Ravi Sports"))
    BOOK = {"id": "b1", "code": "TF-ABC123", "turf_id": "t9", "court_name": "Court A", "sport": "Football", "date": "2026-12-09", "hours": [19], "amount": 1300, "online_paid": 200,
            "pay_at_venue": 1100, "commission": 78, "status": "confirmed", "source": "customer_app", "customer_phone": "9840099999", "customer_name": "Test Player", "created_at": "2026-12-08T07:00:00Z"}
    def plat(route):
        u = route.request.url
        if "/rest/v1/turfs" in u:
            if route.request.method == "PATCH": PEND.update(json.loads(route.request.post_data or "{}")); return fulfil(route, 204, None)
            return fulfil(route, 200, [TURF, OTHER, PEND])
        if "/rest/v1/platform_bookings" in u: return fulfil(route, 200, [BOOK])
        if "/rest/v1/plans" in u: return fulfil(route, 200, [{"key": "lite", "name": "Lite", "monthly_price": 999, "commission_rate": 8, "locations_included": 1, "extra_location_price": None}, {"key": "pro", "name": "Pro", "monthly_price": 2499, "commission_rate": 5, "locations_included": 1, "extra_location_price": None}, {"key": "scale", "name": "Scale", "monthly_price": 7999, "commission_rate": 3, "locations_included": 5, "extra_location_price": 999}])
        return handler(route)
    state["invites"].append({"id": "i1", "label": "Meena S invite", "max_uses": 1, "uses": 1, "expires_at": None, "revoked": False, "created_by": "Sasi", "created_at": "2026-12-07T05:00:00Z"})
    dctx = b.new_context(viewport={"width": 1366, "height": 900}); dctx.route(re.compile(r".*supabase\.co.*"), plat)
    dp = dctx.new_page(); hook(dp, "detail")
    dp.goto(BASE + "/master"); dp.wait_for_selector("#mail"); dp.fill("#mail", "sasi@sasiux.com"); dp.fill("#pw", "right-password")
    dp.get_by_role("button", name="Sign in").click(); dp.get_by_label("Master navigation").get_by_text("Owners").wait_for(timeout=8000)
    dp.get_by_label("Master navigation").get_by_text("Owners").click(); dp.get_by_test_id("view-new@owner.in").wait_for()
    check("owners: every owner row has a View more button", dp.get_by_test_id("view-new@owner.in").is_visible())
    dp.get_by_test_id("view-new@owner.in").click(); dp.get_by_test_id("owner-detail").wait_for()
    body = dp.get_by_test_id("owner-detail").inner_text()
    check("detail: shows profile, business, phone and email", all(x in body for x in ("Meena S", "Kick Off Arena", "9840011111", "new@owner.in")), body[:200])
    check("detail: shows suspended status, the reason and which invite was used", "Suspended" in body and "Fake listing" in body and "Meena S invite" in body and "One-time link" in body, body[:600])
    check("detail: lists this owner's turf and not another owner's", dp.get_by_test_id("owner-turf-kick-off-arena").is_visible() and dp.get_by_test_id("owner-turf-not-hers").count() == 0)
    check("detail: money for the turf is computed (₹1,300 booking, 1 booking)", "₹1,300" in body and "TF-ABC123" in body, body[:600])
    dp.get_by_role("button", name="Open in Turfs").first.click(); dp.wait_for_timeout(700)
    check("detail: 'Open in Turfs' opens that turf", "Kick Off Arena Velachery" in dp.locator("[role=dialog]").first.inner_text() if dp.locator("[role=dialog]").count() else False, dp.locator("body").inner_text()[:200])
    dp.keyboard.press("Escape"); dp.get_by_label("Master navigation").get_by_text("Owners").click(); dp.get_by_test_id("view-new@owner.in").click(); dp.get_by_test_id("owner-detail").wait_for()
    dp.get_by_test_id("owner-back").click(); dp.get_by_test_id("view-new@owner.in").wait_for()
    check("detail: back returns to the owners list", dp.get_by_test_id("owner-detail").count() == 0)
    dp.get_by_test_id("view-new@owner.in").click(); dp.get_by_test_id("owner-detail").wait_for()
    dp.get_by_role("button", name="Reinstate").first.click(); dp.wait_for_timeout(800)
    dc = [c for c in calls if c[1].endswith("decide_owner")]
    check("detail: a suspended owner can be reinstated from the detail page", dc[-1][2]["p_user"] == "o9" and dc[-1][2]["p_status"] == "approved", dc[-1:])
    dp.keyboard.press("Escape"); dp.get_by_label("Master navigation").get_by_text("Turfs").click(); dp.wait_for_timeout(600)
    both = dp.get_by_test_id("turf-row-kick-off-arena").count() == 1 and dp.get_by_test_id("turf-row-not-hers").count() == 1
    dp.get_by_test_id("plan-filter").click(); dp.get_by_role("option", name=re.compile("^Scale")).click(); dp.wait_for_timeout(300)
    ent = dp.get_by_test_id("turf-row-not-hers").count() == 1 and dp.get_by_test_id("turf-row-kick-off-arena").count() == 0
    dp.get_by_test_id("plan-filter").click(); dp.get_by_role("option", name=re.compile("^Pro")).click(); dp.wait_for_timeout(300)
    pro = dp.get_by_test_id("turf-row-kick-off-arena").count() == 1 and dp.get_by_test_id("turf-row-not-hers").count() == 0
    check("turfs: Plan type filter narrows the list to that plan's turfs", both and ent and pro, (both, ent, pro))

    # ── Approvals menu ──
    nav = dp.get_by_label("Master navigation")
    nav.get_by_text("Approvals").click(); dp.get_by_test_id("appr-turf-pending-arena").wait_for()
    check("approvals: pending turf and pending owner are both queued", dp.get_by_test_id("appr-turf-pending-arena").is_visible() and dp.get_by_test_id("appr-owner-p2@owner.in").is_visible())
    check("approvals: menu badge counts pending turfs plus owners", "2" in nav.get_by_role("button", name=re.compile("^Approvals")).inner_text())
    main = dp.locator("main")
    main.get_by_role("button", name=re.compile("^Owners")).click(); dp.wait_for_timeout(200)
    check("approvals: Owners filter hides turfs", dp.get_by_test_id("appr-turf-pending-arena").count() == 0 and dp.get_by_test_id("appr-owner-p2@owner.in").count() == 1)
    main.get_by_role("button", name=re.compile("^All")).click()
    dp.get_by_test_id("appr-turf-pending-arena").get_by_role("button", name="Reject").click()
    dp.get_by_role("button", name="Reject turf").click(); dp.wait_for_timeout(300)
    check("approvals: rejecting a turf needs a reason", dp.get_by_label("Reason for rejection").is_visible())
    dp.get_by_label("Reason for rejection").fill("Photos missing"); dp.get_by_role("button", name="Reject turf").click(); dp.wait_for_timeout(900)
    check("approvals: rejected turf leaves the pending queue", dp.get_by_test_id("appr-turf-pending-arena").count() == 0)
    main.get_by_role("button", name=re.compile("^Rejected")).click(); dp.wait_for_timeout(300)
    rej = dp.get_by_test_id("appr-turf-pending-arena")
    check("approvals: Rejected tab shows the turf with its reason and a Reconsider button", rej.count() == 1 and "Photos missing" in rej.inner_text() and rej.get_by_role("button", name=re.compile("Reconsider")).count() == 1, rej.inner_text()[:200] if rej.count() else "")
    rej.get_by_role("button", name=re.compile("Reconsider")).click(); dp.wait_for_timeout(900)
    main.get_by_role("button", name=re.compile("^Approved")).click(); dp.wait_for_timeout(300)
    check("approvals: reconsidered turf moves to Approved", dp.get_by_test_id("appr-turf-pending-arena").count() == 1)
    main.get_by_role("button", name=re.compile("^Pending")).click(); dp.wait_for_timeout(300)
    n0 = len([c for c in calls if c[1].endswith("decide_owner")])
    dp.get_by_test_id("appr-owner-p2@owner.in").get_by_role("button", name="Approve").click(); dp.wait_for_timeout(900)
    dc = [c for c in calls if c[1].endswith("decide_owner")]
    check("approvals: approving an owner calls decide_owner", len(dc) == n0 + 1 and dc[-1][2]["p_user"] == "o10" and dc[-1][2]["p_status"] == "approved", dc[-1:])
    main.get_by_role("button", name=re.compile("^Approved")).click(); dp.wait_for_timeout(300)
    dp.get_by_test_id("appr-open-owner-o10").click(); dp.get_by_test_id("owner-detail").wait_for()
    check("approvals: View more opens the owner page", "Ravi Sports" in dp.get_by_test_id("owner-detail").inner_text())
    # plan card on the owner page: plan is set on the owner
    pl = dp.get_by_test_id("owner-detail").inner_text()
    check("detail: owner page shows plan, commission and monthly bill", "Plan and billing" in pl and "Monthly bill" in pl and "player app" in pl, pl[:500])
    b.close()

print("\nconsole/page errors:", errors[:8])
fails = [n for n, ok in results if not ok]
print(f"\n{len(results) - len(fails)}/{len(results)} passed"); sys.exit(1 if fails else 0)
