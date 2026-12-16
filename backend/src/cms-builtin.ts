// Keys of the website's built-in items (src/lib/cms-defaults.ts). They are stored only once
// edited, so a plain create must not claim them. test/cms-builtin.test.ts keeps this in sync.
export const builtInKeys: Record<string, readonly string[]> = {
  SERVICE: [
    "detail-wash",
    "interior-detailing",
    "paint-correction",
    "ceramic-coating",
    "paint-protection-film-ppf",
    "window-tint",
    "engine-bay-detailing",
    "headlight-restoration",
    "glass-water-spot-removal",
    "underbody-coating-protection",
  ],
  NEWS: [
    "ceramic-coating-maintenance-guide",
    "ppf-vs-ceramic-coating",
    "window-tint-aftercare-guide",
    "seattle-wet-weather-car-care",
    "why-detailing-preparation-matters",
    "seasonal-vehicle-protection-special",
  ],
  PROJECT: [
    "du-an-1",
    "du-an-2",
    "du-an-3",
    "du-an-4",
    "du-an-5",
    "du-an-6",
  ],
};
