Earth and Space 2: Expedition Quest

Open index.html in a browser, or use a local static server from this folder:

python3 -m http.server 4173

Then visit:

http://127.0.0.1:4173/

Notes:
- The app is a static prototype with login branching, a controllable village, pirate ship voyage, island missions, simulations, maps, a PDF/Canva learning library, AI guide panel, and teacher dashboard.
- Student login hides teacher-only dashboard navigation. Teacher login opens analytics.
- The 8 Canva lesson links are listed under Learning Materials in the Library.
- The AI guide is a local rule-based assistant seeded from the reviewer topics and glossary; it does not call an external AI API.
- Factual geography uses OpenStreetMap through Leaflet when online.
- PHIVOLCS links are provided for live earthquake, fault, and volcano checks because those datasets change frequently.
- Red dots on the Philippine mission map represent selected historical Philippine earthquakes for learning context.
- Uploaded PDFs are stored only in the current browser session.
