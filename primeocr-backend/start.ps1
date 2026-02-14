$popplerPath = "c:\FTS\SPENTA\SpentaBankSolutionsAI\Prime-ocr\primeocr-backend\poppler\poppler-24.02.0\Library\bin"
$env:Path = "$popplerPath;" + $env:Path
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload