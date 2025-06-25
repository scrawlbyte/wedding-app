# Use official Node.js LTS image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files first (for better cache)
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm ci

# Copy the rest of the app
COPY . .

# Build the Next.js app
RUN npm run build

# Expose Next.js default port
EXPOSE 4300

# Start the app
CMD ["sh", "-c", "PORT=4300 npx next start"]
