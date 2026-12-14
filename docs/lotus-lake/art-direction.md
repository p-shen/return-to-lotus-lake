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
