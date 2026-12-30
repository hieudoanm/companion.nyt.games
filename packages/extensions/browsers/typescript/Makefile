BUILD = .build
V2 = dist/v2
V3 = dist/v3
ARTIFACTS = ../download
ARTIFACT_NAME = extension-browser-nyt-games

.PHONY: build package zip xpi crx lint lint-check lint-fix typecheck test test-coverage format format-check clean

# Bundle the content script with esbuild and assemble dist/v2 (MV2) + dist/v3 (MV3).
build: typecheck
	node scripts/build.mjs

# Package both variants as .zip and .xpi, plus the MV3 .crx, into ../download/.
package: build zip xpi crx

zip:
	mkdir -p $(ARTIFACTS)
	rm -f $(ARTIFACTS)/$(ARTIFACT_NAME)-v2.zip $(ARTIFACTS)/$(ARTIFACT_NAME)-v3.zip
	cd $(V2) && zip -r $(CURDIR)/$(ARTIFACTS)/$(ARTIFACT_NAME)-v2.zip .
	cd $(V3) && zip -r $(CURDIR)/$(ARTIFACTS)/$(ARTIFACT_NAME)-v3.zip .

xpi:
	mkdir -p $(ARTIFACTS)
	pnpm exec web-ext build --source-dir $(V2) --artifacts-dir $(ARTIFACTS) --filename $(ARTIFACT_NAME)-v2.xpi --overwrite-dest
	pnpm exec web-ext build --source-dir $(V3) --artifacts-dir $(ARTIFACTS) --filename $(ARTIFACT_NAME)-v3.xpi --overwrite-dest

crx:
	mkdir -p $(ARTIFACTS)
	rm -f $(ARTIFACTS)/$(ARTIFACT_NAME)-v3.crx
	node scripts/make-crx.mjs $(V3) $(CURDIR)/$(ARTIFACTS)/$(ARTIFACT_NAME)-v3.crx $(CURDIR)/$(BUILD)/crx-key.pem

lint:
	pnpm exec eslint .

lint-check:
	pnpm exec eslint .

lint-fix:
	pnpm exec eslint . --fix

typecheck:
	pnpm exec tsc -p tsconfig.json --noEmit

test:
	pnpm exec vitest run

test-coverage:
	pnpm exec vitest run --coverage

format:
	pnpm exec prettier --cache --write .

format-check:
	pnpm exec prettier --cache --check .

clean:
	pnpm exec rimraf $(BUILD) dist coverage
