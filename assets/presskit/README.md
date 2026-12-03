# Screen Estate presskit

Original artwork and background for stories, references, and introductions to Screen Estate.

## Contents

- `MISSION.md`: English mission and a short editorial note about signed listings.
- `README.md`: this guide.
- `screen-estate-dark.svg`: complete wordmark for light backgrounds.
- `screen-estate-light.svg`: complete wordmark for dark backgrounds.

## Using the artwork

Keep the original proportions and the full wordmark. Leave breathing room around the artwork and choose the ink that contrasts with your background.

Both SVGs are vector artwork sized 620 x 120. No font files are needed or included.

## Sources and regeneration

In the theme repository, the original SVGs live at `assets/images/screen-estate-dark.svg` and `assets/images/screen-estate-light.svg`. The documents live at `assets/presskit/MISSION.md` and `assets/presskit/README.md`.

Run `npm run generate:presskit` intentionally after changing these sources. It creates `assets/presskit/screen-estate-presskit.zip`, copying the source files without modifying the artwork. Theme packaging also regenerates this archive; development startup does not. Archive timestamps are fixed for reproducible output.

Page copy lives in `presskit.hbs` and its matching preview renderer, `src/presskit.ts`. Keep their English text in sync with `MISSION.md` when editing the mission. The preview renderer uses the existing translation hook so translations can be added to the main locale dictionaries later.

https://screenestate.com/presskit/
