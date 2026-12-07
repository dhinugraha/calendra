# syntax=docker/dockerfile:1

# --- Frontend assets (Vite) ---
FROM node:22-slim AS frontend
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY resources ./resources
COPY vite.config.ts tsconfig.json ./
RUN npm run build

# --- Rust binary ---
FROM rust:1-slim-bookworm AS backend
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends pkg-config && rm -rf /var/lib/apt/lists/*
COPY Cargo.toml Cargo.lock build.rs ./
COPY src ./src
COPY database ./database
RUN cargo build --release

# --- Runtime ---
FROM debian:bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/* \
    && useradd --create-home --shell /usr/sbin/nologin app

COPY --from=backend /app/target/release/calendra-rust ./calendra-rust
COPY resources/views ./resources/views
COPY --from=frontend /app/public ./public
RUN mkdir -p storage/app storage/logs && chown -R app:app /app

USER app
ENV SERVER_HOST=0.0.0.0
EXPOSE 8010

CMD ["sh", "-c", "./calendra-rust migrate --force && ./calendra-rust"]
