# Jeevan Kumar Gochhayat · Card

A business card that is also a website: **https://zetaone.github.io/Jeevan-Kumar-Gochhayat-Business-Card/**

Page style: Instrument Serif / Newsreader / JetBrains Mono, dark paper, gold ink, bracketed mono labels.

## What it does
- **3D card**: tilt follows the mouse; drag to turn it; click, `F`, `←` / `→`, `Enter` or `Space` flips it.
  `…/#back` opens it on the links side.
- **The card** follows Jeevan's Canva design (3.5 × 2 in, navy + coral, Poppins): the coral disc holds the logo,
  the white bar holds the icons. Front: name, email, IISER Pune, GitHub. Back: QR code, GitHub, ResearchGate, ORCID, email.
- **Shiny**: a holographic foil layer and a specular glare follow the pointer; a slow sheen sweeps across when idle.
- **Save contact**: downloads `jkg.vcf`, so phones can add the contact in one tap.
- **Share link**: uses the phone's share sheet, or copies the link on desktop.
- **Print-ready card**: `assets/jkg-card.pdf`, 3.5 × 2 in, front + back, vector, links clickable.
  Printing the page (Ctrl/Cmd + P) gives the same two faces.
- **Odour plumes** behind the card: puffs released intermittently from two sources, carried by the wind, meandering and
  spreading downstream. Moving the pointer over the stage releases puffs of your own.
- **Work**: a hand of four repository cards (PaperGnome, XPPAUT-Web, pyauto-xpp, Over-The-Leaf) that tilt and shine;
  each opens the project's website (PaperGnome, which has none, opens its repository).
- **Ticker** of research interests in olfaction.
- Keyboard: `C` card · `W` work · `A` about. Respects *reduce motion*. No build step, no frameworks.

## The logo
`assets/logo.svg`: an insect antennal lobe. The filled glomeruli are the combinatorial code of an odour mixture,
the brightest three the strongest responses; the antenna enters from the top left with odour molecules at its tip.
It is computed, not drawn: see `tools/build_assets.py` (`logo-navy.svg` is the variant on the card's coral disc).

## Editing
- Text on the card and page: `index.html`.
- Contact data for the vCard and QR code: `tools/card.json`, then regenerate:
  ```
  pip install qrcode cairosvg
  python3 tools/build_assets.py
  ```
- After changing the card, regenerate the PDF: open the page in Chrome → Print → Save as PDF
  (paper size is set by the page to 3.5 × 2 in, margins none, background graphics on), save as `assets/jkg-card.pdf`.

## Hosting
GitHub → **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**.

Made by JKG + Claude.
