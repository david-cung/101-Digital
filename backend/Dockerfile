FROM node:20.19-alpine

WORKDIR /app

RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma
ENV DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/placeholder?schema=public"
RUN npm run prisma:generate

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start:docker"]
