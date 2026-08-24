FROM node:24-alpine AS deps

WORKDIR /workspace

COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/package.json
COPY apps/frontend/package.json apps/frontend/package.json
COPY apps/backend/package.json apps/backend/package.json

RUN npm ci

FROM deps AS development

COPY . .

CMD ["npm", "run", "dev", "-w", "@taskflow/backend"]

FROM deps AS build

COPY . .

RUN npm run build

FROM node:24-alpine AS production

WORKDIR /workspace

ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/package.json
COPY apps/frontend/package.json apps/frontend/package.json
COPY apps/backend/package.json apps/backend/package.json

RUN npm ci --omit=dev --workspace @taskflow/backend

COPY --from=build /workspace/apps/backend/dist apps/backend/dist
COPY --from=build /workspace/apps/backend/db apps/backend/db

EXPOSE 3000

CMD ["node", "apps/backend/dist/server.js"]
