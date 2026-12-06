# Jeevan Kumar Gochhayat · Card

A business card that is also a website: **https://zetaone.github.io/Jeevan-Kumar-Gochhayat-Business-Card/**

Same family as [NLD-Computational-Neuroscience](https://zetaone.github.io/NLD-Computational-Neuroscience/):
Instrument Serif / Newsreader / JetBrains Mono, dark paper, gold ink, bracketed mono labels.

## What it does
- **3D card**: tilt follows the mouse; drag to turn it; click, `F`, `←` / `→`, `Enter` or `Space` flips it.
  `…/#back` opens it on the links side.
- **Back of the card**: GitHub, ResearchGate and Books links, plus a QR code of this page.
- **Save contact**: downloads `jkg.vcf`, so phones can add the contact in one tap.
- **Share link**: uses the phone's share sheet, or copies the link on desktop.
- **Print-ready card**: `assets/jkg-card.pdf`, 85 × 55 mm, front + back, links clickable.
  Printing the page (Ctrl/Cmd + P) gives the same two faces.
- **Flow field** behind the card: particles following the van der Pol oscillator, the same system as the logo.
- **Ticker** of research interests; clicking one pulls the matching book off the **Work** shelf.
- Keyboard: `C` card · `W` work · `A` about. Respects *reduce motion*. No build step, no frameworks.

## The logo
`assets/logo.svg`: a van der Pol trajectory spiralling onto its limit cycle; the dot is the phase point.
It is computed, not drawn: see `tools/build_assets.py`.

## Editing
- Text on the card and page: `index.html`.
- Contact data for the vCard and QR code: `tools/card.json`, then regenerate:
  ```
  pip install qrcode cairosvg
  python3 tools/build_assets.py
  ```
- To add an email: put it in `tools/card.json` (for the vCard) and uncomment the Email line on the card back in `index.html`.
- After changing the card, regenerate the PDF: open the page in Chrome → Print → Save as PDF
  (paper size is set by the page to 85 × 55 mm, margins none), save as `assets/jkg-card.pdf`.

## Hosting
GitHub → **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**.

Made by JKG + Claude.
