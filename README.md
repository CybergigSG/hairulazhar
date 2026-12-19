# Hairul Azhar — Portfolio

Static portfolio site. Open `index.html` directly, or deploy the whole folder (`index.html` + `assets/`) to any static host (EdgeOne Pages, Netlify, GitHub Pages).

- `assets/img/` — product screenshots and live captures of client sites
- `assets/video/` — KatalockAi-generated showreel (compressed H.264, 720p)
- `resume.html` · résumé, styled by `resume.css`; `assets/Hairul_Azhar_Resume.pdf` is printed from it (Chromium, A4, footer with page numbers)
- `assets/img/signature.svg` (light ink), `signature-navy.svg` (for white backgrounds), `favicon.svg` — personal signature logo

## Redesign, 19 December 2026

The portfolio now uses the book-cover palette shared with the author site (ink #17120d, cream #f7f1dd, orange #fc7a1a; Inter Tight, Fraunces italic, Inter), with animated colour blocks (contour lines, drifting light, node networks) that pause off screen and respect reduced motion.

- Nine sections: hero with the live launch video, proof stats, a video wall, KatalockAi (tabs for the platform, K-Computer, voice agents and Chrome), built and shipped (client builds, the Outliers review, the farm report, A.i.Shah, AIM OS), research and HACE Lab, the Academy, IBTISAM, books with the footprint dashboard, globe and institution list, experience, and a contact form (Web3Forms).
- `assets/data/institutions.js` holds the 24 institutions used by the globe, directory and bars (same data as the author site).
- `assets/video/books-brag.mp4` is the corrected trailer ending on 24 organisations in 13 countries.
- Globe textures live in `assets/img/` (earth-blue-marble.jpg, earth-topology.png, night-sky.jpg); globe.gl 2.32.0 loads from jsDelivr.
