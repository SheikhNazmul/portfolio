# Sheikh Nazmul — 3D portfolio

Single-page portfolio with a live 3D backdrop, built with plain HTML, CSS and JavaScript (no build step, no dependencies). Open `index.html` locally or publish this directory as a static site.

## How it works
- `scene.js`: a WebGL point cloud fixed behind the page. It draws a 3D neural network in the hero, morphs into an embedding swirl as you scroll, and becomes a globe with Dhaka lit up at the contact section. It follows the mouse, and it shows a single still frame when the visitor prefers reduced motion. If WebGL is unavailable the page falls back to a gradient background.
- `script.js`: mobile menu, active-section nav, 3D tilt on project cards, the draggable 3D skills sphere, and contact-form status.
- `styles.css`: midnight-blue theme, Unbounded + IBM Plex Sans.
- `about.html` now redirects to the About section on the home page.


## Pages
- index.html: hero, featured work, about teaser, contact form
- about.html: biography, portrait, capabilities, education and experience
- assets/sheikh-nazmul-cv.pdf: downloadable CV

The contact form validates required fields and opens the visitor's default email application via mailto. It does not transmit messages to a backend.

The site uses the public GitHub avatar for the photo panels. Replace it with a preferred portrait when available.

Project years follow the latest public GitHub activity reviewed on 19 October 2026. The Expense Tracker repository describes a full-stack personal finance product; no AI capability is claimed. The plant classifier's README does not report accuracy metrics.

Contact email was taken from the supplied CV. For publication, verify that you want the address and downloadable CV public.


## Portfolio updates
- Added Diabetes Prediction with its documented Hugging Face demo and repository. The project README describes an XGBoost model, saved scaler, and eight input features; it does not document a Render deployment.
- Added the Expense Tracker Render API base URL and Swagger docs URL from that repository README.


