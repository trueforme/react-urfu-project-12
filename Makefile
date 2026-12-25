.PHONY: install build start

install:
	npm ci --include=dev

build:
	npm run build

start:
	npm start
