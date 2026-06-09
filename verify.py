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
    page.screenshot(path="/tmp/iq_home.png")
    print("tests on home:", page.locator(".test-card").count())

    page.locator(".test-card").first.click()           # launch Matrix test
    page.wait_for_selector("text=How it works")
    page.click("text=Try a practice puzzle")
    page.wait_for_selector(".matrix-svg")
    print("option buttons on puzzle:", page.locator(".opt-btn").count())

    page.locator(".opt-btn").first.click()             # answer practice
    page.wait_for_selector("text=Begin the test")
    page.click("text=Begin the test")

    for i in range(24):                                 # answer all scored items
        page.wait_for_selector(".opt-btn")
        page.locator(".opt-btn").first.click()
        page.wait_for_timeout(110)

    page.wait_for_selector(".score", timeout=5000)
    page.screenshot(path="/tmp/iq_results.png")
    print("score shown:", page.locator(".score").inner_text())

    page.click("text=All tests")                        # back to home
    page.wait_for_selector(".test-card")
    print("returned home OK")

    browser.close()

print("---CONSOLE ISSUES---")
print("\n".join(errors) if errors else "none")
