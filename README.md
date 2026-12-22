# Consultation des notes

Static site (GitHub Pages) where students enter their **CIN** and **CNE** to see their grades.

## Files
| File | Role |
|---|---|
| `index.html` | Student page (the link you send) |
| `admin.html` | Teacher page: converts your Excel file into `data.json` |
| `data.json` | Encrypted grades (demo data at first: replace it) |
| `shared.js`, `style.css` | Shared code / styles |
| `exemple.csv` | Example of the expected columns |

## Privacy
`data.json` is public on GitHub Pages, so each student's record is **encrypted with their own CIN + CNE**
(PBKDF2-SHA256, 100 000 iterations → AES-GCM). The file contains no names, CIN, CNE or grades in clear text.
**Never upload your Excel file to the repository.**

## Updating grades
1. Open `https://<user>.github.io/<repo>/admin.html` (or open `admin.html` locally).
2. Choose your Excel file. Check the CIN / CNE / Nom columns and tick the grade columns.
3. Click **Générer** → `data.json` is downloaded. Test a student in step 5.
4. On GitHub: **Add file → Upload files** → drop the new `data.json` (it replaces the old one) → Commit.
5. Wait 1–2 minutes and the site is updated.

## First deployment
1. Create a new repository on github.com (it can be public).
2. **Add file → Upload files** → upload everything in this folder **except** `exemple.csv` if you prefer.
3. **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save**.
4. Your link: `https://<user>.github.io/<repo>/`

`data.json` starts empty: students see "Les notes ne sont pas encore publiées" until you upload your first generated file.
