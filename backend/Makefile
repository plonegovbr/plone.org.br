### Defensive settings for make:
#     https://tech.davis-hansson.com/p/make/
SHELL:=bash
.ONESHELL:
.SHELLFLAGS:=-eu -o pipefail -O inherit_errexit -c
.SILENT:
.DELETE_ON_ERROR:
MAKEFLAGS+=--warn-undefined-variables
MAKEFLAGS+=--no-builtin-rules

# We like colors
# From: https://coderwall.com/p/izxssa/colored-makefile-for-golang-projects
RED=`tput setaf 1`
GREEN=`tput setaf 2`
RESET=`tput sgr0`
YELLOW=`tput setaf 3`

# Python checks
UV?=uv

# installed?
ifeq (, $(shell which $(UV) ))
  $(error "UV=$(UV) not found in $(PATH)")
endif

# Settings of the repository, from repository.toml
include ../repoplone.mk
# This folder is the `backend` app
APP := .apps[] | select(.name == "backend")
# The add-on the app installs
ADDON := .packages[] | select(.apps | index("backend"))

IMAGE_TAG=latest
IMAGE_NAME := $(call setting,$(APP) | .image_name):$(IMAGE_TAG)

BACKEND_FOLDER=$(shell dirname $(realpath $(firstword $(MAKEFILE_LIST))))
REPOSITORY_FOLDER=$(realpath $(BACKEND_FOLDER)/..)

ADDON_NAME := $(call setting,$(ADDON) | .name)
ADDON_FOLDER := $(call setting,$(ADDON) | .path)

PLONE_SITE_ID=Plone
PYTHON_VERSION := $(call setting,$(ADDON) | .python_version)
PLONE_VERSION := $(call setting,$(APP) | .base_package_version)
EXAMPLE_CONTENT_FOLDER := $(call setting,$(ADDON) | .code_path)/setuphandlers/examplecontent

# The virtual environment is at the root of the repository
VENV_FOLDER=$(REPOSITORY_FOLDER)/.venv
export UV_PROJECT_ENVIRONMENT=$(VENV_FOLDER)
export VIRTUAL_ENV=$(VENV_FOLDER)
BIN_FOLDER=$(VENV_FOLDER)/bin

# The tests of the add-on write the coverage data here, where the CI reports it
export COVERAGE_FILE=$(BACKEND_FOLDER)/.coverage

# Environment variables to be exported
export PYTHONWARNINGS := ignore
export DOCKER_BUILDKIT := 1

# Local settings and secrets (backend/.env, gitignored), when present.
# Only the keys the file defines are exported, so each target's commands
# (create-site, start, ...) see them in their environment.
ifneq (,$(wildcard $(BACKEND_FOLDER)/.env))
include $(BACKEND_FOLDER)/.env
export $(shell sed -n -E 's/^([A-Za-z_][A-Za-z0-9_]*)=.*/\1/p' $(BACKEND_FOLDER)/.env)
endif

all: install

# Add the following 'help' target to your Makefile
# And add help text after each target name starting with '\#\#'
.PHONY: help
help: ## This help message
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'

.PHONY: debug-settings
debug-settings:  ## Debug settings
	@echo "Virtual Environment: $(VENV_FOLDER)"
	@echo "PYTHON_VERSION: $(PYTHON_VERSION)"
	@echo "PLONE_VERSION: $(PLONE_VERSION)"
	@echo "ADDON_NAME: $(ADDON_NAME)"
	@echo "ADDON_FOLDER: $(ADDON_FOLDER)"
	@echo "EXAMPLE_CONTENT_FOLDER: $(EXAMPLE_CONTENT_FOLDER)"
	@echo "IMAGE_NAME: $(IMAGE_NAME)"

############################################
# Config
############################################
instance/etc/zope.ini instance/etc/zope.conf: instance.yaml ## Create instance configuration
	@echo "$(GREEN)==> Create instance configuration$(RESET)"
	@uvx cookiecutter -f --no-input -c 3.1.0 --config-file instance.yaml gh:plone/cookiecutter-zope-instance

.PHONY: config
config: instance/etc/zope.ini

############################################
# Installation / Cleanup
############################################
.PHONY: update-constraints
update-constraints: ## Update backend constraints
	@echo "$(GREEN)==> Update backend constraints$(RESET)"
	@cd $(REPOSITORY_FOLDER) && $(REPOPLONE) deps constraints

.PHONY: sync
sync: update-constraints ## Sync project dependencies
	@echo "$(GREEN)==> Sync project dependencies$(RESET)"
	@uv sync

.PHONY: install
install: sync config ## Install Plone and dependencies

# Create the virtual environment only when it is missing
$(VENV_FOLDER):
	@$(MAKE) sync

.PHONY: clean
clean: ## Clean installation and instance
	@echo "$(RED)==> Cleaning environment and build$(RESET)"
	@rm -rf $(VENV_FOLDER) pyvenv.cfg .installed.cfg instance/etc .pytest_cache .ruff_cache .coverage constraints* requirements*

