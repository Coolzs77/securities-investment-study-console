import pymupdf
doc = pymupdf.open(r"E:\Downloads\文档类\第二学位\证券投资学\hs\证券投资学26秋：复习课程讲义(OCR).pdf")
print("OCR total pages:", len(doc))
for i in range(28, len(doc)):
    print(f"=== OCR P{i+1} ===")
    print(doc[i].get_text().strip())
