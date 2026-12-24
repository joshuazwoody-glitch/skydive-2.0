.PHONY: help bootstrap audit sync-upstreams probe-inventory compat-test compat-smoke core-build core-static core-test ui-build grafana-build matrix-venv

PYTHON ?= python3
NPM ?= npm
GO ?= go
GOPATH ?= $(HOME)/go
export GOPATH
export PATH := $(GOPATH)/bin:$(PATH)

help:
	@echo "Skydive 2.0 development targets:"
	@echo "  make bootstrap     Initialize all pinned upstream submodules"
	@echo "  make audit         Verify submodule pins and license files"
	@echo "  make sync-upstreams Preview branch pins; use ARGS=--apply to advance them"
	@echo "  make probe-inventory Check required probe names remain in the pinned core source"
	@echo "  make compat-test   Run the read-only compatibility client's unit tests"
	@echo "  make compat-smoke  Probe a live analyzer using read-only REST checks"
	@echo "  make core-build    Build the upstream Skydive binary with default options"
	@echo "  make core-static   Attempt the optional statically linked binary build"
	@echo "  make core-test     Run the upstream Go unit test target"
	@echo "  make ui-build      Build the optional next-generation WebUI"
	@echo "  make grafana-build Build the legacy Grafana datasource"
	@echo "  make matrix-venv   Create a dedicated flow-matrix Python environment"

bootstrap:
	bash scripts/bootstrap.sh

audit:
	$(PYTHON) scripts/audit_repo.py

sync-upstreams:
	$(PYTHON) scripts/sync_upstreams.py $(ARGS)

probe-inventory:
	$(PYTHON) scripts/check_probe_inventory.py

compat-test:
	$(PYTHON) -m unittest discover -s tools/compat-smoke/tests -v

compat-smoke:
	$(PYTHON) tools/compat-smoke/skydive_compat_smoke.py $(ARGS)

core-build:
	$(MAKE) -C upstream/skydive touchlocalfiles
	$(MAKE) -C upstream/skydive

core-static:
	$(MAKE) -C upstream/skydive touchlocalfiles
	$(MAKE) -C upstream/skydive static

core-test:
	$(MAKE) -C upstream/skydive touchlocalfiles
	$(MAKE) -C upstream/skydive test

ui-build:
	cd integrations/skydive-ui && $(NPM) install && $(NPM) run build

grafana-build:
	cd integrations/grafana-datasource && $(NPM) install && ./node_modules/grunt-cli/bin/grunt

matrix-venv:
	$(PYTHON) -m venv .venv-flow-matrix
	.venv-flow-matrix/bin/python -m pip install --upgrade pip
	.venv-flow-matrix/bin/python -m pip install -e integrations/flow-matrix
