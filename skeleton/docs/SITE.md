# Textbook site

`docs/` holds a static read-along copy of every built lesson and case: plain HTML and one CSS file, no scripts, no network, relative links only (works under a repository sub-path).

Rebuild after changing a pack: `npm run build-site` (runs `node skeleton/tools/build-site.mjs`, optional `--out <folder>`). `npm test` checks that every built unit has a page, links resolve, and files are UTF-8 without a BOM and use LF.

Publish: once the repository is public, set Settings > Pages > Build and deployment > Source "Deploy from a branch", branch `main`, folder `/docs`. The site is then served at `https://<user>.github.io/<repo>/`. Nothing is enabled by this repository.
