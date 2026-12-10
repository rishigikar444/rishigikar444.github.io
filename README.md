# Rushikesh Gaikar · Research and engineering portfolio

This static site includes the project archive, research and internship timeline, peer-reviewed papers, education, and professional contact links. The interactive cover compares an original render with a copy resampled to 48 pixels wide. The volume illustration is a geometric schematic. All fonts and illustrations are served locally.

## Preview

Run `python3 -m http.server 3000` from this folder and open `http://localhost:3000/`. The site requires no build step or package installation.

## Publish on GitHub Pages

1. Copy this folder’s contents to the root of `rishigikar444/rishigikar444.github.io` on the `main` branch. Include `.nojekyll`, `index.html`, and `assets/`.
2. In the repository, open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, **main**, and **/(root)**. Save.
3. After the Pages deployment finishes, use **Visit site** to open `https://rishigikar444.github.io/`.

The relative asset URLs also support project sites hosted under a repository subpath.

## Edit the index

The public copy and link destinations are in `index.html`. Each archive entry is an `article.record` with a unique fragment ID. Keep the title in an `h4` inside the summary so the entry appears in search. The four collections are projects, experience, publications, and profile. Their filter links display the section counts. All entries are readable with JavaScript disabled.

`assets/index.js` handles in-page search, deep links, progressive disclosure, and the cover comparison. `assets/style.css` contains the responsive layout. Instrument Serif and DM Sans are included under the SIL Open Font License in `assets/fonts/`.

The optional command `python3 tools/import_github.py rishigikar444` adds a separate listing of public repositories. The manually written project archive already links to relevant repositories. Keep manually edited entries outside the import comments.
