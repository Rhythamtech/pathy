# ============================================================
# Stage 1: Build the React / Vite frontend
# ============================================================
FROM node:22-alpine AS frontend-builder

WORKDIR /app/frontend

ARG VITE_API_URL=""
ENV VITE_API_URL=$VITE_API_URL

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
# Build production SPA assets into /app/frontend/dist
RUN npm run build

# ============================================================
# Stage 2: Install Python dependencies with uv
# ============================================================
FROM ghcr.io/astral-sh/uv:python3.12-alpine AS python-deps

WORKDIR /app/backend

COPY backend/pyproject.toml backend/uv.lock ./
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --frozen --no-dev

# ============================================================
# Stage 3: Final production runtime image
# ============================================================
FROM python:3.12-alpine AS runtime

# Create dedicated non-root application group and user
RUN addgroup -S app && adduser -S app -G app \
 && mkdir -p /app/backend/output /app/backend/logs \
 && chown -R app:app /app

WORKDIR /app/backend

# Copy virtualenv from python-deps stage
COPY --from=python-deps --chown=app:app /app/backend/.venv /app/backend/.venv

# Copy backend application source
COPY --chown=app:app backend/ /app/backend/

# Copy static frontend build output into backend/static for FastAPI static serving
COPY --from=frontend-builder --chown=app:app /app/frontend/dist /app/backend/static

# Set environment variables for production
ENV PATH="/app/backend/.venv/bin:$PATH" \
    PYTHONUNBUFFERED=1 \
    HOST=0.0.0.0 \
    PORT=7777 \
    DEBUG=false

EXPOSE 7777 3000

USER app

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:7777/status || exit 1

CMD ["python", "server.py"]
