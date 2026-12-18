/**
 * Midjourney credits for the AI photos on the case studies, by asset id
 * (Ben Dec 18: a star on each AI image; hover for the credit, Expand for
 * the full prompt). Prompts are copied word for word from the Midjourney
 * job pages. Sheet: project files portfolio-ai-tagging/midjourney-prompts.md.
 * Ben Dec 18: Expand opens a modal with the prompt and version notes.
 */
export type AiPrompt = {
  title: string;
  model: string;
  prompt: string;
  /** Version notes, first to last: what changed and with what. An
   *  edit step carries its Midjourney edit instruction. */
  versions: { what: string; tool: string; prompt?: string }[];
};

export const AI_CREDITS: Record<string, AiPrompt[]> = {
  "soccer-fours/concept-photo": [
    {
      title: "One dribbler",
      model: "Midjourney V9",
      prompt:
        "side-on ground level direct flash photo at night, one woman dribbling a brand-new modern Nike match ball, white with volt yellow and black swoosh graphics and molded grooves, at speed across dark artificial turf with no field lines, cropped below the knees, cleats and ball on the right of the frame, slow shutter motion blur streaks trailing behind her, crisp flash-frozen ball, the lower left of the frame is calm empty near-black turf, warm skin, soccer socks, gritty 35mm film grain, candid --no neon glow, text, field markings, crowd, other players, old worn ball, classic black and white pentagon ball --ar 16:9 --raw --sref https://s.mj.run/YQgGqyUXpC4 --stylize 50 --v 9.0",
      versions: [
        {
          what: "Generated, image 2 of 4",
          tool: "Midjourney V9",
        },
        {
          what: "Upscaled to 4K",
          tool: "Midjourney",
        },
        {
          what: "Nike swooshes retouched",
          tool: "By hand",
        },
      ],
    },
  ],
  "soccer-fours/color": [
    {
      title: "Four players in bibs",
      model: "Midjourney V9",
      prompt:
        "candid night photograph with harsh direct on-camera flash, from slightly above head height, four friends playing pickup soccer in a loose diamond on green turf, all facing the camera side, a tall Latina woman in the center dribbling the ball, an East Asian man, a Filipino man and a Mexican-American man around her, all four wear the SAME identical matte polyester mesh training bibs with visible small mesh holes, one in volt green, one orange, one lilac, one cobalt blue, plain with no logos, over black t-shirts, shorts and cleats, black night sky, floodlight flare, dragged shutter giving slight motion blur on limbs and ball, warm saturated film color, 35mm grain, exciting real moment --no text, watermark, field lines, crowd, shiny satin, logos, extra balls --ar 16:9 --raw --v 9.0",
      versions: [
        {
          what: "Generated, image 1 of 4",
          tool: "Midjourney V9",
        },
        {
          what: "Bibs softened, S4 patches and color swatches added",
          tool: "By hand",
        },
      ],
    },
  ],
  "soccer-fours/house-rules": [
    {
      title: "House Rules flat lay",
      model: "Midjourney V9",
      prompt:
        "top-down overhead flash photograph at night of a calm flat lay on dark green artificial turf, a blank white A3 paper poster lying flat in the exact center of the frame, a black matte capsule-shaped pill bluetooth speaker with perforated grille lying above the poster, a black smartphone lying face up beside the poster, a few loosely crumpled plain mesh training bibs in orange, volt green, lilac and royal blue placed only at the outer edges and corners of the frame, plenty of open dark turf around the poster, minimal and uncluttered, direct on-camera flash with soft falloff into dark corners, editorial still life, unbranded --no text, logos, ball, people, shoes, cones --ar 16:9 --v 9.0",
      versions: [
        {
          what: "Generated, image 1 of 4",
          tool: "Midjourney V9",
        },
        {
          what: "Upscaled to 4K",
          tool: "Midjourney",
        },
        {
          what: "House Rules poster, phone screen and speaker graphics added",
          tool: "By hand",
        },
      ],
    },
  ],
  "soccer-fours/closer-loop-poster": [
    {
      title: "Beach Chalet at dusk",
      model: "Midjourney V8.2 edit",
      prompt:
        "Restore this photo as a clean, sharp, high-resolution professional photograph: remove the heavy film grain and noise, crisp cypress silhouettes, clean glowing floodlights, smooth deep blue dusk sky fading to a glowing orange horizon, vivid green turf. Keep the exact same composition, framing, light towers, trees and goals. --ar 16:9 --edit https://s.mj.run/xJXVoi4Mej8 --hd --v 8.2",
      versions: [
        {
          what: "An uploaded photo of the Beach Chalet fields",
          tool: "Original",
        },
        {
          what: "Restored: grain and noise cleaned up, same composition",
          tool: "Midjourney V8.2 edit",
        },
        {
          what: "Upscaled to 4K",
          tool: "Midjourney",
        },
        {
          what: "SOCCER FOURS wordmark added",
          tool: "By hand",
        },
      ],
    },
  ],
  "soccer-fours/stories-4": [
    {
      title: "4v4 Pickup Soccer",
      model: "Midjourney V9",
      prompt:
        "worm's-eye view from the turf: a ball in sharp focus in the foreground, a soccer cleat about to strike it, a player in a cobalt blue bib towering above against a deep blue night sky with floodlights, wide-angle distortion, empty sky in the top half for type, casual co-ed 4v4 pickup soccer in San Francisco, small round-framed pop-up mesh goals, open artificial turf with no field lines, plain mesh bibs over Nike and adidas training kit, soccer cleats, shorts and short sleeves, mixed genders and ethnicities, focus and effort, cinematic 35mm film photograph, deep blacks, cool cast, punchy contrast --no field lines, full-size goals, goalkeeper, sponsor boards, text, watermark, posing, grinning --chaos 15 --ar 9:16 --raw --stylize 150 --v 9.0",
      versions: [
        {
          what: "Generated, image 3 of 4",
          tool: "Midjourney V9",
        },
        {
          what: "Story layout and type added",
          tool: "By hand",
        },
      ],
    },
    {
      title: "No keeper, no score, just vibes",
      model: "Midjourney V9",
      prompt:
        "a woman with arms up celebrating a goal next to a small round-framed pop-up mesh goal, her teammates in lilac bibs running in, opponents in electric cobalt blue bibs walking back smiling, only two bib colours, lilac and cobalt blue, empty dark sky above, candid 35mm documentary sports photograph, casual co-ed 4v4 pickup soccer in San Francisco at blue hour, floodlights on, open artificial turf with no field lines, on-camera flash, deep blacks, cool cast, true skin tones, punchy contrast, plain mesh bibs over Nike and adidas training kit, everyone in soccer cleats, a mix of shorts and short sleeves, mixed genders, ethnicities and body types --ar 9:16 --stylize 75 --v 9 --raw --chaos 8 --no orange, volt, green bibs, yellow, field lines, full-size goals, goalkeeper, hugging, sponsor boards, text, watermark",
      versions: [
        {
          what: "Generated, image 1 of 4",
          tool: "Midjourney V9",
        },
        {
          what: "Cut to one player: other players, cones, a field line and the net removed, goal repainted amber",
          tool: "By hand",
        },
        {
          what: "Story layout and type added",
          tool: "By hand",
        },
      ],
    },
    {
      title: "Everyone's welcome",
      model: "Midjourney V9",
      prompt:
        "candid documentary flash photo at night of four players walking side by side toward the camera across artificial turf after a pickup soccer game, mid-conversation, one wiping sweat: a South Asian woman in a plain volt green mesh training bib, a Black man in a plain orange mesh training bib, a white woman in a plain lilac purple mesh training bib, a Filipino man in a plain cobalt blue mesh training bib, bibs over black t-shirts, blank bibs with no print, fronts of the bibs visible, shorts and soccer cleats, small pop-up goals and floodlights behind, no field lines, direct on-camera flash, 35mm grain --no text, letters, numbers, field markings --ar 4:5 --v 9.0",
      versions: [
        {
          what: "Generated, image 3 of 4",
          tool: "Midjourney V9",
        },
        {
          what: "Upscaled to 4K",
          tool: "Midjourney",
        },
        {
          what: "Story layout and type added",
          tool: "By hand",
        },
      ],
    },
    {
      title: "Move your body",
      model: "Midjourney V9",
      prompt:
        "long exposure with flash freeze: a player in a lilac bib sharp at the centre dribbling while streaks of motion blur from players in cobalt blue bibs swirl around her, floodlight light trails, kinetic and nonstop, only two bib colours, casual co-ed 4v4 pickup soccer in San Francisco, small round-framed pop-up mesh goals, open artificial turf with no field lines, plain mesh bibs over Nike and adidas training kit, soccer cleats, shorts and short sleeves, mixed genders and ethnicities, focus and effort, cinematic 35mm film photograph, deep blacks, cool cast, punchy contrast --no field lines, full-size goals, goalkeeper, sponsor boards, text, watermark, posing, grinning --chaos 15 --ar 9:16 --raw --stylize 150 --v 9.0",
      versions: [
        {
          what: "Generated, image 4 of 4",
          tool: "Midjourney V9",
        },
        {
          what: "Story layout and type added",
          tool: "By hand",
        },
      ],
    },
    {
      title: "Grab a bib",
      model: "Midjourney V9",
      prompt:
        "fisheye from turf level beside a small pop-up mesh goal: a player in a lilac mesh bib strikes a first-time one-touch finish off a square pass, ball a blur heading for the net, a defender in a cobalt blue mesh bib lunging too late, only two bib colours lilac and cobalt blue, casual co-ed 4v4 pickup soccer at night in San Francisco, unmarked artificial turf, plain mesh bibs over Nike and adidas kit, soccer cleats, shorts and short sleeves, mixed genders and ethnicities, real effort and focus, on-camera flash, floodlights flaring, 35mm film grain, candid documentary --no field lines, full-size goals, goalkeeper, sponsor boards, text, watermark, posed smiles --ar 9:16 --raw --sref https://s.mj.run/vj8mDSbNj40 https://s.mj.run/9onkJP_ffcU --sw 150 --v 9.0",
      versions: [
        {
          what: "Generated, image 2 of 4",
          tool: "Midjourney V9",
        },
        {
          what: "Story layout and type added",
          tool: "By hand",
        },
      ],
    },
    {
      title: "Tackle from above",
      model: "Midjourney V9",
      prompt:
        "top-down overhead photo from a high stepladder directly above a tackle in a night pickup soccer game: a woman in a lilac mesh bib and a man in an orange mesh bib both lunging for the white ball between them, bodies and legs clearly readable, cleats on turf, turf pellets flying, their four-way floodlight shadows radiating out like star points across dark unmarked artificial turf, only two bib colours lilac and orange, casual co-ed 4v4, Nike and adidas kit, shorts, soccer cleats, direct flash, 35mm film grain, graphic composition --no field lines, full-size goals, goalkeeper, sponsor boards, text, watermark --chaos 10 --ar 9:16 --raw --v 9.0",
      versions: [
        {
          what: "Generated, image 1 of 4",
          tool: "Midjourney V9",
        },
        {
          what: "Story layout and type added",
          tool: "By hand",
        },
      ],
    },
  ],
  "positive-space/kit-handover-color": [
    {
      title: "Key handover",
      model: "Midjourney V9",
      prompt:
        "candid documentary photograph inside a clean, tidy, empty ground-floor shop unit in a northern English city, freshly painted white walls, clean pale wooden floor, large clear shopfront window, a woman in her fifties in a cardigan drops a small bunch of keys into the open palm of a young artist in a chore jacket who lights up with genuine delight, a second young creative beside them holding a rolled poster and beaming, a real moment of joy and relief, warm natural laughter, the older woman smiling fondly, regular everyday people with ordinary faces, not models, warm late afternoon sun through the window, 35mm film, natural color, slight grain, unposed, waist-up framing --no text, logos, tablet, suit, rubble, peeling plaster, construction site, dirt, paint splatters --ar 1:1 --raw --stylize 50 --v 9.0",
      versions: [
        {
          what: "Generated, image 3 of 4",
          tool: "Midjourney V9",
        },
      ],
    },
  ],
  "spil-expo/merch": [
    {
      title: "Lattice tee on red",
      model: "Midjourney V9",
      prompt:
        "lookbook photo crop, torso only, frame cropped just below the chin so no face is visible, from neck to hips, straight-on front view, centered, a slightly alternative person with arms relaxed at sides wearing a plain blank bright white crew-neck t-shirt, light jeans, seamless bright red paper backdrop filling the whole frame, hard direct flash, crisp shadow, 35mm film grain --no face, eyes, mouth, text, logos, prints, graphics, bag, tattoos --ar 3:5 --raw --stylize 30 --v 9.0",
      versions: [
        {
          what: "Generated, image 1 of 4",
          tool: "Midjourney V9",
        },
        {
          what: "Upscaled to 4K",
          tool: "Midjourney",
        },
        {
          what: "Tee print added",
          tool: "By hand",
        },
      ],
    },
    {
      title: "Tote on blue",
      model: "Midjourney V9",
      prompt:
        "lookbook photo crop, torso only, frame cropped just below the chin so no face is visible, from neck to hips, person standing turned sideways in profile to the camera, a plain blank bright optic white cotton tote bag, pure white not cream, hanging straight down from the near shoulder at the hip with its flat front panel facing the camera square, plain blank bright white crew-neck t-shirt, light jeans, tattooed forearm, seamless electric blue paper backdrop filling the whole frame, hard direct flash, crisp shadow, 35mm film grain --no face, eyes, mouth, text, logos, prints, graphics, cream, beige, natural canvas --ar 3:5 --raw --stylize 30 --v 9.0",
      versions: [
        {
          what: "Generated, image 3 of 4",
          tool: "Midjourney V9",
        },
        {
          what: "Upscaled to 4K",
          tool: "Midjourney",
        },
        {
          what: "Tote print added",
          tool: "By hand",
        },
      ],
    },
    {
      title: "Black tee on green",
      model: "Midjourney V9",
      prompt:
        "lookbook photo crop, torso only, frame cropped just below the chin so no face is visible, from neck to hips, straight-on front view, centered, a slightly alternative person with arms relaxed at sides wearing a plain blank clean black crew-neck t-shirt, dark jeans, seamless vivid pure green paper backdrop filling the whole frame, hard direct flash, crisp shadow, 35mm film grain --no face, eyes, mouth, text, logos, prints, graphics, bag, lint, dust, yellow, olive --ar 3:5 --raw --stylize 30 --v 9.0",
      versions: [
        {
          what: "Generated, image 4 of 4",
          tool: "Midjourney V9",
        },
        {
          what: "Tee print added",
          tool: "By hand",
        },
      ],
    },
  ],
  "keen/color": [
    {
      title: "Owners and their dogs",
      model: "Midjourney V9",
      prompt:
        "editorial studio group portrait for a playful dog treat brand, seamless warm cream paper backdrop and floor, three everyday dog owners stand in a row, a Latina woman in a persimmon orange shirt, an older white man in a raspberry pink sweater, a Black teenage girl in a mustard yellow jacket, each with their dog sitting at their feet: a brown basset hound, a white and tan Jack Russell terrier, a grey whippet, all three dogs stare up at a biscuit held just out of frame, direct on-camera flash with crisp shadows on the backdrop, real everyday people not models, 35mm film grain --no text, logos --ar 16:9 --raw --v 9.0",
      versions: [
        {
          what: "Generated, image 4 of 4",
          tool: "Midjourney V9",
        },
        {
          what: "Every gaze redirected: dogs look up at their owners, owners look down",
          tool: "Midjourney V8.2 edit",
          prompt:
            "all three dogs tilt their heads back and look up adoringly at their own owner's face, and all three owners tilt their heads down and look warmly at their own dog at their feet, remove the treat from the terrier's nose, keep the same people, dogs, clothes, backdrop and lighting",
        },
        {
          what: "The girl's head tilted down to her whippet",
          tool: "Midjourney V8.2 edit",
          prompt:
            "her head tilted down and slightly to the right, chin down, eyes looking down at her whippet at her feet with a warm smile, same curly hair and earrings",
        },
        {
          what: "The whippet turned to look up at the girl",
          tool: "Midjourney V8.2 edit",
          prompt:
            "the whippet's head turned to the left toward the girl, looking up adoringly at her face, eyes visible and focused on her, same grey whippet",
        },
        {
          what: "Shoes swapped for all three people",
          tool: "Midjourney V8.2 edit",
          prompt:
            "different shoes for each person: the woman on the left wears tan suede Chelsea boots, the older man wears dark brown leather lace-up derby shoes, the girl on the right wears black chunky leather boots, no white sneakers",
        },
        {
          what: "Upscaled to 4K",
          tool: "Midjourney",
        },
        {
          what: "A stray cord retouched out, wall regraded to Keen cream, palette swatches added",
          tool: "By hand",
        },
      ],
    },
  ],
};
