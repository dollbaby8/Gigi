# Gigi

Puts one real person (with their consent) into new locations and outfits, keeping their face consistent.
Generation runs on [fal](https://fal.ai); scoring and finishing run locally.

## Setup

```bash
pip install -r requirements.txt
export FAL_KEY=...        # a current key from the fal dashboard
```

## Workflow

```bash
# 1. Register reference photos. Unfiltered camera photos in varied light work best.
python -m gigi prep photo1.jpg photo2.jpg photo3.jpg

# 2. Describe the face, and list what the generator keeps getting wrong.
python -m gigi look  "25 years old, slim flat cheeks, very dark brown eyes, slim soft brows..."
python -m gigi fixes "1) Cheeks: no filler volume. 2) Lashes: short, gradually longer outward..."

# 3. Shoot. Presets are in gigi/scenes.py; free text works for every option.
#    --touch-up adds the second layer: every shot also gets a close-up lash and skin pass.
python -m gigi shoot --location boutique-street --outfit street-luxe --pose full-length --n 2 --touch-up

# 4. Or touch up one shot, with a lash map or lip shade as the guide.
python -m gigi refine shoots/<folder>/gpt-0.png --guide lash-map.jpg --out approved1.png

# 5. Lock approved shots in as the master face. Later shoots start from the corrected face.
python -m gigi master approved1.png approved2.png approved3.png
```

`plan` and `refine --dry-run` print the exact fal request without running it or spending anything.

## Reading the scores

`judge` and `score` print three numbers:

- **likeness**: face-recognition similarity to the registered references. It only compares with the references,
  so if they contain a flaw, removing that flaw lowers the score. Below 0.50 is treated as a different person.
- **texture**: fine detail on the cheeks. Low means airbrushed. High can also mean noise, so look at the picture.
- **age**: apparent age, estimated by the same model. It reads high on made-up faces, so compare shots with each
  other instead of trusting the number.

No number replaces looking at the face at full size.

## Engines

| Engine | Use |
| --- | --- |
| `gpt` | Default. GPT Image 2.6 Sunburst, about $0.10 a shot plus $0.10 for the touch-up. Best likeness and most photo-like of four models on the same brief. |
| `nano3` | Nano Banana 3 edit at 4K, about $0.15 a shot. |
| `muse` | Muse Image 2 edit, about $0.01 a shot. Good for testing ideas. |
| `flux31` | FLUX 3.1 edit from references. |
| `klein` | Cheap drafts. Tends to copy the reference pose and smooth the skin. |
| `kontext`, `nano` | Kept for comparison. |
| `lora`, `lora-ref` | A LoRA trained with `dataset` and `train`. Needs real photos to be worth using. |

## What makes a shot look older or fake

- The first reference sets the look. Lead with a photo in soft light and light makeup, not a glam close-up.
- A closed-mouth smile or smirk lifts the cheeks and reads as filler. The default poses use a face at rest.
- One good reference beats several mixed ones. Adding glam shots brings back heavy lashes and contour.
- Flash and evening glam bring back shiny cheeks. Daylight, open shade and lamps hold up best.
- Upscalers sharpen lines, add years and outline arms, so the tool never uses one. The touch-up edits an enlarged crop of the head and blends the face back in, which is where the lash and pore detail comes from.

## AI label

Finished JPEGs keep the standard IPTC "AI-generated" metadata tag that fal's originals carry. It is invisible in the
picture; social platforms may use it to add their own label.

## Privacy

`refs/`, `shoots/` and `edits/` are git-ignored. Do not commit personal photos. Files uploaded to fal get public,
unlisted URLs.
