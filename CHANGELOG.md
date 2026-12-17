# Changelog

[Starforged Adventures](https://foundryvtt.com/packages/rise-and-shining-star)

## [2.1.0](https://github.com/jendave/starforged-adventures/blob/main/CHANGELOG.md) (2026-12-17)

* Rise & Shiningstar
  * Added the *Settlement Progress Array* table that *The Shiningstar Settlement* links to. Rolls 1 - 3 roll on the Derelict Settlement table and 4 - 6 on the Infested theme's features. The link was broken before.
  * The Encounter Clocks are progress tracks instead of connections, so they land in a character's Progress tab.
  * The *Arrival Mishap* table has its own description, instead of a copy of the initial investigation table's.
  * Fixed the *Face Danger* link text.
* Wind City
  * The marker tokens on *Watson's Anchorage* (The Crossing, the Coreward, Rimward, Spinward and Trailing Markers, and the Stygian Wall) no longer point at actors the adventure does not include.
  * Restored Sequencer effects are credited to the GM who imports the adventure, so Sequencer's effect manager no longer lists them as "Unknown".
  * Corrected the spelling of Bernadette McCrae.
* Removed the exporting user's id from the ownership and last-modified fields of every compendium entry, and from the Sequencer effect data.
* Removed two unused images from `assets/`. The screenshot in `docs/` is no longer packaged with the module.
* Added `npm run validate` to the build. It checks the manifest and scripts, and each adventure's tables, links, folders, tokens, images and Sequencer effects, and rejects user ids.
* Added unit tests (Vitest), and a CI workflow that runs them and the build on every push and pull request.
* Fixed links in the README and changelog.

## [2.0.0](https://github.com/jendave/starforged-adventures/blob/main/CHANGELOG.md) (2026-08-23)

* Renamed project from [Rise & Shiningstar - An Adventure for Ironsworn: Starforged](https://foundryvtt.com/packages/rise-and-shining-star) to *Starforged Adventures*.
* Added new adventure: [Wind City: Starforged Sector Starter](https://rewritable.itch.io/wind-city).
* Module now has dependencies.
  * [JB2A - Jules & Ben's Animated Assets](https://foundryvtt.com/packages/JB2A_DnD5e)
  * [Sequencer](https://foundryvtt.com/packages/sequencer)
  * [Token Attacher](https://foundryvtt.com/packages/token-attacher)
  * [Starforged Custom Compendiums](https://foundryvtt.com/packages/starforged-custom-oracles)
  * [Starsmith Compendiums for Ironsworn: Starforged](https://foundryvtt.com/packages/starsmith-expanded-oracles)

## [1.1.1](https://github.com/jendave/starforged-adventures/blob/main/CHANGELOG.md) (2026-07-10)

* Removed scene thumbnail since it can easily break. It is a [known Foundry issue](https://github.com/jendave/rise-and-shining-star/issues/2).

## [1.1.0](https://github.com/jendave/starforged-adventures/blob/main/CHANGELOG.md) (2026-07-10)

* Create build process.
* Create compendiums from JSON.

## [1.0.5](https://github.com/jendave/starforged-adventures/blob/main/CHANGELOG.md) (2026-05-03)

* Fix regression in v13 for the scene background.

## [1.0.4](https://github.com/jendave/starforged-adventures/blob/main/CHANGELOG.md) (2026-05-03)

* Enable Quick-Start Adventure setup for v14.
* Convert all graphic files to WEBP.

## [1.0.3](https://github.com/jendave/starforged-adventures/blob/main/CHANGELOG.md) (2026-02-26)

* Fix background image for scene.

## [1.0.2](https://github.com/jendave/starforged-adventures/blob/main/CHANGELOG.md) (2026-02-26)

* Verified for Foundry v14.

## [1.0.1](https://github.com/jendave/starforged-adventures/blob/main/CHANGELOG.md) (2025-08-31)

* Adventure compendium and scene are now in folders.
* Fixed scene thumbnail and added documentation to fix broken thumbnail.

## [1.0.0](https://github.com/jendave/starforged-adventures/blob/main/CHANGELOG.md) (2025-08-21)

* Initial release.
