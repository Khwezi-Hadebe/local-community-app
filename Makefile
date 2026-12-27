# Malini? Run `make help` for the list of commands.
SHELL := /bin/bash

.DEFAULT_GOAL := help
.PHONY: help setup run build test lint typecheck format check

help: ## List the available commands
	@grep -hE '^[a-z0-9-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  make %-12s %s\n", $$1, $$2}'

setup: ## Install node packages
	npm ci

run: ## Run the app on http://localhost:3000
	npm run dev

build: ## Production build
	npm run build

test: ## Unit tests
	npm test

lint: ## ESLint
	npm run lint

typecheck: ## TypeScript type check
	npm run typecheck

format: ## Format every file with Prettier
	npm run format

check: typecheck lint test ## Type check, lint, test and check formatting
	npm run format:check
