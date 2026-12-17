# ──────────────────────────────────────────────
# Stage 1: Install production dependencies
# ──────────────────────────────────────────────
FROM node:20-alpine AS deps

WORKDIR /app

# Copy package manifests (leverages Docker layer caching)
COPY package*.json ./

# Install production dependencies only (faster, smaller image)
RUN npm ci --only=production && npm cache clean --force

# ──────────────────────────────────────────────
# Stage 2: Runtime
# ──────────────────────────────────────────────
FROM node:20-alpine AS runtime

# Security: create non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001

WORKDIR /app

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy application source
COPY . .

# Change ownership to non-root user
RUN chown -R nodejs:nodejs /app

# Switch to non-root user
USER nodejs

# Expose port (matches default in server.js)
EXPOSE 5000

# Health check — every 30s, ping /api/health
HEALTHCHECK --interval=30s --timeout=3s --start-period=15s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:${PORT:-5000}/api/health || exit 1

# Start server
CMD ["node", "server.js"]