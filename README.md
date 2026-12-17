# Starforged Adventures

![GitHub all releases](https://img.shields.io/github/downloads/jendave/starforged-adventures/total)
[![Latest Version](https://img.shields.io/github/v/release/jendave/starforged-adventures?display_name=tag&sort=semver&label=Latest%20Version)](https://github.com/jendave/starforged-adventures/releases/latest)
![Foundry Version](https://img.shields.io/endpoint?url=https://foundryshields.com/version?url=https%3A%2F%2Fraw.githubusercontent.com%2Fjendave%2Fstarforged-adventures%2Fmain%2Fmodule.json)

Adventures for [Ironsworn: Starforged](https://tomkinpress.com/) to launch your campaign.

> NOTE: Renamed from [Rise & Shiningstar - An Adventure for Ironsworn: Starforged](https://foundryvtt.com/packages/rise-and-shining-star) to *Starforged Adventures*.

## Adventures

### [Rise & Shiningstar - An Adventure for Ironsworn: Starforged](https://www.gatling.xyz/rise-and-shiningstar/)

> You have been called to a settlement known as Shiningstar, whether to answer a distress call, find a missing person, or strange visions beckon you. Whatever the case, upon your arrival, you discover that Shiningstar—the settlement that focused on healing and life—has taken a turn for the worse.
>
> I must warn you, though. If you keep going, you're going to encounter death. Lots of it. None of it is pretty. Most of it is sad. It's what the kids these days call "nightmare fuel."
>
> And it will fight back.

Ever need a quick adventure to introduce new players to [Ironsworn:Starforged](https://tomkinpress.com/)? Need something to drop into a current campaign to get things moving along?

Just wanna try out a new character and see how they play?

Well, I've got the solution for you: a quick and easy one-shot! Rise & Shiningstar was made for pretty much all the reasons above, and probably a few more I don't know about. It's built to allow as much creative freedom in the adventure as possible, while still providing a fully fleshed-out adventure that doesn't require you to plan ahead or interpret every vague oracle result. Mix and match, drag and drop, plug and play as much as you want.

In terms of XP, this adventure allows you to complete one Vow and up to two Expeditions, as well as a chance to use multiple Connection Moves. There's also plenty of room for combat, or you can avoid or ignore it entirely.

Within this game-ready adventure, you will find new foes, journal entries, items and rollable tables.

An [Ironsworn:Starforged](https://tomkinpress.com/) Adventure Module by [Tavon Gatling](https://www.gatling.xyz/author/tavon/).

* [Free website version](https://www.gatling.xyz/rise-and-shiningstar/)
* [Download PDF version](https://ko-fi.com/s/4917995151)
* [Buy the author a coffee](https://ko-fi.com/gatlingxyz)

### [Wind City: Starforged Sector Starter](https://rewritable.itch.io/wind-city)

*A floating city, a shipping nexus, a storm below.*

Port Anchorhold floats on eight massive engines above the storms of a gas giant. Split in two by structural practicalities and a stark line of wealth, it is the over-romanticized Wind City to almost everyone in the Forge. Glitz, deals and old money get the Upper City. Grease, grudges and people who keep the lights on have to make do in the Lower City.

**Wind City** is a two-page sector starter for Ironsworn: Starforged, built for a quick start of play, whether starting a new campaign or navigating to a new sector in an established campaign. Notable locations, factions, and NPCs provide a focused location with tensions already in motion: a labor dispute moving towards a boiling point, a smuggler's growing ambitions, and a principal engineer with a secret that could see the city fall.

This starter runs slightly longer than the standard sector starter format - two pages instead of one - in order to provide additional detail on the trouble unfolding.

Though written for Starforged, the sector starter is easily portable to most sci-fi or space-opera systems and settings - any setting where a floating city and space commerce would be plausible.

*Touchstones: The Outer Worlds' Murder on Eridanos, with notes of Freelancer and Mass Effect.*

![Screenshot](https://github.com/jendave/starforged-adventures/blob/main/docs/wind-city-sector.jpg?raw=true)

---

The PDF by [rewritable](https://rewritable.itch.io) can be found at [https://rewritable.itch.io/wind-city](https://rewritable.itch.io/wind-city) and is licensed under the CC BY 4.0.

This work is based on Ironsworn: Starforged, created by Shawn Tomkin, and licensed for our use under the Creative Commons Attribution 4.0 International License.

## Module Installation

To install the module, click on `Install Module` and search for `Starforged Adventures` in the `Add-On Modules` tab of the Foundry VTT game setup screen. Then click on `Install`.

Or use this URL and click on `Install`:

```bash
https://github.com/jendave/starforged-adventures/releases/latest/download/module.json
```

## Adventure Installation

### Quickstart Adventure (FoundryVTT v14)

* In the Admin screen, on the `Game World` tab, click on `Create World`.
* Choose `Starforged Adventures` from the left column of Adventures.
* Choose `Ironsworn & Starforged` from the list of systems on the right.
* Give your world a name in the `World Title` field.
* Click `Continue`.
* The world will start with all of the `Starforged Adventures` adventures installed.

## Manual Installation

* Start your World.
* Enable the `Starforged Adventures` module.
* Open the `Starforged Adventures` compendium.
* Open an adventure of your choice.
* Click on `Import Adventure`.
* New actors, items, rollable tables, and journal entries will be added to FoundryVTT.

## Required Modules

* The following modules and their dependencies will be installed
  * [JB2A - Jules & Ben's Animated Assets](https://foundryvtt.com/packages/JB2A_DnD5e)
  * [Sequencer](https://foundryvtt.com/packages/sequencer)
  * [Token Attacher](https://foundryvtt.com/packages/token-attacher)
  * [Starforged Custom Compendiums](https://foundryvtt.com/packages/starforged-custom-oracles)
  * [Starsmith Compendiums for Ironsworn: Starforged](https://foundryvtt.com/packages/starsmith-expanded-oracles)

## Troubleshooting and Tips

* If a scene has a broken thumbnail, right-click on the menu item and select `Generate Thumbnail Image`.
* The beams and walls of fire on Wind City's *Watson's Anchorage* scene are [Sequencer](https://foundryvtt.com/packages/sequencer) effects. The module adds them when the adventure is imported, or the first time a GM loads a scene afterwards. If you delete them, they stay deleted.
* The Wind City tokens attached to the *Transfer Station* move with it through [Token Attacher](https://foundryvtt.com/packages/token-attacher). The module turns off token auto-rotation for those tokens so they move together instead of swinging around the station.
* Rise & Shiningstar's *Settlement Progress Array* table rolls on the system's Derelict Settlement table (1 - 3) or the Infested theme's features (4 - 6).

## Development

* `npm test` runs the unit tests (Vitest).
* `npm run validate` checks the manifest and its scripts, and each adventure: its tables, links, folders, tokens, images and Sequencer effects, and that no exported user id is left in it. Links and images in foundry-ironsworn, Starforged Custom Compendiums, Starsmith and core Foundry are checked when those projects are checked out alongside this one.
* `npm run build` validates, then assembles the module under `dist/` and compiles `json-packs/` into `dist/packs/`. Close Foundry first if it has the packs open.
* `npm run check` runs the tests and the build, as CI does.
* `npm run unpack` extracts the packs from `dist/packs/` back into `json-packs/` after editing an adventure in Foundry. It brings back the user ids, so clear `ownership` and `_stats.lastModifiedBy` before committing (`npm run validate` lists them).

## Contact

* [Ironsworn/Starforged Discord Server - FoundryVTT Channel](https://discord.com/channels/437120373436186625/867434336201605160) (jendave)
* [FoundryVTT Discord Server - Module Discussion Channel](https://discord.com/channels/170995199584108546/513918036919713802) (jendave)
* [VOID Affiliate Network Discord Server - Game Hacks Channel](https://discord.com/channels/1222986351272787990/1222986351792619687) (jendave)
* [GitHub Repository](https://github.com/jendave/starforged-adventures)
* [Itch.io](https://jendave.itch.io/)

## Credits

* [Rise & Shiningstar](https://www.gatling.xyz/rise-and-shiningstar/) by [Tavon Gatling](https://www.gatling.xyz/author/tavon/) used with permission from the author.
* [Wind City: Starforged Sector Starter](https://rewritable.itch.io/wind-city) by [Rewritable](https://rewritable.itch.io) is licensed under the CC BY 4.0.
* Module code by David Hudson and licensed for use under the [MIT license](https://opensource.org/license/mit/).

## Acknowledgements

Created for the incredible [Ironsworn and Ironsworn: Starforged](https://tomkinpress.com/) family of games.

### Modules

The following modules were used in the development process

* [DF Manual Rolls](https://foundryvtt.com/packages/df-manual-rolls)
* [Roll Table Importer](https://foundryvtt.com/packages/roll-table-importer)

## FoundryVTT Modules and Other Resources

Please check out my other modules and resources for Ironsworn, Ironsworn: Starforged and other systems.

### [FoundryVTT](https://foundryvtt.com/community/david-hudson/packages) Modules

* [Starforged Custom Compendiums](https://foundryvtt.com/packages/starforged-custom-oracles)
* [Starsmith Compendiums for Ironsworn: Starforged](https://foundryvtt.com/packages/starsmith-expanded-oracles)
* [Ironsmith Expanded Oracles for Ironsworn](https://foundryvtt.com/packages/ironsmith-expanded-oracles)
* [Augmented Reality Cyberpunk City Kit](https://foundryvtt.com/packages/augmented-reality-foundry)
* [Token Note Hover](https://github.com/jendave/token-note-hover)
* [Token Action HUD Ironsworn](https://foundryvtt.com/packages/token-action-hud-ironsworn)
* [VOID 1680 AM for FoundryVTT](https://foundryvtt.com/packages/void-1680-am)
* [Ancient Wonders](https://foundryvtt.com/packages/ancient-wonders)
* [Starforged Adventures](https://foundryvtt.com/packages/rise-and-shining-star)
* [Roll Table Importer](https://foundryvtt.com/packages/roll-table-importer)
* [Ironsworn Impacts](https://foundryvtt.com/packages/ironsworn-impacts)

### [Itch.io](https://jendave.itch.io/) Resources

* [The City on the Breeze - Cyberpunk-inspired Oracle arrays](https://jendave.itch.io/the-city-on-the-breeze)
* [I'll Be Home for Life Day! - Star Wars Life Day Oracle](https://jendave.itch.io/ill-be-home-for-life-day)
* [Critical Success Oracles](https://jendave.itch.io/critical-success-oracles)
* [I Owe My Soul to the Company Planet Oracles](https://jendave.itch.io/i-owe-my-soul-to-the-company-planet)
* [Creature Rank Generator](https://jendave.itch.io/creature-rank-generator)
