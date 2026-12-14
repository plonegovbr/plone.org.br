# syntax=docker/dockerfile:1
# Built from the repository root: `docker build . -f backend/Dockerfile`.
# The image ships the add-on plonegovbr.site, without the backend project.
ARG PYTHON_VERSION=3.13
FROM plone/server-builder:uv-${PYTHON_VERSION} AS builder

# The backend project goes to /src/backend and the add-on to
# /src/packages/plonegovbr.site, where the path source of
# backend/pyproject.toml (`../packages/plonegovbr.site`) finds it.
WORKDIR /src/backend

# Install the dependencies from the lock file, without the local packages
# (the container group in [dependency-groups] adds plone.app.upgrade and the
# storage drivers)
RUN --mount=type=cache,target=/root/.cache \
    --mount=type=bind,source=backend/uv.lock,target=uv.lock \
    --mount=type=bind,source=backend/pyproject.toml,target=pyproject.toml \
    uv sync \
        --frozen \
        --no-default-groups \
        --group container \
        --no-install-project \
        --no-install-local

COPY packages/plonegovbr.site /src/packages/plonegovbr.site
COPY backend /src/backend

# Install the add-on. `--no-install-project` leaves the backend project out.
RUN --mount=type=cache,target=/root/.cache \
    uv sync \
        --locked \
        --no-default-groups \
        --group container \
        --no-install-project \
        --no-editable

# Move skeleton files to /app
RUN <<EOT
    mv /app_skeleton/* /app
    rm -Rf /app_skeleton
    chmod +x /app/docker-entrypoint.sh
    mv scripts/create_site.py /app/scripts/create_site.py
EOT

# Compile translation files
RUN <<EOT
    /app/bin/python /compile_mo.py
EOT

FROM plone/server-prod-config:uv-${PYTHON_VERSION}

LABEL maintainer="PloneGov-BR <gov@plone.org>" \
      org.label-schema.name="plone.org.br-backend" \
      org.label-schema.description="Plone Brasil backend image." \
      org.label-schema.vendor="PloneGov-BR"

# Copy the pre-built `/app` directory to the runtime container
# and change the ownership to user app and group app in one step.
COPY --from=builder --chown=500:500 /app /app

RUN <<EOT
    ln -s /data /app/var
    chown -R 500:500 /data
EOT
