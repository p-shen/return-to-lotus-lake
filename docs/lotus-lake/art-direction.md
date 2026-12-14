# Courtyard illustration notes

These are original prototype illustrations made with the built-in imagegen tool. Character designs are working proposals for a fictional family. No illustrations establish real names, family likenesses or family recipes. Saved as WebP for local delivery. The artwork stays still while the game draws movement and changing objects separately.

## Courtyard

Asset [courtyard.webp](../../public/art/courtyard.webp). The Tiled object layout in [courtyard.json](../../src/maps/courtyard.json) uses a 960 × 540 logical field. Mark collisions at ground level and keep the camera parallel to the painted architecture.

> Illustration-story. Create a full-bleed background painting for an ORIGINAL Chinese cozy farm-to-café game. Wide landscape 16:9, highest detail. Orthographic high three-quarter top-down RPG game view with parallel verticals and no horizon, camera sees roofs AND front walls. A walkable outdoor breakfast courtyard set beside Dongting-inspired lotus water in Hunan, late summer morning. Luxurious hand-painted storybook gouache, delicate ink contours, warm sunlight filtered by willow, soft cornflower blue shadows, dusty greens, honey wood, muted vermilion and jade. Crafted, inhabited, gently weathered, joyful, exceptionally charming and readable. Clear shapes and cinematic composition. NO characters, NO humans, NO menu, NO interface, NO text, NO signage or letters, NO map markers, no grid. NOT pixel art or 3D. 
> Layout is vital. Entire top band is luminous pale turquoise lake, clusters of broad lotus pads and pink flowers, a moored small wooden skiff near upper right, reflections of distant tile houses. Low rough stone quay runs along top 30% of image. At 60% across facing the water, a SINGLE plain wooden bench with a walkable lane leading from it directly down to the heart of the courtyard. Upper LEFT anchor is a gorgeous small family breakfast shop, about 36% image width, white plaster and old dark gray curved tile roof, two red hanging lanterns, open front facing straight down toward viewer, shaded kitchen, wood fire oven, bamboo steamers with LIDS, teapot and small cups. Long wooden service counter along the front edge at roughly half the image height. Far left down below the kitchen place a tiny supplier cart with cloth awning, sacks of flour and woven baskets. At RIGHT center a small kitchen garden of two rectangular parallel empty rich soil beds with timber edging on the green margin, watering can beside it. Lower right of center are TWO tiny round wooden tea tables with TWO stools each, no umbrellas. Everything is the same scale, for a little game character 1/10th the image height. 
> Leave the central 40 percent of the scene mostly wide open for a character to walk, pale honey irregular stone paving, minimal dappled light, scattered fallen leaves and grass in cracks. Open path exits bottom center, foreground framed at lower left and lower right corners only by soft sunlit leafy branches and wildflowers. Keep a clear passage between every prop. No extra buildings in the yard. Edge to edge painting with no margins.

## Cast

Asset [townspeople.webp](../../public/art/townspeople.webp). Use the eight 384 × 512 frames left to right.

> Use case: illustration-story, production character sprites for an original cozy browser RPG set beside Dongting Lake. Draw a neat 4-column, 2-row SPRITE SHEET of EIGHT DIFFERENT full-length Chinese townspeople. Wide 3:2 landscape canvas, transparent alpha background, absolutely no scenery, no opaque background, no ground shadows, no boxes, no text, no guides. Maintain strict invisible grid of 4 equal columns and 2 equal rows. One isolated, fully visible, head-to-toe adult person per cell, centered, with comfortable transparent padding around every sprite, feet aligned. Everyone same scale. No overlap.
> Look: professionally hand-painted 2D game sprites, late-summer countryside, delicate ink lines, warm sunlit gouache colors, rounded charming proportions of about 3 heads tall, lively expressive faces, dark crisp outlines that read at small size. Slightly elevated front three-quarter camera looking down on standing figures, turned a little toward viewer's left. Contemporary Chinese village clothing and cloth shoes. Relaxed poses, anatomically clear arms and feet. No text or logos. 
> Top row, in exact order:
> 1. The male hero, a gentle young adult with short tousled black hair and a friendly face, dark jade teal rolled-sleeve shirt, ivory waist apron tied around hips, dark navy trousers, brown shoes. Both hands free.
> 2. Grandma, smiling active older woman, silver hair in a low bun with a hairpin, brick red cardigan, simple plum trousers, white kitchen apron with indigo border.
> 3. The café assistant, a confident young adult woman with black hair tied high, sunflower yellow blouse with rolled sleeves and indigo apron, black pants.
> 4. The regular, middle-aged woman with bobbed dark hair in a light turquoise floral blouse, tan linen pants, carrying a woven market basket.
> Second row, left to right:
> 1. The supplier, a broad middle-aged male in a wide woven straw hat, rust-colored shirt, rolled-up blue slacks and sash, holding a small tied flour sack.
> 2. A woman visitor, mauve summer blouse, lilac skirt and long black braid.
> 3. A man neighbor with round glasses, navy jacket and light beige pants.
> 4. A young adult male commuter with short dark hair wearing a light linen shirt and a brown crossbody bag.
> All eight fully dressed, separate and unmistakable. Faces warm and individual. The only visible things must be the 8 sprites, all on full transparency.

