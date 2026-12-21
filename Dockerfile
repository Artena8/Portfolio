# syntax=docker/dockerfile:1

# ── dev : Node 26 LTS, pour développer sans toucher au Node de Windows ──
FROM node:26-trixie-slim AS dev
ENV NPM_CONFIG_UPDATE_NOTIFIER=false \
    NPM_CONFIG_FUND=false
WORKDIR /app
# Les volumes node_modules et .react-router héritent de ce propriétaire (pas de root dans le conteneur).
RUN mkdir -p /app/node_modules /app/.react-router && chown -R node:node /app
USER node

# ── check : + Chromium, pour les tests d'accessibilité / Lighthouse ──
FROM dev AS check
USER root
RUN apt-get update \
 && apt-get install -y --no-install-recommends chromium fonts-liberation \
 && rm -rf /var/lib/apt/lists/*
USER node
ENV CHROME_PATH=/usr/bin/chromium \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium \
    PUPPETEER_SKIP_DOWNLOAD=true
