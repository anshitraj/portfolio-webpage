# The cartoon model

Blender 5.3 builds the figure that rides the slide from code (no `.blend` file), then `pack.py` turns the frames into the pictures `components/site/Route.tsx` plays. Run from this folder, one Blender at a time. An RTX 3050 Ti needs about seven minutes for everything.

```bash
mkdir -p frames
blender -b --factory-startup -P pose.py -- "$PWD/frames/s" slide 28 "$(seq -s, 0 7.5 352.5)"
blender -b --factory-startup -P pose.py -- "$PWD/frames/n" nap 28 "$(python -c "print(','.join(f'{k / 15:.4f}' for k in range(16)))")"
blender -b --factory-startup -P pose.py -- "$PWD/frames/j" jump 40 18
python pack.py frames ../../public/figure 66
```

- `head.py`: face, short beard, loose hair, black specs. Change the look here.
- `pose.py`: sitting on the slide with both arms up, then from sitting to asleep, and the jump into the foam pit.
- `body.py`: cloth, shoes and materials for the purple kurta, which `pose.py` reads. On its own it renders the figure standing.
- `kit.py`: shapes, materials, camera.

`pack.py` needs `numpy` and `pillow`. If the frame size, count or seat position changes, update `RIDER` in `components/site/slide.ts`; a test compares it with the files.
