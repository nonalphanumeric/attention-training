# Attention Training

Attention training technique (ATT) as an installable web app: 126 sounds in 15 themes, 34 presets (including The Unknown, Zen garden, Primitive forest, Dark spaceship and Zone X), sounds placed in space around you, with spoken cues.

**App:** https://nonalphanumeric.github.io/attention-training/

## Install on iPhone
Open the address in Safari, tap Share, then "Add to Home Screen".
Each sound is stored on the phone the first time it plays, so a preset you have used once works offline.

## Windows desktop app
The source is in `desktop/` (Electron). It packages the page and every sound, so it works fully offline.
To build the installer: `cd desktop && npm install && npm run dist`; it lands in `desktop/dist/`. Raise `version` in `desktop/package.json` for each new release.
Bundled fonts (IM Fell English, Spectral) are under the SIL Open Font License.

Recording credits are in the app, under Options.
