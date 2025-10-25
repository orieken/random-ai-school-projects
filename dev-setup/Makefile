SHELL := /bin/bash

.PHONY: bootstrap brew python doctor

bootstrap:
	./scripts/bootstrap.sh

brew:
	brew bundle --file=./Brewfile

python:
	PYTHON_VERSION?=$(shell cat .python-version)
	PYTHON_VERSION=$$PYTHON_VERSION ./scripts/bootstrap.sh || true

doctor:
	./scripts/doctor.sh
