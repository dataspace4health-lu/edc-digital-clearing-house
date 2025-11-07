# Build stage - install dependencies and build application
FROM node:22-alpine AS builder
WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./

# Install all dependencies (needed for building TypeScript)
RUN npm ci

# Copy source code and config files
COPY ./src ./src
COPY ./tsconfig.json ./
COPY ./.env* ./

# Build the application and remove dev dependencies
RUN npm run build && npm prune --omit=dev

# Production stage - minimal runtime image
FROM node:22-alpine AS runner
WORKDIR /app

# Set production environment
ENV NODE_ENV=production

# Copy built application and production dependencies
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./

# Create a non-root user for security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 clearinghouse

# Change ownership to non-root user
RUN chown -R clearinghouse:nodejs /app

# Switch to non-root user
USER clearinghouse

# Expose port
EXPOSE 3001

# Start the application
CMD ["node", "dist/index.js"]