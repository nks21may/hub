# El sitio en dos etapas, como nonograma: node corre el gate entero (tipos, lint, tests y build) y la
# imagen final es un nginx con dist/ y su conf, nada más. Si el gate falla, el build de la imagen
# falla y no se publica nada.
#
# El catálogo no entra acá (ADR-0004): lo monta el compose de infra en /usr/share/nginx/catalogo.
# Qué corre en la VPS, y cómo, se decide en el repo infra.

FROM node:24-alpine AS build
WORKDIR /src

# Primero sólo el lockfile: mientras no cambien las dependencias, la capa del npm ci sale de la
# cache.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run gate

# nginx-unprivileged y no el oficial: corre sin root y escucha en 8080, así que el contenedor no
# necesita root ni capabilities. El compose de infra lo monta read-only encima de eso.
#
# La rama estable (H27). Un tag de nginx congela el Alpine con el que se armó: el 1.29-alpine quedó
# en mayo de 2026, con curl, OpenSSL, zlib y musl de entonces. Por eso apk upgrade trae los
# arreglos de Alpine que salieron después; nginx no se mueve, porque la imagen lo fija en
# /etc/apk/world. curl sale: nginx no lo usa, y el healthcheck de infra es el wget de busybox. apk
# necesita root, y después se vuelve al usuario 101 de la imagen. Va antes de los COPY, para que
# ningún paquete pise lo que se copia.
# La imagen sale de nginx/: la de nginxinc/ dejó de publicarse en nginx 1.30.6 (octubre de 2026),
# y 1.30.7 a 1.30.9 trajeron arreglos de seguridad.
FROM nginx/nginx-unprivileged:1.30-alpine

USER root
RUN apk upgrade --no-cache && apk del curl
USER 101

COPY --from=build --chown=root:root /src/dist /usr/share/nginx/html
COPY --chown=root:root deploy/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8080
