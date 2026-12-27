# Malini? Run `make help` for the list of commands.
SHELL := /bin/bash

.DEFAULT_GOAL := help
.PHONY: help setup db download load demo run run-demo stats remove-route build test test-e2e lint typecheck format check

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

demo: ## Create a separate demo database with made-up fares
	npm run data:demo

run: ## Run the app on http://localhost:3000
	npm run dev

run-demo: demo ## Run the app on the demo database
	MONGODB_DB=local_community_app_demo npm run dev

stats: ## Print how much the app has been used
	npm run stats

remove-route: ## Remove a route added by a passenger: make remove-route SLUG="..."
	npm run route:remove -- "$(SLUG)"

build: ## Production build
	npm run build

test: ## Unit and integration tests
	npm test

test-e2e: ## Browser tests on a phone-sized Chrome (needs Google Chrome)
	npm run test:e2e

lint: ## ESLint
	npm run lint

typecheck: ## TypeScript type check
	npm run typecheck

format: ## Format every file with Prettier
	npm run format

check: typecheck lint test ## Type check, lint, test and check formatting
	npm run format:check
