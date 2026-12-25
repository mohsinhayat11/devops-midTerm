FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN mkdir -p /app/data && chown node:node /app /app/data
ENV PORT=3000 DATA_DIR=/app/data
EXPOSE 3000
USER node
CMD ["node", "server.js"]
