FROM node:20-alpine

# Set working directory inside the container
WORKDIR /app

# Install dependencies using package-lock for reproducible builds
COPY package*.json ./
RUN npm ci

# Copy the rest of the application source
COPY . .

# Angular dev server listens on 4200 by default
EXPOSE 4200

# Start Angular in dev mode, bound to all interfaces
CMD ["npm", "run", "start", "--", "--host", "0.0.0.0", "--port", "4200"]
