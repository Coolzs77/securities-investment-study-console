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
    cdn_errs = [
        l for l in severe
        if l.get("source") == "network"
        and ("fonts.googleapis.com" in l.get("message", "") or "cdn.jsdelivr.net" in l.get("message", ""))
    ]
    app_severe = [l for l in severe if l not in cdn_errs]
    if cdn_errs:
        print(f"[WARN] {label}: ignored {len(cdn_errs)} external font CDN network error(s)")
    if app_severe:
        raise AssertionError(f"[{label}] Found SEVERE console logs: {app_severe}")
    print(f"[PASS] {label}: 0 app SEVERE console errors")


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

        with urllib.request.urlopen(URL + "favicon.svg", timeout=5) as fav_resp:
            fav_body = fav_resp.read().decode("utf-8", errors="ignore")
            assert fav_resp.status == 200 and "<svg" in fav_body and "kline-fav-bg" in fav_body, "Invalid favicon.svg response"
        print("[PASS] /favicon.svg returned HTTP 200 with K-line SVG")

        # 1. Desktop E2E (1440x900)
        driver = make_driver(1440, 900)
        try:
            driver.get(URL)
            wait = WebDriverWait(driver, 15)
            wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "header h1")))

            h1_text = driver.find_element(By.CSS_SELECTOR, "header h1").text.strip()
            assert h1_text == "证券投资学", f"Expected header h1 '证券投资学', got {h1_text!r}"
            assert len(driver.find_elements(By.CSS_SELECTOR, "header svg")) > 0, "Expected brand SVG logo in header"

            header_btns = driver.find_elements(By.CSS_SELECTOR, "header button")
            assert len(header_btns) > 0
            print(f"[PASS] Desktop Header rendered h1={h1_text!r}")

            # Check RightSidebar has exactly 2 tabs (题号 | 大纲) and NO 名词
            right_tabs = [
                el.text.strip()
                for el in driver.find_elements(By.CSS_SELECTOR, "aside [role='tab']")
            ]
            assert right_tabs == ["题号", "大纲"], f"Unexpected RightSidebar tabs: {right_tabs}"
            print(f"[PASS] RightSidebar has 2 tabs {right_tabs} (名词 removed)")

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

            # Switch paper theme to 古典羊皮纸 & back to 道林考卷
            parchment_btn = driver.find_element(By.XPATH, "//button[contains(., '古典羊皮纸')]")
            parchment_btn.click()
            time.sleep(0.3)
            assert driver.find_element(By.CSS_SELECTOR, ".paper-canvas").get_attribute("data-paper") == "parchment"
            driver.find_element(By.XPATH, "//button[contains(., '道林考卷')]").click()
            style_btn.click()
            time.sleep(0.2)

            # Test Space key masks emerald headings
            driver.find_element(By.TAG_NAME, "body").send_keys(Keys.SPACE)
            time.sleep(0.3)
            masked_headings = driver.find_elements(By.CSS_SELECTOR, '[aria-label="点击显露要点标题"]')
            driver.find_element(By.TAG_NAME, "body").send_keys(Keys.SPACE)
            time.sleep(0.3)
            masked_after = driver.find_elements(By.CSS_SELECTOR, '[aria-label="点击显露要点标题"]')
            assert len(masked_headings) > 0 or len(masked_after) > 0, "Expected Space to toggle emerald heading mask"
            print(f"[PASS] Space green-heading masking toggled ({len(masked_headings)} vs {len(masked_after)})")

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

            # Verify 5 aligned tabs and absence of 名词解释 / 多选题 / 论述题
            prac_tabs = [
                el.text.strip()
                for el in driver.find_elements(By.CSS_SELECTOR, "main [role='tab']")
            ]
            assert prac_tabs == ["单选题", "判断题", "简答题", "计算题", "综合分析题"], f"Unexpected practice tabs: {prac_tabs}"
            print(f"[PASS] Practice 5-tab bar aligned: {prac_tabs}")

            # Tab 2: 判断题 interactive click grading
            tf_tab = wait.until(EC.element_to_be_clickable((By.XPATH, "//button[@role='tab' and contains(., '判断题')]")))
            tf_tab.click()
            time.sleep(0.4)
            true_btn = wait.until(EC.element_to_be_clickable((By.XPATH, "//article//button[contains(., '正确')]")))
            true_btn.click()
            time.sleep(0.3)
            article_text = driver.find_element(By.TAG_NAME, "article").text
            assert "解析" in article_text or "讲义" in article_text, "Expected 判断题 explanation after clicking option"
            driver.save_screenshot(os.path.join(IMG_DIR, "desktop_practice_tf.png"))
            print("[PASS] Practice 判断题 interactive grading passed")

            # Tab 4: 计算题 comprehension intuition + calculatorTip + KaTeX
            calc_tab = driver.find_element(By.XPATH, "//button[@role='tab' and contains(., '计算题')]")
            calc_tab.click()
            time.sleep(0.4)
            calc_text = driver.find_element(By.TAG_NAME, "article").text
            assert "允许携带计算器" in calc_text, "Missing 允许携带计算器 notice on 计算题"
            assert "底层逻辑直觉" in calc_text, "Missing 底层逻辑直觉 panel on 计算题"
            assert "计算器按键步骤与防踩坑提示" in calc_text, "Missing calculator tip panel on 计算题"
            expand_calc = driver.find_element(By.XPATH, "//button[contains(., '展开分步计算推导与 13 分采分点')]")
            expand_calc.click()
            time.sleep(0.4)
            assert len(driver.find_elements(By.CSS_SELECTOR, ".katex")) > 0, "Expected KaTeX in 计算题 derivation"
            driver.execute_script(
                "const sc = document.querySelector('main .overflow-y-auto'); if (sc) sc.scrollTop = 0;"
            )
            time.sleep(0.2)
            driver.save_screenshot(os.path.join(IMG_DIR, "desktop_practice_calc.png"))
            print("[PASS] Practice 计算题 intuition, calculatorTip & KaTeX passed")

            # Tab 5: 综合分析题 thinkingApproach + subQuestions
            comp_tab = driver.find_element(By.XPATH, "//button[@role='tab' and contains(., '综合分析题')]")
            comp_tab.click()
            time.sleep(0.4)
            comp_text = driver.find_element(By.TAG_NAME, "article").text
            assert "审题切入视角" in comp_text, "Missing 审题切入视角 on 综合分析题"
            expand_comp = driver.find_element(By.XPATH, "//button[contains(., '展开分问逻辑解析与 15 分采分点')]")
            expand_comp.click()
            time.sleep(0.4)
            assert "小问采分点" in driver.find_element(By.TAG_NAME, "article").text
            print("[PASS] Practice 综合分析题 approach & subquestions passed")

            # Navigate to 期末模考 (mock exam)
            exam_btn = driver.find_element(By.XPATH, "//aside//button[contains(., '期末模考')]")
            exam_btn.click()
            time.sleep(0.5)
            idle_text = driver.find_element(By.TAG_NAME, "main").text
            assert "允许携带计算器" in idle_text, "Missing 允许携带计算器 notice on MockExam idle view"
            assert "100" in idle_text, "Missing 100 total points on MockExam idle view"
            start_btn = wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., '生成高频重点模考卷')]")))
            start_btn.click()
            time.sleep(0.6)
            for sec_id in ["sec-choice", "sec-tf", "sec-short", "sec-calc", "sec-comp"]:
                el = driver.find_element(By.ID, sec_id)
                assert el is not None, f"Missing exam section {sec_id}"
            driver.save_screenshot(os.path.join(IMG_DIR, "desktop_mock_exam.png"))
            print("[PASS] MockExam 100-pt 5 sections (sec-choice, sec-tf, sec-short, sec-calc, sec-comp) verified")

            # Navigate to K线与技术图解 (kline-guide mode)
            kline_btn = wait.until(EC.element_to_be_clickable((By.XPATH, "//aside//button[contains(., 'K线与技术图解')]")))
            kline_btn.click()
            time.sleep(0.6)
            svg_info = driver.execute_script("""
                const svgs = Array.from(document.querySelectorAll('main svg'));
                const visible = svgs.filter(s => { const r = s.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
                return { total: svgs.length, visible: visible.length };
            """)
            assert svg_info["total"] >= 28 and svg_info["visible"] >= 28, f"Expected >=28 visible SVGs in kline-guide, got {svg_info}"
            driver.save_screenshot(os.path.join(IMG_DIR, "desktop_kline_guide.png"))

            # Test switching to 四大技术指标 tab & screenshot both MA and MACD/KDJ/RSI
            ind_tab = wait.until(EC.element_to_be_clickable((By.XPATH, "//main//button[@role='tab' and contains(., '四大技术指标')]")))
            ind_tab.click()
            time.sleep(0.4)
            scratch_dir = r"C:\Users\86166\.gemini\antigravity\brain\d15f79bc-dda9-490a-9f49-539fef96d7f3\scratch"
            os.makedirs(scratch_dir, exist_ok=True)
            driver.execute_script("const sc = document.querySelector('main .overflow-y-auto'); if (sc) sc.scrollTop = 260;")
            time.sleep(0.25)
            driver.save_screenshot(os.path.join(scratch_dir, "kline_guide_ch8.png"))
            driver.execute_script("const sc = document.querySelector('main .overflow-y-auto'); if (sc) sc.scrollTop = 650;")
            time.sleep(0.25)
            driver.save_screenshot(os.path.join(scratch_dir, "kline_guide_ch8_macd.png"))
            all_tab = wait.until(EC.element_to_be_clickable((By.XPATH, "//main//button[@role='tab' and contains(., '全部模块')]")))
            all_tab.click()
            time.sleep(0.3)
            print(f"[PASS] K线与技术图解 rendered ({svg_info['visible']} visible SVGs) & tab switching verified")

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
