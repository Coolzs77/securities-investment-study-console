import json
import os
import pymupdf

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "extracted")
os.makedirs(OUT_DIR, exist_ok=True)

HANDOUT_PATH = r"E:\Downloads\文档类\第二学位\证券投资学\hs\证券投资学26秋_复习课程讲义.pdf"
SLIDE_FILES = [
    ("ch01", r"E:\Downloads\文档类\第二学位\证券投资学\课件\1.证券投资工具.pdf"),
    ("ch02", r"E:\Downloads\文档类\第二学位\证券投资学\课件\2.证券市场.pdf"),
    ("ch03", r"E:\Downloads\文档类\第二学位\证券投资学\课件\3.证券投资的宏观经济分析.pdf"),
    ("ch04", r"E:\Downloads\文档类\第二学位\证券投资学\课件\4.证券投资的产业分析.pdf"),
    ("ch05", r"E:\Downloads\文档类\第二学位\证券投资学\课件\5.财报原理.pdf"),
    ("ch06", r"E:\Downloads\文档类\第二学位\证券投资学\课件\6.股票估值方法.pdf"),
    ("ch07", r"E:\Downloads\文档类\第二学位\证券投资学\课件\7.证券投资技术分析理论.pdf"),
    ("ch08", r"E:\Downloads\文档类\第二学位\证券投资学\课件\8.证券投资技术分析.pdf"),
]


def extract_pdf(path: str):
    doc = pymupdf.open(path)
    pages = []
    for i, page in enumerate(doc):
        text = page.get_text("text", sort=True)
        pages.append({
            "page": i + 1,
            "text": text.strip(),
            "charCount": len(text.strip()),
        })
    return {
        "source": os.path.basename(path),
        "totalPages": len(doc),
        "pages": pages,
    }


def main():
    handout_data = extract_pdf(HANDOUT_PATH)
    handout_out = os.path.join(OUT_DIR, "handout.json")
    with open(handout_out, "w", encoding="utf-8") as f:
        json.dump(handout_data, f, ensure_ascii=False, indent=2)
    print(f"handout.json: {handout_data['totalPages']} pages, chars={sum(p['charCount'] for p in handout_data['pages'])}")

    for key, path in SLIDE_FILES:
        data = extract_pdf(path)
        out_path = os.path.join(OUT_DIR, f"{key}.json")
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print(f"{key}.json ({data['source']}): {data['totalPages']} pages, chars={sum(p['charCount'] for p in data['pages'])}")


if __name__ == "__main__":
    main()
