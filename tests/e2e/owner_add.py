import re, json
from playwright.sync_api import sync_playwright
B="http://127.0.0.1:3000"
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={"width":1360,"height":900}); pg=ctx.new_page()
    errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B+"/"); pg.wait_for_timeout(800)
    pg.locator("input[type=email], input[name=email]").first.fill("admin@gmail.com")
    pg.locator("input[type=password]").first.fill("Admin@2025")
    pg.get_by_role("button", name=re.compile("sign in|log in|login", re.I)).first.click()
    pg.wait_for_timeout(1800)
    print("listing banner live:", pg.get_by_test_id("listing-live").count())
    # open Add Ground page
    pg.locator("header button").filter(has_text=re.compile("Anna Nagar|All Locations|Turfigo", re.I)).first.click()
    pg.get_by_role("menuitem", name=re.compile("Add New Ground")).click()
    pg.wait_for_timeout(600)
    pg.get_by_placeholder("e.g. Turfigo Arena Velachery").fill("Turfigo Arena Velachery")
    pg.get_by_placeholder("e.g. Velachery Bypass Road").fill("Velachery")
    pg.get_by_placeholder("e.g. Plot 42, 100 Feet Bypass Road, Velachery, Chennai - 600042").fill("42 Bypass Rd, Velachery, Chennai 600042")
    pg.get_by_placeholder("+91 98401 23456").fill("+91 98400 11111")
    for i in range(3):
        btn = pg.get_by_role("button", name=re.compile(r"Next:"))
        print("step", i+1, "next buttons:", btn.count(), "| toasts:", pg.locator("[data-sonner-toast]").all_inner_texts())
        btn.first.click(); pg.wait_for_timeout(700)
    pg.screenshot(path="/tmp/owner_wizard.png")
    pg.get_by_role("button", name=re.compile("Create & Launch Ground")).click()
    pg.wait_for_timeout(1500)
    st=pg.evaluate("JSON.parse(localStorage.getItem('turfigo_platform_v1'))")
    new=[t for t in st["turfs"] if t["name"]=="Turfigo Arena Velachery"]
    print("pending turf created:", len(new)==1 and new[0]["status"]=="pending", new[0]["locationId"] if new else None, new[0]["businessId"] if new else None)
    pg.get_by_role("button", name=re.compile("overview|dashboard", re.I)).first.click() if pg.get_by_role("button", name=re.compile("^overview|^dashboard", re.I)).count() else None
    pg.wait_for_timeout(500)
    print("owner sees pending alert:", pg.get_by_test_id("listing-alerts").count(), "|", (pg.get_by_test_id("listing-alerts").inner_text() if pg.get_by_test_id("listing-alerts").count() else "")[:120].replace("\n"," "))
    # master approves in another tab, owner banner flips live
    m=ctx.new_page(); m.goto(B+"/master"); m.locator("#mail").or_(m.get_by_text("Needs your attention")).first.wait_for()
    if m.locator("#mail").count():
        m.fill("#mail","sasi@sasiux.com"); m.fill("#pw","Master@2025"); m.get_by_role("button",name="Sign in").click()
    m.get_by_text("Needs your attention").wait_for()
    m.get_by_label("Master navigation").get_by_text("Turfs").click()
    m.get_by_test_id("turf-row-"+new[0]["slug"]).click()
    m.get_by_role("button", name="Approve & go live").click(); m.wait_for_timeout(500)
    pg.wait_for_timeout(800)
    print("owner app now live banner or no alerts:", pg.get_by_test_id("listing-alerts").count()==0)
    c=ctx.new_page(); c.goto(B+"/explore"); c.wait_for_selector("[data-testid^=turf-card-]")
    print("customer sees new ground:", c.get_by_text("Turfigo Arena Velachery").count()>0)
    print("errors:", errs)
    b.close()
