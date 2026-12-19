FROM debian:bookworm-slim AS engine-build
RUN apt-get update && apt-get install -y --no-install-recommends build-essential ca-certificates cmake \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /src
COPY engine/ engine/
COPY data/fixtures/golden_a.json data/fixtures/golden_a.json
RUN cmake -S engine -B /out -DCMAKE_BUILD_TYPE=Release -DBUILD_TESTING=OFF -DTRADESTRESS_BUILD_BENCHMARKS=OFF \
    && cmake --build /out --parallel 4

FROM node:22.16.0-bookworm-slim AS web-build
WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

FROM python:3.13.7-slim-bookworm
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 \
    TRADESTRESS_ENGINE=/app/bin/tradestress_cli TRADESTRESS_WEB=/app/frontend/dist
COPY backend/requirements.runtime.lock.txt /app/requirements.lock.txt
RUN pip install --no-cache-dir -r /app/requirements.lock.txt
COPY --from=engine-build /out/tradestress_cli /app/bin/tradestress_cli
COPY --from=engine-build /out/_deps/nlohmann_json-src/LICENSE.MIT /app/licenses/nlohmann-json.txt
COPY --from=web-build /src/frontend/dist /app/frontend/dist
COPY --from=web-build /src/frontend/node_modules/lightweight-charts/LICENSE /app/licenses/lightweight-charts.txt
COPY backend/app/ /app/backend/app/
COPY LICENSE THIRD_PARTY_NOTICES.md /app/licenses/
RUN useradd --system --no-create-home tradestress
USER tradestress
WORKDIR /app/backend
EXPOSE 8000
CMD ["python", "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
