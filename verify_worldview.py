from playwright.sync_api import sync_playwright

errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.on("console", lambda m: errors.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))

    page.goto("http://localhost:4173")
    page.wait_for_load_state("networkidle")
    page.wait_for_selector(".test-card")
    print("tests on home:", page.locator(".test-card").count())

    page.locator(".test-card").nth(1).click()        # launch Worldview (2nd card)
    page.wait_for_selector("text=Worldview Compass")
    page.click("text=Start")

    page.wait_for_selector(".likert-btn")
    print("likert options:", page.locator(".likert-btn").count())
    page.screenshot(path="/tmp/wv_question.png")

    for i in range(30):                               # answer all "Strongly agree" (first btn)
        page.wait_for_selector(".likert-btn")
        page.locator(".likert-btn").first.click()
        page.wait_for_timeout(70)

    page.wait_for_selector(".score", timeout=5000)
    page.screenshot(path="/tmp/wv_results.png")
    print("total:", page.locator(".score").inner_text())
    print("band:", page.locator(".band-title").inner_text())

    page.click("text=All tests")
    page.wait_for_selector(".test-card")
    print("returned home OK")
    browser.close()

print("---CONSOLE ISSUES---")
print("\n".join(errors) if errors else "none")