## Walking

Asset [walk.webp](../../public/art/walk.webp). The cast sheet was the character reference. The Phaser implementation cuts the three rows at their individual baselines.

> Use case: original illustrated 2D game animation asset. Reference image: the top-left young man in the dark jade teal rolled-sleeve shirt, ivory waist apron, dark trousers, brown shoes and short dark tousled hair ONLY. Keep this exact charming male protagonist, outfit, crisp ink and watercolor shading and proportions. Create a NEW evenly spaced 4-column by 3-row atlas of the same character walking, 12 full body poses on transparent background, landscape aspect 1.15:1 or close to square. Orthographic slight overhead 3/4 game view, player height around four heads. Split canvas into 12 identical invisible cells, each containing ONE full-length person centered from hair to feet. His feet rest near bottom of each cell, hair near top, plenty of breathing room in all directions. No lines, no background, no shadows, no other objects, no extra characters, no text, no ground. Keep character height, head size and colors consistent in every frame. For each row the 4 cells form a walk cycle: (1) LEFT foot strides forward and right arm swings forward, (2) feet together passing, (3) RIGHT foot strides forward and left arm swings forward, (4) feet together passing. Clear separation of the legs in stride poses, walking, no running. 
> ROW ONE: four poses in perfect SIDE VIEW facing right, walking right across the screen.
> ROW TWO: four poses in FRONT VIEW walking towards us, face and front of cream apron showing.
> ROW THREE: four poses BACK VIEW walking away from us, BACK of head, no face seen, show ivory apron ties over teal shirt.
> All 12 separate and uncropped, no floor, clean transparent alpha.

## A morning on the bench

Asset [lotus.webp](../../public/art/lotus.webp). References in order are the character sheet and courtyard painting.

> Illustration-story. Paint a new original hand-painted storybook game cutaway. ONE full-bleed wide landscape painting, 16:9, no borders, no lettering, no words or text or captions or user interface anywhere. Use reference 1 only for the character designs, upper left adult grandson, tousled dark hair, teal shirt, off-white apron, and his grandmother in brick red with her silver hair in a bun, tiny hair ornament. Use reference 2 only to match the courtyard's lake, stone embankment, wooden bench and style. Do not include anyone else.
> A quiet moment on a shaded lakeside bench on a warm late-summer morning, eye level medium close-up from slightly to one side. The young adult Chinese man in his twenties sits on the left, his kind smiling Grandma on the right in loose brick-red blouse without an apron, elbows almost touching, legs angled toward camera. She is offering him a shallow bowl brimming with many fresh pale green lotus seeds. Just a few intact green round flat-topped lotus seed heads with characteristic small holes in a wicker basket beside her. Both are gazing out to the left at a little wooden skiff drifting past, content in each other's company. Show credible, relaxed anatomy and small natural hands, unforced affectionate faces. Tender, grounded, not posed. Faces in the upper-middle of the image at 32% height, bowl near the center 55% down. Leave bottom quarter quiet for separate dialogue overlay.
> Show sunlight dancing on jade-blue lake, dreamy willow leaves across top, pink lotus flowers and round leaves across the water, blue grey tile roofs and sunlit white walls shimmering in the far distance. The background should be simpler and softer than the two figures, luminous bright but subtle. Warm golden flecks of sunlight on silver hair and cool lilac shadows, richly painted gouache washes with fine dark brown linework, soft paper grain, everyday beauty. A real moment of rest.

