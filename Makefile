.PHONY: help bootstrap audit probe-inventory core-build core-test ui-build grafana-build matrix-venv

PYTHON ?= python3
NPM ?= npm
GO ?= go

help:
	@echo "Skydive 2.0 development targets:"
	@echo "  make bootstrap     Initialize all pinned upstream submodules"
	@echo "  make audit         Verify submodule pins and license files"
	@echo "  make probe-inventory Check required probe names remain in the pinned core source"
	@echo "  make core-build    Build the upstream static Skydive binary"
	@echo "  make core-test     Run the upstream Go unit test target"
	@echo "  make ui-build      Build the optional next-generation WebUI"
	@echo "  make grafana-build Build the legacy Grafana datasource"
	@echo "  make matrix-venv   Create a dedicated flow-matrix Python environment"

bootstrap:
	bash scripts/bootstrap.sh

audit:
	$(PYTHON) scripts/audit_repo.py

probe-inventory:
	$(PYTHON) scripts/check_probe_inventory.py

core-build:
	$(MAKE) -C upstream/skydive static

core-test:
	$(MAKE) -C upstream/skydive test

ui-build:
	cd integrations/skydive-ui && $(NPM) install && $(NPM) run build

grafana-build:
	cd integrations/grafana-datasource && $(NPM) install && ./node_modules/grunt-cli/bin/grunt

matrix-venv:
	$(PYTHON) -m venv .venv-flow-matrix
	.venv-flow-matrix/bin/python -m pip install --upgrade pip
	.venv-flow-matrix/bin/python -m pip install -e integrations/flow-matrix
