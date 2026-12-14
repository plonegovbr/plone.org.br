# Settings of the repository, from repository.toml, for the Makefiles.
# Include it with `include <path to the repository root>/repoplone.mk`.

# repoplone 2, the first release that reads `[[app]]`, or any later one.
# Pre-releases are allowed: without them uvx would pick repoplone 1, which
# finds no packages in repository.toml. The workflows use the same range, in
# .github/workflows/config.yml and .github/workflows/changelog.yml.
REPOPLONE ?= uvx --prerelease=allow --from "repoplone>=2.0.0a4" repoplone

REPOSITORY_SETTINGS := $(shell $(REPOPLONE) settings dump)
# $(call setting,<jq filter>): one value of the settings
setting = $(shell echo '$(REPOSITORY_SETTINGS)' | jq -r '$(1)')
