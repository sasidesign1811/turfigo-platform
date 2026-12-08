from playwright.sync_api import sync_playwright
B="http://127.0.0.1:3000"
js="() => { const w=document.documentElement.clientWidth; const bad=[]; document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect(); if(r.width>0 && r.right>w+1 && getComputedStyle(e).position!=='fixed' && !e.closest('[class*=overflow-x-auto]') && !e.closest('[role=tablist]')) bad.push(e.tagName+'.'+(e.className||'').toString().slice(0,40));}); return bad.slice(0,3); }"
bad_total=0; n=0
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in [(820,1180),(1280,800),(1920,1080),(360,740)]:
        ctx=b.new_context(viewport={"width":w,"height":h}); pg=ctx.new_page()
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        for path in ["/explore","/explore/bookings","/explore/me","/explore/t/turfigo-arena-anna-nagar","/partner"]:
            pg.goto(B+path); pg.wait_for_timeout(450); n+=1
            bad=pg.evaluate(js)
            if bad: bad_total+=1; print("OVERFLOW",w,path,bad)
        pg.goto(B+"/master"); pg.fill("#mail","sasi@sasiux.com"); pg.fill("#pw","Master@2025"); pg.get_by_role("button",name="Sign in").click(); pg.get_by_text("Needs your attention").wait_for()
        nav = pg.get_by_label("Master navigation") if w>=1024 else pg.get_by_label("Master tabs")
        for name in ["Turfs","Finance","Bookings"]:
            nav.get_by_role("button", name=__import__("re").compile(f"^{name}")).click(); pg.wait_for_timeout(450); n+=1
            bad=pg.evaluate(js)
            if bad: bad_total+=1; print("OVERFLOW",w,"master",name,bad)
        if w>=1024:
            for name in ["Team","Activity"]:
                nav.get_by_role("button", name=name).click(); pg.wait_for_timeout(450); n+=1
                bad=pg.evaluate(js)
                if bad: bad_total+=1; print("OVERFLOW",w,"master",name,bad)
        if errs: print("JS errors",w,errs[:2])
        ctx.close()
    b.close()
print(f"{n} screens probed, {bad_total} with overflow")
