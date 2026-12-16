import json, os

base = r"e:\workspace\securities-investment-study-console\scripts\extracted"
targets = {
    "ch01": [24, 27, 41, 42, 43, 46, 47, 48, 49],
    "ch02": [31, 33, 34, 43, 49],
    "ch03": [10, 11, 20, 24, 28, 34, 40, 46, 47],
    "ch04": [11, 12, 14, 27, 50, 51, 52, 53, 56, 57, 69],
    "ch05": [22, 23, 24, 25, 29, 30, 49],
    "ch08": [13, 22, 30, 31, 33, 36, 44, 46, 48, 50, 52],
}
out = []
for ch, pages in targets.items():
    data = json.load(open(os.path.join(base, f"{ch}.json"), encoding="utf-8"))
    for pg in pages:
        txt = data["pages"][pg - 1]["text"]
        out.append(f"=== {ch} P{pg} ===\n{txt}\n")
with open(os.path.join(base, "key_slides_detail.txt"), "w", encoding="utf-8") as f:
    f.write("\n".join(out))
print("Wrote key_slides_detail.txt, chars=", sum(len(x) for x in out))
