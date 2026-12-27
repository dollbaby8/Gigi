# Photo studio app

A single page that runs the `shoot --touch-up` stack inside Claude: photo, face pass, camera finish.
It talks to fal through the viewer's own Fal connector, so it needs no key.

- `index.html`: screens, prompts, and the fal calls
- `photo.js`: face finding, blending and camera finish in the browser (a port of `gigi/detail.py` and `gigi/finish.py`)
- `models/`: face models, not in git. Fetch them with
  `npm pack @vladmandic/face-api@1.7.15` and copy `tiny_face_detector_model*`, `face_landmark_68_model*`
  and `face_recognition_model*` from its `model/` folder

It is published as a private Claude artifact with the `mcp` (Fal: `submit_jobs`, `wait_for_jobs`, `upload_file`),
`assets`, `db` and `downloads` capabilities. The locked face and look live in its database at `settings/face`
(`face`, `body` and `lashes` are fal URLs, `asset` is the stored picture, `look` is text), never in these files.
