# Photo studio app

A private page for choosing looks and keeping the results. It saves photo requests; Claude makes them from the chat
with the `shoot --touch-up` stack: photo, close-up pass, camera finish.

The page cannot make photos itself. fal's connector returns pictures only as links (it ignores `sync_mode`),
and an artifact page may not load files from other sites.

- `index.html`: screens and prompts
- `photo.js`: face finding, blending and camera finish in the browser (a port of `gigi/detail.py` and `gigi/finish.py`)
- `touchup.js`: runs `photo.js` on files, from the command line
- `skin.py`: takes the shine off a face and keeps its features, from the command line
- `models/`: face models, not in git. Fetch them with
  `npm pack @vladmandic/face-api@1.7.15` and copy `tiny_face_detector_model*`, `face_landmark_68_model*`
  and `face_recognition_model*` from its `model/` folder

It is published as a private Claude artifact with the `mcp` (Fal: `upload_file` only, for a new face photo),
`assets`, `db` and `downloads` capabilities. The face and look live in its database at `settings/face`
(`faces` and `figures` are fal URLs, `asset` is the stored picture, `look` is text), never in these files.
Keep her own photos in `faces`: with only generated ones, each round drifts further from her.

## Making saved requests

For each `shots/<id>` with `status: "asked"`, after agreeing the cost (about $0.28 a photo):

1. Run `google/nano-banana-3/edit` with its `prompt`, `refs` as `image_urls`, `size` as `aspect_ratio`,
   `resolution: 4K`, `thinking_level: high`, `output_format: jpeg`. Download the result.
2. `node app/touchup.js crop <photo> <crop.jpg>`, and upload the crop to fal.
3. Run `openai/gpt-image-2.6/sunburst/edit` with `closeup` as the prompt and crop, `faces` as `image_urls`,
   at 1600x2000, `quality: high`, JPEG.
4. `node app/touchup.js blend <photo> <closeup> <blended.jpg> <own face photo>`, which prints the face match.
5. `python app/skin.py <photo> <blended.jpg> <final.jpg>`. With `-` for the blended photo it skips steps 2 to 4
   and only calms the shine, which is free.
6. Upload photo and final as assets, then update the document: `base`, `final` (asset ids), `match`, `spent`, `status: "done"`.
   If it cannot be made, set `status: "failed"` and a plain `error`.