## Family supper

Asset [supper.webp](../../public/art/supper.webp). References in order are the character sheet and courtyard painting.

> Illustration-story. Paint a single original warm illustrated in-game story scene for Return to Lotus Lake, wide landscape 16:9, edge to edge. Use reference 1 as CHARACTER DESIGNS ONLY (sprite sheet). The young adult Chinese man with tousled black hair in a dark teal shirt is the protagonist and the joyous grey-haired older woman with a hairpin and red blouse is his GRANDMA. Reproduce these two people's character designs accurately in this natural NEW composition. Use reference 2 for the lakeside cafe courtyard setting, color language, brushwork and roof. No UI, no letters, no caption, no frame. No text anywhere.
> Blue hour after closing, sky still luminous apricot and lavender over a distant lake with lotus. Camera now at eye level at the family's table, close. Emotional story payoff: crowded, joyful and intimate Chinese family meal in the courtyard under a warm red lantern on the eaves, everyone squeezed together. The adult grandson on the left is seated shoulder to shoulder with Grandma just right of center. He has removed his apron, wearing just his deep teal shirt. She has removed her apron too. She is leaning in and smiling at him, he passes her a small ceramic bowl with both hands. Cozy steam trails from an indistinct covered, softly out-of-focus round metal hotpot near foreground. Keep exact dish contents obscured. No detailed recipe depiction. Several extra adult family and friends, including a young woman in yellow, only partially visible at the periphery, elbows almost touching, someone pulls up a low stool. Warm expressions and believable hands, serene gestures. Blue and white ceramics, no alcohol. In the distance a sliver of their closed breakfast counter. Main faces in upper half, keep lower quarter calm with wood and dishes. Delicate warm ink outlines, sun-kissed skin, richly painted gouache washes, gentle paper texture, cozy cinematic lighting with glowing golds against blue evening shadows. Balanced restrained details around expressive faces.

## The canal street

Asset [canal.webp](../../public/art/canal.webp). The reference is the original courtyard painting.

> Illustration-story. Create a new original playable background painting for the NEIGHBORING CANAL STREET of the game Return to Lotus Lake. Use the reference for EXACT game camera angle, scale, small element size, brushwork, color language, foliage and stone paving, but create a new distinct layout. Wide full-bleed landscape 16:9, no border. Luxurious luminous late-summer gouache and watercolor. Delicate warm brown ink contours, light pools, blue-grey tiled roofs, terracotta lanterns, weathered wood, white plaster, jade greens and misty turquoise water. High three-quarter top-down orthographic cozy Chinese lakeside town in a level Yangtze-region landscape, equal scale everywhere, parallel verticals. No people, no characters, no writing, no logos, no UI, no symbols, no signs. No counter or café. A picturesque narrow residential street lined with workshops, viewed across the walkable lane. Horizontal layers are critical:
> Top 34% is built waterfront and rooftops. On upper LEFT a small open-front BOOKBINDERY with shelves of thread-bound books, hanging brushes, unlettered papers and rolls of indigo cloth. Upper CENTER, a narrow footpath leads away between white walls into distant alleys and leafy trees. Upper RIGHT is a small hillside kitchen allotment with ONE pear tree, rows of tea shrubs and upright tan grain, bamboo fence and tiny glass growing frame. Roof edges at very top. No mountains. No sky.
> Across the entire MIDDLE, between 36% and 66% of height, a broad uninterrupted pedestrian lane of sun-warmed pale cobbles going from left edge to right. Keep this playable band empty and entirely WALKABLE, with only a few dappled willow shadows. No lampposts or objects across the walkway.
> BOTTOM third shows a clear blue-green canal running horizontally ACROSS the painting. On left at 18% across, a BOATWRIGHT'S wood landing and a little half-built traditional wooden boat resting on a timber frame at the water edge with wood shavings and hand tools. Centered 51% across a pale grey arched stone footbridge leads from the empty walking lane down toward camera across the canal and off bottom edge. Right at 81% across, large lotus cove with broad leaves, pink lotus blossoms, a few seed pods and stone steps down to a low bank, a small willow. Scenery remains simple and legible from a distance. Lovely small details that invite someone to spend time here. Distinct silhouettes. Poetic summer morning, original and painterly.

