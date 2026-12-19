# Arnold Classic Gym website

Open `index.html` in a browser or serve this folder with any static web host.

Business details are in `config.js`:

- `whatsappNumber` is Babu's booking number with country code and digits only.
- `mapUrl` is the Google Maps destination for the location button.
- `photosUrl` opens the gym's photo gallery on Google Maps.
- `prices` controls the monthly, quarterly, and yearly labels. They currently say “Ask for price” until actual rates are available.
- `services` controls the eight labels, descriptions, and images in the training wheel.

The booking form validates the visitor's name and phone number, then opens WhatsApp with a prepared message to Babu. The visitor must press **Send** in WhatsApp. Automatic delivery without that step needs a WhatsApp Business API integration and a server with its credentials.

The photographs in `assets/` are illustrative images. Replace them with real photos of the gym or Babu when available.
The page links to the real Google Maps photo gallery; it does not copy contributor photos into the website.

The training wheel has a distinct illustrative image for each service. It can be dragged, scrolled, selected by label, controlled with arrow buttons, or used with keyboard arrow keys. Choosing a service fills the booking form's training interest field.

Section text fades and rises into view once as visitors scroll. This effect is disabled when reduced motion is preferred.

The two transformation MP4s are looping visual concepts made with fictional models, not real member results. They pause outside the viewport and respect reduced motion settings. The source stills and a reproducible renderer are in `assets/transformations/` and `scripts/build_transformations.py`.

## Preview deployment

Run `python scripts/build_site.py`, then drag the `dist` folder to [Netlify Drop](https://app.netlify.com/drop). This site is static and needs no build command. After later edits, run the script again before uploading `dist`.

Before making the website the gym's official public site, add the exact membership prices and opening hours, confirm the eight listed services, decide whether to display the fictional transformation animations, and test WhatsApp booking and Google Maps on a phone.
