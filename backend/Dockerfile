
FROM python:3.15-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /app/backend

COPY backend/requirements.txt ./requirements.txt

RUN python -m pip install --no-cache-dir \
    -r requirements.txt

RUN groupadd --system appgroup \
    && useradd --system \
        --gid appgroup \
        --create-home appuser

COPY --chown=appuser:appgroup \
    backend/app ./app

COPY --chown=appuser:appgroup \
    backend/alembic ./alembic

COPY --chown=appuser:appgroup \
    backend/alembic.ini ./alembic.ini

COPY --chown=appuser:appgroup \
    data /app/data

USER appuser

EXPOSE 8000

HEALTHCHECK --interval=30s \
    --timeout=5s \
    --start-period=20s \
    --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health', timeout=3)"

CMD ["python", "-m", "uvicorn", \
     "app.main:app", \
     "--host", "0.0.0.0", \
     "--port", "8000"]
