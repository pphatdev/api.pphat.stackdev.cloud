# Use official Deno image
FROM denoland/deno:1.46.3

# Set working directory
WORKDIR /app

# Copy dependency files
COPY deno.json .
COPY tsconfig.json .

# Cache dependencies
RUN deno cache --reload deno.json

# Copy source code
COPY . .

# Cache application dependencies
RUN deno cache src/server.ts

# Expose port
EXPOSE 3000

# Run the application
CMD ["deno", "run", "--allow-net", "--allow-env", "--allow-read", "src/server.ts"]
