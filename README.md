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
python -m gigi shoot --location hotel-lobby --outfit black-blazer --n 4

# 4. Correct facial details on the best shot.
python -m gigi refine shoots/<folder>/flux31-0.png --out approved1.png

# 5. Lock approved shots in as the master face. Later shoots start from the corrected face.
python -m gigi master approved1.png approved2.png approved3.png
```

`plan` and `refine --dry-run` print the exact fal request without running it or spending anything.

## Reading the scores

`judge` and `score` print two numbers:

- **likeness**: face-recognition similarity to the registered references. It only compares with the references,
  so if they contain a flaw, removing that flaw lowers the score. Below 0.50 is treated as a different person.
- **texture**: fine detail on the cheeks. Low means airbrushed. High can also mean noise, so look at the picture.

Neither number replaces looking at the face at full size.

## Engines

| Engine | Use |
| --- | --- |
| `flux31` | Default. FLUX 3.1 edit from references. |
| `klein` | Cheap drafts. Tends to copy the reference pose and smooth the skin. |
| `kontext`, `nano` | Kept for comparison. |
| `lora`, `lora-ref` | A LoRA trained with `dataset` and `train`. Needs real photos to be worth using. |

## AI label

Finished JPEGs keep the standard IPTC "AI-generated" metadata tag that fal's originals carry. It is invisible in the
picture; social platforms may use it to add their own label.

## Privacy

`refs/`, `shoots/` and `edits/` are git-ignored. Do not commit personal photos. Files uploaded to fal get public,
unlisted URLs.
