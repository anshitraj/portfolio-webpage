# The hero portrait

A cartoon painted from a selfie, on this machine. The photo is not in the repo and is not sent anywhere.

```bash
mkdir -p work
python paint.py /path/to/selfie.webp work
python features.py work
node shirt.mjs work
node bake.mjs work ../../public/figure
```

- `paint.py`: cuts the head and body out of the plain wall, then repaints skin, hair, beard and shirt in flat tones. The outlines in it (`SPECS`, `FACE`, `NECK`) are traced from one 720 x 1280 photo, so a new photo needs new ones.
- `features.py`: brows and the skin around the eyes. The page covers the eyes with black specs, so it does not use the eye shapes this prints.
- `shirt.mjs`: keeps the painted neck and draws the shirt over it, with its collar and diamond weave. The shirt in the photo came out as noise.
- `bake.mjs`: writes `portrait-head.webp` and `portrait-body.webp`.

Needs `numpy`, `opencv-python` and the `sharp` that Next.js installs.
