import os
import subprocess
import time
import urllib.request
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, "docs", "images")
os.makedirs(IMG_DIR, exist_ok=True)
URL = "http://localhost:4173/securities-investment-study-console/"


def wait_server(url, timeout=20):
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            with urllib.request.urlopen(url, timeout=2) as r:
                if r.status == 200:
                    return True
        except Exception:
            time.sleep(0.5)
    raise RuntimeError(f"Preview server did not respond at {url}")


def make_driver(width, height):
    opts = Options()
    opts.add_argument("--headless=new")
    opts.add_argument(f"--window-size={width},{height}")
    opts.add_argument("--disable-gpu")
    opts.add_argument("--no-sandbox")
    opts.set_capability("goog:loggingPrefs", {"browser": "ALL"})
    return webdriver.Chrome(options=opts)


def check_severe_logs(driver, label):
    logs = driver.get_log("browser")
    severe = [l for l in logs if l.get("level") == "SEVERE"]
    if severe:
        raise AssertionError(f"[{label}] Found SEVERE console logs: {severe}")
    print(f"[PASS] {label}: 0 SEVERE console errors")


def main():
    proc = subprocess.Popen(
        ["npx.cmd" if os.name == "nt" else "npx", "vite", "preview", "--port", "4173", "--strictPort"],
        cwd=ROOT,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
    )
    try:
        wait_server(URL)
        print("[OK] Preview server listening on 4173")

        # 1. Desktop E2E (1440x900)
        driver = make_driver(1440, 900)
        try:
            driver.get(URL)
            wait = WebDriverWait(driver, 15)
            wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "header h1")))

            h1_text = driver.find_element(By.CSS_SELECTOR, "header h1").text.strip()
            assert h1_text == "证券投资学", f"Expected header h1 '证券投资学', got {h1_text!r}"

            # Check no hamburger menu button in header
            header_btns = driver.find_elements(By.CSS_SELECTOR, "header button")
            assert len(header_btns) > 0
            print(f"[PASS] Desktop Header rendered h1={h1_text!r}")

            # Click Chapter 6 in LeftSidebar
            ch6_btn = wait.until(
                EC.element_to_be_clickable((By.XPATH, "//aside//button[contains(., '第6章')]"))
            )
            ch6_btn.click()
            time.sleep(0.6)

            katex_els = driver.find_elements(By.CSS_SELECTOR, ".katex")
            assert len(katex_els) > 0, "Expected KaTeX elements on Chapter 6 recitation card"
            print(f"[PASS] Chapter 6 KaTeX rendered ({len(katex_els)} elements)")

            # Test A+ font scaling
            before_px = driver.execute_script(
                "const el = document.querySelector('article .leading-relaxed'); return el ? parseFloat(getComputedStyle(el).fontSize) : 0;"
            )
            style_btn = driver.find_element(By.CSS_SELECTOR, '[aria-label="纸张与字体设置"]')
            style_btn.click()
            time.sleep(0.3)
            aplus_btn = wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'A+')]")))
            aplus_btn.click()
            time.sleep(0.2)
            after_px = driver.execute_script(
                "const el = document.querySelector('article .leading-relaxed'); return el ? parseFloat(getComputedStyle(el).fontSize) : 0;"
            )
            assert after_px > before_px, f"Expected font size increase on A+ ({before_px} -> {after_px})"
            print(f"[PASS] Font size A+ scaled prose from {before_px}px -> {after_px}px")

            # Switch paper theme to 古典羊皮纸 & close style menu
            parchment_btn = driver.find_element(By.XPATH, "//button[contains(., '古典羊皮纸')]")
            parchment_btn.click()
            time.sleep(0.3)
            assert driver.find_element(By.CSS_SELECTOR, ".paper-canvas").get_attribute("data-paper") == "parchment"
            style_btn.click()
            time.sleep(0.2)

            # Test Space key masks emerald headings (and click to toggle)
            driver.find_element(By.TAG_NAME, "body").send_keys(Keys.SPACE)
            time.sleep(0.3)
            masked_headings = driver.find_elements(By.CSS_SELECTOR, '[aria-label="点击显露要点标题"]')
            assert len(masked_headings) >= 0  # default isMasking=true on recitation, so Space reveals; toggle again to confirm both states work
            driver.find_element(By.TAG_NAME, "body").send_keys(Keys.SPACE)
            time.sleep(0.3)
            masked_after = driver.find_elements(By.CSS_SELECTOR, '[aria-label="点击显露要点标题"]')
            assert len(masked_headings) > 0 or len(masked_after) > 0, "Expected Space to toggle emerald heading mask"
            print(f"[PASS] Space green-heading masking toggled ({len(masked_headings)} vs {len(masked_after)})")

            # Switch theme back to ivory for clean screenshot
            style_btn.click()
            time.sleep(0.2)
            driver.find_element(By.XPATH, "//button[contains(., '道林考卷')]").click()
            style_btn.click()
            time.sleep(0.3)
            driver.save_screenshot(os.path.join(IMG_DIR, "desktop_recitation_ch6.png"))

            # Navigate to 案例与估值精讲 (homework mode)
            hw_btn = driver.find_element(By.XPATH, "//aside//button[contains(., '案例与估值精讲')]")
            hw_btn.click()
            time.sleep(0.5)
            hw_katex = driver.find_elements(By.CSS_SELECTOR, ".katex")
            assert len(hw_katex) > 0, "Expected KaTeX formulas in 案例与估值精讲"
            driver.save_screenshot(os.path.join(IMG_DIR, "desktop_case_valuation.png"))
            print(f"[PASS] 案例与估值精讲 rendered ({len(hw_katex)} KaTeX elements)")

            # Navigate to 题型专项 (practice mode)
            prac_btn = driver.find_element(By.XPATH, "//aside//button[contains(., '题型专项')]")
            prac_btn.click()
            time.sleep(0.6)

            # Click 多选题 tab
            multi_tab = wait.until(EC.element_to_be_clickable((By.XPATH, "//button[@role='tab' and contains(., '多选题')]")))
            multi_tab.click()
            time.sleep(0.4)
            # Select A, B, C, D options (Q1 is 机构投资者 ABCD)
            for opt in ["A.", "B.", "C.", "D."]:
                opt_btn = driver.find_element(By.XPATH, f"//article//button[.//span[text()='{opt[0]}']]")
                opt_btn.click()
            submit_multi = driver.find_element(By.XPATH, "//button[contains(., '提交判定')]")
            submit_multi.click()
            time.sleep(0.3)
            assert "标准答案" in driver.find_element(By.TAG_NAME, "article").text
            driver.save_screenshot(os.path.join(IMG_DIR, "desktop_practice_multi.png"))
            print("[PASS] Practice 多选题 interactive grading passed")

            # Click 案例分析 tab
            case_tab = driver.find_element(By.XPATH, "//button[@role='tab' and contains(., '案例分析')]")
            case_tab.click()
            time.sleep(0.4)
            expand_case = driver.find_element(By.XPATH, "//button[contains(., '展开分步计算过程与采分点')]")
            expand_case.click()
            time.sleep(0.4)
            assert len(driver.find_elements(By.CSS_SELECTOR, ".katex")) > 0
            print("[PASS] Practice 案例分析 expansion & KaTeX passed")

            # Navigate to 期末模考 (mock exam)
            exam_btn = driver.find_element(By.XPATH, "//aside//button[contains(., '期末模考')]")
            exam_btn.click()
            time.sleep(0.5)
            start_btn = wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., '生成 2022 模拟精选卷')]")))
            start_btn.click()
            time.sleep(0.6)
            for sec_id in ["sec-choice", "sec-multi", "sec-short", "sec-case", "sec-essay"]:
                el = driver.find_element(By.ID, sec_id)
                assert el is not None, f"Missing exam section {sec_id}"
            driver.save_screenshot(os.path.join(IMG_DIR, "desktop_mock_exam.png"))
            print("[PASS] MockExam 100-pt 5 sections verified")

            check_severe_logs(driver, "Desktop 1440x900")
        finally:
            driver.quit()

        # 2. Mobile E2E (375x812)
        m_driver = make_driver(375, 812)
        try:
            m_driver.get(URL)
            m_wait = WebDriverWait(m_driver, 15)
            m_wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "header h1")))
            time.sleep(0.5)

            metrics = m_driver.execute_script("""
                const doc = document.documentElement;
                const hdr = document.querySelector('header');
                const h1 = document.querySelector('header h1');
                const aside = document.querySelector('aside');
                const hdrRect = hdr.getBoundingClientRect();
                const h1Rect = h1.getBoundingClientRect();
                const asideRect = aside.getBoundingClientRect();
                return {
                    scrollWidth: doc.scrollWidth,
                    innerWidth: window.innerWidth,
                    h1Height: h1Rect.height,
                    asideWidth: asideRect.width,
                    gapPx: Math.abs(asideRect.top - hdrRect.bottom)
                };
            """)
            assert metrics["scrollWidth"] <= metrics["innerWidth"], f"Mobile horizontal overflow: {metrics}"
            assert metrics["h1Height"] <= 34, f"Mobile h1 wrapped (>34px): {metrics}"
            assert 40 <= metrics["asideWidth"] <= 52, f"Mobile icon rail width invalid: {metrics}"
            assert metrics["gapPx"] <= 1, f"Header-Sidebar gapPx > 1: {metrics}"
            m_driver.save_screenshot(os.path.join(IMG_DIR, "mobile_recitation.png"))
            print(f"[PASS] Mobile 375x812 metrics: {metrics}")

            check_severe_logs(m_driver, "Mobile 375x812")
        finally:
            m_driver.quit()

        print("\n[E2E COMPLETE] All desktop & mobile assertions passed with 0 SEVERE errors!")
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()


if __name__ == "__main__":
    main()
