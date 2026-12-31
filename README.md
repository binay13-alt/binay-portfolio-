# Binay Sharma: The Journey of Excellence
## Run
Open the folder in VS Code and use Live Server, or run `python -m http.server 8000` and visit http://localhost:8000. No install or build step.
## Replace assets
- Photos: copy the seven originals into `assets/images/originals/` (filenames in PUT_PHOTOS_HERE.txt).
- Gallery: put files in `assets/images/gallery/`, then set `src` and `year` in the `gallery` list in `js/main.js`.
- Social image: add `assets/images/social.jpg`; set the real canonical URL.
- Sound: synthesized in `js/main.js` (`tone`, `fx`). To use recordings, replace those calls with `Audio` playback.
- Video: none yet. Add a muted `<video>` with a poster to a section.
## To confirm
- Company gift authorization (then set `giftConfirmed:true`).
- Awards (Employee of the Month, Best Team Leader, Best Supervisor, Best Support Performer): not published.
- June 2024 start date; company size; AFI photo and medal records; BCA institution.
- Permission to publish company details.
## Not yet built
Video backgrounds, GSAP/3D effects, per-category volume, responsive AVIF/WebP images.
## Testing
JavaScript syntax and in-page links checked. Not tested in a browser: layouts, audio, gallery, 4K, console and performance.
