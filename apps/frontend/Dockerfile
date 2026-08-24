FROM node:24-alpine AS deps

WORKDIR /workspace

COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/package.json
COPY apps/frontend/package.json apps/frontend/package.json
COPY apps/backend/package.json apps/backend/package.json

RUN npm ci

FROM deps AS development

COPY . .

CMD ["npm", "run", "dev", "-w", "@taskflow/frontend", "--", "--host", "0.0.0.0"]

FROM deps AS build

ARG VITE_API_BASE_URL=
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

COPY . .

RUN npm run build -w @taskflow/frontend

FROM nginx:1.27-alpine AS production

COPY apps/frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/apps/frontend/dist /usr/share/nginx/html

EXPOSE 80