## Four seasons by the water

The two summer backgrounds are also the sole visual references for their corresponding autumn, winter and spring paintings. Each scene uses the same 960 by 540 logical canvas and Tiled approach points. Load one variant on arrival, keeping the last view of that place until its replacement is decoded. Draw rain, flurries, petals, falling leaves, ripples, steam and the evening light from the simulation clock. A still frame is available in reduced motion mode.

Each prompt joins the shared direction below, one location constraint and one seasonal instruction. These are fictional seasons for the game.

> Illustration-story, seasonal paintover. EDIT the supplied original Return to Lotus Lake game background, into a beautiful AUTUMN variant. Full bleed 16:9 landscape. This art sits under FIXED sprites and collision rectangles. Trace and preserve the entire layout exactly. NO zoom, crop, camera move, mirroring or extra perspective. Same exact outline and pixel position for all buildings, props, paths, water edges. Keep the same fine brown painted line, exquisite handmade gouache texture and natural Chinese small lakeside village character. Keep the empty paved playable middle and foreground completely clear. No people, characters, animals, text, writing, symbols, logos, signs, borders or UI. Soft directional day light, luminous and colorful. Only seasonal changes to vegetation, surfaces, light and atmosphere.

> Preserve this exact breakfast stall, jars, steamer, fire, lanterns, food cart, stools, tea tables, boat, bench, watering can, and TWO small EMPTY rectangular bare dark brown SOIL beds at far right. The beds must remain empty, distinct and in exactly their current places so the player can plant. Keep the paving clear all the way to the bottom edge.

> Preserve this exact bookbinder storefront, tiny glass frame, pear tree, horizontal walkable paving band, alley, boatshed, wooden boat frame on its jetty, pale stone bridge and steps to the canal, with NO repositioning. Leave all walkable paving clear.

### Autumn

[Courtyard](../../public/art/courtyard-autumn.webp) and [canal](../../public/art/canal-autumn.webp)

> A gentle mid autumn. Golden ginkgo and quince leaves, copper vines, warm amber and muted russet foliage interspersed with rich evergreen teal shadows, a few crisp red-orange maple leaves caught at edges, pale reed plumes bending over jade water. Autumn lotus has lost all its pink flowers and is now a few broad, curling bronze pads and dry dark seedpods. No summer blossoms. Hazy golden sun and shimmer of cool lake. Avoid a blanket sepia or orange filter. Retain clean warm beige stones, off-white walls and blue roofs.

### Winter

[Courtyard](../../public/art/courtyard-winter.webp) and [canal](../../public/art/canal-winter.webp)

> A crisp winter morning by a southern Chinese lake. An overnight LIGHT dusting of fresh white snow on blue-grey roofs, branch tops, shrub tops and grassy edges. Delicate bare willow branches, dark tea shrubs, softly golden straw, a few red winter berries, no flowers, no fruit on trees. The lotus plants are gone, a few brown seed stalks rise from rippling cold blue open water. Bare snow-free paving, slightly damp; snow brushed clear of all wood surfaces, all walking paths, and garden soil. Airy cool mist with warm low sun casting pale gold rays and long soft lilac shadows. Red lanterns and inviting honey-colored wood glow against the cool. No falling snow, no ice.

### Spring

[Courtyard](../../public/art/courtyard-spring.webp) and [canal](../../public/art/canal-spring.webp)

> A bright early spring day after the rains. Pale pink peach blossoms and white pear flowers instead of any fruit, willow branches sprouting fresh lime leaves, young green grass, tender tea shoots, little spring wildflowers at the edges. Clear celadon water with a few SMALL young leaf pads, no pink lotus flowers yet. Fresh mossy stones, mist in the distance, luminous pale sunlight, delicate shadows, colors of cream plaster, turquoise, cherry pink and fresh jade. No fruit, no tall mature grain, no autumn foliage.
