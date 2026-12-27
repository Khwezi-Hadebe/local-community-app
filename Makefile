# Malini? Run `make help` for the list of commands.
SHELL := /bin/bash

.DEFAULT_GOAL := help
.PHONY: help setup db download load run build test lint typecheck format check

help: ## List the available commands
	@grep -hE '^[a-z0-9-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  make %-12s %s\n", $$1, $$2}'

setup: ## Install node packages and create .env from .env.example
	npm ci
	@test -f .env || (sed "s/^DEVICE_HASH_SECRET=$$/&$$(openssl rand -hex 32)/" .env.example > .env && echo "Created .env")

db: ## Start a local MongoDB on port 27017 (keep this terminal open)
	npm run db

download: ## Download the City of Cape Town taxi routes into data/raw
	npm run data:download

load: ## Clean the routes and load them into MongoDB
	npm run data:load

run: ## Run the app on http://localhost:3000
	npm run dev

build: ## Production build
	npm run build

test: ## Unit and integration tests
	npm test

lint: ## ESLint
	npm run lint

typecheck: ## TypeScript type check
	npm run typecheck

format: ## Format every file with Prettier
	npm run format

check: typecheck lint test ## Type check, lint, test and check formatting
	npm run format:check
