FROM python:3.12-slim-bookworm

ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

WORKDIR /app

RUN pip install --no-cache-dir --upgrade pip==24.2 \
 && pip install --no-cache-dir \
      fastapi==0.115.6 \
      uvicorn[standard]==0.32.1 \
      qdrant-client==1.12.1 \
      fastembed==0.4.1 \
      pydantic==2.10.3

COPY app.py /app/app.py

RUN useradd --create-home --uid 10001 appuser && mkdir -p /models && chown -R appuser /models
USER appuser

ENV MODEL_CACHE_DIR=/models
EXPOSE 8300

HEALTHCHECK --interval=30s --timeout=5s --start-period=120s --retries=5 \
  CMD python -c "import urllib.request,sys; urllib.request.urlopen('http://127.0.0.1:8300/health',timeout=4); sys.exit(0)"

CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8300"]
