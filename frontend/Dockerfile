# syntax=docker/dockerfile:1
# Built from the repository root: `docker build . -f frontend/Dockerfile`.
ARG VOLTO_VERSION=latest
FROM plone/frontend-builder:${VOLTO_VERSION} AS builder

# The workspace names the add-on as `../packages/site`, but the builder's pnpm
# installs nothing in projects outside `/app`. It goes to `/app/packages/site`
# instead, and the workspace and the lockfile are rewritten to match.
COPY --chown=node packages/site /app/packages/site
COPY --chown=node frontend/volto.config.js /app/
COPY --chown=node frontend/package.json /app/package.json.temp
COPY --chown=node frontend/mrs.developer.json /app/
COPY --chown=node frontend/pnpm-workspace.yaml /app/
COPY --chown=node frontend/pnpm-lock.yaml /app/pnpm-lock.yaml

RUN --mount=type=cache,id=pnpm,target=/app/.pnpm-store,uid=1000 <<EOT
    set -e
    # The lockfile links the add-on's Volto core as `../../frontend/core/`, the
    # repository layout; in the image the core is `../../core/`.
    sed -i -e 's#\.\./packages/#packages/#' -e 's#\.\./\.\./frontend/core/#../../core/#' pnpm-workspace.yaml pnpm-lock.yaml
    python3 -c "import json; orig_data = json.load(open('package.json.temp')); orig_deps = orig_data['dependencies']; data = json.load(open('package.json')); data['dependencies'].update(orig_deps); json.dump(data, open('package.json', 'w'), indent=2)"
    rm package.json.temp
    pnpm dlx mrs-developer missdev --no-config --fetch-https
    pnpm install && pnpm build:deps
    pnpm build
    # This is necessary because the build is trying to recreate the node_modules folder
    # by telling it to CI=1 it will just recreate them
    CI=1 pnpm install --prod
EOT

FROM plone/frontend-prod-config:${VOLTO_VERSION}

LABEL maintainer="PloneGov-BR <gov@plone.org>" \
      org.label-schema.name="plone.org.br-frontend" \
      org.label-schema.description="Plone Brasil frontend image." \
      org.label-schema.vendor="PloneGov-BR"

COPY --from=builder /app/ /app/

RUN <<EOT
    set -e
    CI=1 npm i -g corepack@latest && corepack enable pnpm
    CI=1 corepack use pnpm@10.20.0
    CI=1 corepack prepare pnpm@10.20.0 --activate
EOT
