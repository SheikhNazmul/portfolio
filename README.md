# Sheikh Nazmul Islam — Forward Deployed Engineer

Personal portfolio, rebuilt around forward deployed engineering: embedding with the people who do the work, then building, shipping and running the AI systems that take it off their hands. Plain HTML, CSS and JavaScript, no build step. Open `index.html` or publish the folder as a static site.

## Sections
- **Hero**: a console that types out the FDE loop, live Dhaka clock, 3D point-cloud backdrop.
- **The role**: what an FDE is, and an interactive five-step loop (Embed, Map, Build, Ship, Operate) with examples from real projects.
- **Case studies** (one full section each):
  - **FiberOps**: multi-tenant ISP platform with a Bangla AI support agent (private repo).
  - **Jobab**: AI sales assistant for social-commerce shops.
  - **Airline Ticket Intelligence**: four explainable ML services for airline ticketing.
  Each has the field problem, constraints, an animated sample chat, a system map you can hover, what was built, engineering decisions and an honest status.
- **More field work**: Kisti Apa, WhatsApp human handoff.
- **The lab**: earlier ML/AI builds with demos.
- **Field rules**, **Deployment stack** (isometric 3D layers), **About** with timeline, **Contact**.

## Files
- `scene.js`: WebGL point cloud behind the page. Neural network in the hero, embedding swirl in the middle, globe with Dhaka lit at Contact. Still frame under reduced motion; gradient fallback without WebGL.
- `script.js`: nav, console typing, FDE loop, chat playback, system-map packets, chart bars, isometric stack, tilt, copy email.
- `styles.css`: field-console theme, Instrument Serif + Geist + Geist Mono.
- `assets/sheikh-nazmul-cv.pdf`: downloadable CV.

## Honesty notes
- Chats are sample conversations. The FiberOps chat uses the agent's demo data; the airline exchange uses the request and response shown in that project's README.
- Airline metrics come from `metrics.json` in that repository and are on synthetic data, as the page says.
- No client names, prices or invented metrics.
- The photo is the public GitHub avatar; replace `https://avatars.githubusercontent.com/u/244102160?v=4` in `index.html` to change it.
