# Changelog

All notable changes to Tree Ascension are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.3] - 2026-12-23

### Fixed
- Abilities fit one thin row above the suns' area, so pods no longer cover the sky or block sun clicks

## [1.2.2] - 2026-12-23

### Fixed
- Canonical and sharing links point to rc-tree-ascension.netlify.app again, now the only address

## [1.2.1] - 2026-12-23

### Fixed
- Canonical and sharing links now point to tree-ascension.netlify.app, the site that follows `main`

## [1.2.0] - 2026-12-23

### Changed
- New layout: the tree is the interface. Upgrades are roots under the ground, abilities are moringa pods on the branch, and plant stages are growth rings
- Upgrades stay on screen on phones; the drawer that covered the battle is gone
- The scene fills any screen shape, renders at device pixel density, and its sky follows the five-wave boss cycle
- Language picker is now an icon button; the FPS readout moved to Options

### Added
- Ascension: the whole interface evolves with the plant through five forms (sprout, blossom, tree, spirit, divine), from red clay to clouds and light, with halos that keep multiplying afterwards
- Ascension path in the Progress panel
- Enemies redrawn with a silhouette per kind and five degrees of corruption that mirror the tree's ascension
- Price tags fill up as energy approaches the cost
- Self-hosted Caprasimo display font (SIL OFL 1.1)

### Fixed
- Plant stage and evolution progress now survive a reload; the stage used to fall back to 1 while its damage bonus stayed

## [1.0.0] - 2026-06-26

### Added
- 10 priority improvements for production quality (game mechanics, i18n, rendering extraction)
- Comprehensive QA infrastructure (Biome, ESLint, Husky, Vitest, Playwright)
- Quality Assurance Manual documenting all validation pipelines
- SonarQube Community integration for static analysis
- Lighthouse CI for accessibility auditing
- Secret scanning with TruffleHog and Gitleaks
- Dead code detection with Knip
- Dependabot for automated dependency updates
- CODEOWNERS, CONTRIBUTING.md, SECURITY.md, PR templates
- Unit tests for formatNumber and saveSystem
- TypeScript strict mode enforcement

### Fixed
- baseDamage persistence across page reloads (C1)
- enemiesKilled stat never incremented (C2)
- wavesCompleted stat never incremented (C3)
- Wave completion toast off-by-one display (C4)
- Legacy save migration bypassing validation (C5)
- Last `any` type in validateSaveData eliminated (H1)
- Unused imported constants in game.ts (H2)
- Dead syncNextId code removed, isPageHidden wired up (H3)
- Evolution speed formula sync between UI and game logic (H4)
- localStorage probe optimized, backup ordering fixed (M1/M2)
- Energy double-count on zombie kills (M3)
- NaN bypassing validation (MOA-W1)
- String.fromCharCode stack overflow on large saves (MOA-W4)
- Prestige baseDamage compounding on reload (MOA-B2)
