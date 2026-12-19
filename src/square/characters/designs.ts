// The café and town defaults are player choices. Other looks are optional.
export const designs = [
  {
    id: 'counter',
    name: 'First Shift',
    note: 'Washed canvas aprons, striped cotton and a small lotus badge on the pocket.',
  },
  {
    id: 'denim',
    name: 'East Pier Denim',
    note: 'An indigo chore jacket, cropped dungarees and Grandma’s brick cardigan.',
  },
  {
    id: 'track',
    name: 'Morning Run',
    note: 'Color-block track jackets, piped joggers and chunky running shoes.',
  },
  {
    id: 'street',
    name: 'After Hours',
    note: 'A boxy hoodie, cargo shorts and a crossbody bag over a graphic tee.',
  },
  {
    id: 'linen',
    name: 'Linen & Tea',
    note: 'An open linen shirt, wide trousers and a sage pinafore over a white tee.',
  },
  {
    id: 'roast',
    name: 'Small Batch',
    note: 'Black café tees, short work aprons, a ribbed beanie and a towel at the waist.',
  },
  {
    id: 'island',
    name: 'Lake Weekend',
    note: 'Striped summer tees, a bucket hat, sandals and a lotus print dress.',
  },
  {
    id: 'campus',
    name: 'Last Bell',
    note: 'A varsity bomber, striped knitwear and a tennis skirt with high-tops.',
  },
  {
    id: 'rain',
    name: 'Passing Shower',
    note: 'Hooded rain shells, utility pockets and ankle boots for the wet season.',
  },
  {
    id: 'winter',
    name: 'Cold Snap',
    note: 'Quilted puffers, knitted hats, soft scarves and fleece-lined boots.',
  },
] as const
export type Design = (typeof designs)[number]
export type DesignId = Design['id']
export const findDesign = (id: string | null) => designs.find((d) => d.id === id)
export const workwear = findDesign('counter')!
export const everyday = findDesign('linen')!
