FROM mcr.microsoft.com/playwright:v1.50.0-jammy

WORKDIR /app

# Copy package definition and install dependencies
COPY package*.json ./
RUN npm ci

# Copy source code and build frontend bundle
COPY . .
RUN npm run build

# Expose backend and frontend ports
EXPOSE 3001 5173

# Start backend server
CMD ["node", "server/index.js"]
