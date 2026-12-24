"""Location, outfit and camera presets. Add your own freely."""

LOCATIONS = {
    "cafe-street": "standing on a city sidewalk outside a cafe in the late morning, parked cars and pedestrians out of focus behind her, open shade with soft daylight",
    "home-kitchen": "leaning on a kitchen island at home, morning window light from the left, a coffee mug and a laptop on the counter, slightly cluttered lived-in background",
    "rooftop-golden": "on a rooftop terrace at golden hour, city skyline behind her, low warm sun from the side, light wind",
    "beach-walk": "walking along the waterline of a beach in the afternoon, wet sand, small waves, harsh overhead sun with real shadows under the chin",
    "hotel-lobby": "sitting in a hotel lobby armchair in the evening, warm practical lamps, marble floor, mixed tungsten light",
    "car-selfie": "sitting in the driver seat of a parked car in daylight, phone held at arm's length, sunlight through the windshield, seat belt on",
    "gym": "in a gym between sets, mirrors and weight racks behind her, flat overhead fluorescent light",
    "office": "at a desk in a law office with bookshelves and a window behind her, overcast daylight mixed with ceiling lights",
    "restaurant-night": "seated at a restaurant table at night, candle and low pendant light, other diners blurred behind her",
    "boutique-street": "on a quiet tree-lined shopping street with boutiques, soft open shade, passers-by far behind her",
    "rooftop-dusk": "at a rooftop lounge just after sunset, soft blue-hour sky and blurred string lights, even dusk light, no flash",
    "airport": "walking through an airport terminal pulling a carry-on suitcase, big windows, flat bright daylight",
}

OUTFITS = {
    "white-shirt-jeans": "a slightly oversized white cotton button-up shirt with rolled sleeves, straight-leg blue jeans, small gold hoop earrings",
    "black-blazer": "a tailored black blazer over a white tee, black trousers, a thin gold necklace",
    "knit-sweater": "a cream chunky knit sweater and light-wash jeans, hair down",
    "athleisure": "a matching sage green sports bra and high-waisted leggings, hair in a high ponytail, no jewelry",
    "summer-dress": "a white linen midi sundress with thin straps, tan leather sandals",
    "bikini-coverup": "a black one-piece swimsuit under an open white linen shirt, sunglasses pushed up on her head",
    "evening-dress": "a fitted black satin slip dress, strappy heels, drop earrings",
    "trench": "a beige trench coat over a black turtleneck and jeans, sunglasses",
    "street-luxe": "a cream tailored blazer over a champagne satin midi slip dress, pointed nude patent stiletto pumps with red soles, a small quilted shoulder bag, gold hoop earrings",
    "sequin-night": "a long-sleeve silver sequin mini dress with a high neckline and structured shoulders, metallic strappy high-heel sandals, a crystal clutch, large gold hoop earrings",
    "tuxedo-dress": "a black tailored tuxedo-style blazer dress, black pointed stilettos, large thin gold hoop earrings, a small butterfly pendant",
    "tweed-set": "a fitted ivory tweed cropped jacket with gold buttons and a matching knee-length skirt, black slingback stilettos, a structured black handbag, large gold hoop earrings",
    "navy-suit": "a navy skirt suit with a silk ivory blouse, nude pumps",
}

# The camera block is what stops the model defaulting to a studio render.
CAMERAS = {
    "phone": (
        "Shot on a phone by a friend, unposed and slightly off-centre, deep focus, no flash. "
        "Ordinary snapshot quality: mild sensor noise, slightly blown highlights, natural white balance."
    ),
    "mirrorless": (
        "Shot on a full-frame mirrorless camera with a 35mm lens at f/2.8, natural light only, "
        "unedited RAW look with real dynamic range and slight lens softness at the edges."
    ),
    "flash": (
        "Direct on-camera flash snapshot at night, hard flash shadows on the wall behind her, "
        "slight red-channel warmth, compact-camera look."
    ),
}

# A closed-mouth smile lifts the cheeks, and the models render that as filler.
NEUTRAL = (" Her face is completely at rest: lips relaxed, corners of the mouth level, no smile and no smirk, "
           "cheeks naturally flat.")

POSES = {
    "waist-up": "Framed from the waist up, she looks calmly into the lens." + NEUTRAL,
    "selfie": "A close arm's-length selfie from slightly above, head tilted a little, soft smile, face filling most of the frame.",
    "laughing-away": "Framed chest-up in three-quarter view, she is mid-laugh looking off to the side, teeth showing, eyes slightly squinted.",
    "walking": "Full-body shot mid-stride, she glances toward the camera, hair moving.",
    "seated": "Seated, framed from the knees up, turned slightly to her left, calm neutral expression.",
    "full-length": "Full length, head to toe in frame with the shoes fully visible, weight on one hip." + NEUTRAL,
    "profile": "Chest-up, near-profile view looking out of frame, lips closed, thoughtful.",
    "over-shoulder": "Shot from behind her shoulder as she turns her head back toward the camera, half smile.",
    "close-portrait": "Tight head-and-shoulders portrait, face turned slightly right, direct eye contact." + NEUTRAL,
}

# Kept short on purpose. Long lists of pores, redness and marks pushed the models into
# ageing the face; asking for an ordinary phone photo gives real skin without it.
REALISM = (
    "Looks like a real phone photo taken by a friend: true-to-life colour, natural matte skin texture with fine "
    "pores, a few flyaway hairs, clothes creased from being worn, an ordinary background. No beauty filter, no "
    "studio light, no blush, contour or glossy highlights on the face, no readable signs."
)

MAKEUP = {
    "soft": "Light natural makeup.",
    "glam": "Evening makeup: soft liner and fluffy lashes, matte skin.",
}

IDENTITY_REF = (
    "Keep her exact identity from the reference images: same face shape, eyes, nose, mouth, jaw, skin tone, hair "
    "and figure. Do not redesign her face."
)


def build_prompt(location: str, outfit: str, camera: str = "phone", *, pose: str = "waist-up",
                 look: str = "", makeup: str = "soft", trigger: str | None = None, extra: str = "") -> str:
    """look: the person's own signature styling (hair, makeup), kept constant across shoots."""
    loc = LOCATIONS.get(location, location)
    fit = OUTFITS.get(outfit, outfit)
    cam = CAMERAS.get(camera, camera)
    pos = POSES.get(pose, pose)
    who = f"{trigger}, a woman" if trigger else "the woman from the reference images"
    subject = f"A candid photograph of {who}, {loc}. She is wearing {fit}. {pos}"
    ident = "" if trigger else IDENTITY_REF
    return " ".join(x for x in (subject, ident, look, MAKEUP.get(makeup, makeup), cam, REALISM, extra) if x)
