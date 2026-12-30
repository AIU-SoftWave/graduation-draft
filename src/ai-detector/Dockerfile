FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app/src

WORKDIR /app

RUN useradd --create-home --shell /usr/sbin/nologin appuser

COPY src/ai_detector/health_server.py /app/src/ai_detector/health_server.py
RUN mkdir -p /data/buffer && chown -R appuser:appuser /app /data/buffer

USER appuser
EXPOSE 8000
CMD ["python3", "-m", "ai_detector.health_server"]