.PHONY: remove-data
remove-data: ## Remove all content
	@echo "$(RED)==> Removing all content$(RESET)"
	rm -rf $(VENV_FOLDER) instance/var

############################################
# Server Actions
############################################
.PHONY: start
start: $(VENV_FOLDER) instance/etc/zope.ini ## Start a Plone instance on localhost:8080
	@$(BIN_FOLDER)/runwsgi instance/etc/zope.ini

.PHONY: console
console: $(VENV_FOLDER) instance/etc/zope.ini ## Start a console into a Plone instance
	@$(BIN_FOLDER)/zconsole debug instance/etc/zope.conf

.PHONY: create-site
create-site: $(VENV_FOLDER) instance/etc/zope.ini ## Create a new site from scratch
	@$(BIN_FOLDER)/zconsole run instance/etc/zope.conf ./scripts/create_site.py

############################################
# Example Content
############################################
.PHONY: update-example-content
update-example-content: $(VENV_FOLDER) ## Export example content inside package
	@echo "$(GREEN)==> Export example content into $(EXAMPLE_CONTENT_FOLDER) $(RESET)"
	if [ -d $(EXAMPLE_CONTENT_FOLDER)/content ]; then rm -r $(EXAMPLE_CONTENT_FOLDER)/* ;fi
	@$(BIN_FOLDER)/plone-exporter instance/etc/zope.conf $(PLONE_SITE_ID) $(EXAMPLE_CONTENT_FOLDER)

############################################
# QA
############################################
# The backend project (this folder) and the add-on. Each tool runs inside the
# folder it checks, as pyroma and zpretty read its metadata and `src` folder.
.PHONY: lint
lint: ## Check and fix code base according to Plone standards
	@echo "$(GREEN)==> Lint codebase$(RESET)"
	@for folder in $(BACKEND_FOLDER) $(ADDON_FOLDER); do \
		(cd $$folder && \
			uvx ruff@latest check --fix . && \
			uvx pyroma@latest -d . && \
			uvx check-python-versions@latest . && \
			uvx zpretty@latest --check src) || exit 1; \
	done

.PHONY: format
format: ## Check and fix code base according to Plone standards
	@echo "$(GREEN)==> Format codebase$(RESET)"
	@for folder in $(BACKEND_FOLDER) $(ADDON_FOLDER); do \
		(cd $$folder && \
			uvx ruff@latest check --select I --fix . && \
			uvx ruff@latest format . && \
			uvx zpretty@latest -i src) || exit 1; \
	done

############################################
# i18n
############################################
.PHONY: i18n
i18n: $(VENV_FOLDER) ## Update locales
	@echo "$(GREEN)==> Updating locales$(RESET)"
	@$(BIN_FOLDER)/python -m $(ADDON_NAME).locales

############################################
# Tests
############################################
# The add-on's tests live in packages/plonegovbr.site/tests, the project's in
# tests/.
.PHONY: test
test: test-addon test-project ## Run the tests of the add-on and of the backend project

.PHONY: test-addon
test-addon: $(VENV_FOLDER) ## Run the tests of the add-on
	@echo "$(GREEN)==> Test $(ADDON_NAME)$(RESET)"
	@cd $(ADDON_FOLDER) && $(BIN_FOLDER)/pytest

.PHONY: test-project
test-project: $(VENV_FOLDER) ## Run the tests of the backend project
	@echo "$(GREEN)==> Test the backend project$(RESET)"
	@cd $(BACKEND_FOLDER) && $(BIN_FOLDER)/pytest

.PHONY: test-coverage
test-coverage: $(VENV_FOLDER) ## Run the tests of the add-on with coverage
	@cd $(ADDON_FOLDER) && $(BIN_FOLDER)/pytest --cov=$(ADDON_NAME) --cov-report term-missing

############################################
# Container images
############################################
# The image builds from the repository root, so it can copy the add-on next to
# this project.
.PHONY: build-image
build-image:  ## Build Container Images
	@echo "$(GREEN)==> Building image $(IMAGE_NAME) $(RESET)"
	@docker build $(REPOSITORY_FOLDER) -t $(IMAGE_NAME) --build-arg PYTHON_VERSION=$(PYTHON_VERSION) --progress plain -f $(BACKEND_FOLDER)/Dockerfile

############################################
# Acceptance Tests
############################################
# The acceptance server runs the add-on's own layer, which the Playwright tests
# reset between tests through RobotRemote.
.PHONY: acceptance-backend-start
acceptance-backend-start: $(VENV_FOLDER) ## Start backend acceptance server
	ZSERVER_HOST=0.0.0.0 ZSERVER_PORT=55001 $(BIN_FOLDER)/robot-server $(ADDON_NAME).testing.ACCEPTANCE_TESTING

############################################
# Plone CLI
############################################
# plonecli reads bobtemplate.cfg, in the add-on's folder
add: $(VENV_FOLDER)
	@cd $(ADDON_FOLDER) && uvx plonecli add $(filter-out $@,$(MAKECMDGOALS))
