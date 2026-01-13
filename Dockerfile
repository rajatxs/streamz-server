# Base image — stable, long-term Node LTS
FROM node:20-alpine AS base

# Set working directory
WORKDIR /app

# Copy only dependency files first (layer caching)
COPY package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev

# Copy application source
COPY . .

# Start the server
ENTRYPOINT ["npm", "start", "--"]
