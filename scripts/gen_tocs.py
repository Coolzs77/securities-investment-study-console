import json
import glob
import os
import pymupdf

base = r"e:\workspace\securities-investment-study-console\scripts\extracted"
for p in sorted(glob.glob(os.path.join(base, "ch0*.json"))):
    with open(p, encoding="utf-8") as f:
        d = json.load(f)
    lines = []
    for pg in d["pages"]:
        first = " / ".join([l.strip() for l in pg["text"].splitlines() if l.strip()][:5])
        lines.append(f"p{pg['page']:02d}: {first[:140]}")
    out = p.replace(".json", "_toc.txt")
    with open(out, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))

orig_pdf = r"E:\Downloads\文档类\第二学位\证券投资学\hs\证券投资学26秋：复习课程讲义_原件.pdf"
if os.path.exists(orig_pdf):
    doc = pymupdf.open(orig_pdf)
    print(f"Orig PDF pages: {len(doc)}")
    for idx in [31, 32]:
        if idx < len(doc):
            imgs = doc[idx].get_images()
            print(f"Orig P{idx+1} images={len(imgs)}, text={doc[idx].get_text()[:200]!r}")
