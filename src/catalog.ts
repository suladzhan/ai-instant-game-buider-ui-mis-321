export const gameTypes = [
  'Platformer', 'Endless Runner', 'Arcade / Shooter', 'Puzzle / Match-3',
  'Quiz / Trivia', '3D Obstacle Run', '3D Platformer', '3D Exploration', '3D First-Person Shooter',
] as const
export const popularityLevels = ['High', 'Medium', 'Low'] as const
export const publishedYears = ['2026', '2025'] as const
const sorts = ['featured', 'newest', 'popular', 'name'] as const

export interface PublishedGame {
  id: string
  title: string
  creator: string
  description: string
  type: typeof gameTypes[number]
  tags: string[]
  published: string
  popularity: typeof popularityLevels[number]
  visibility: 'public' | 'private' | 'unlisted'
  objective: string
  mechanics: string[]
  remixIdea: string
}

export const games: PublishedGame[] = [
  {
    id: 'mosslight-ruins', title: 'Mosslight Ruins', creator: 'Fern Circuit',
    description: 'Leap through overgrown ruins, collect sun coins, and find the portal before the forest goes dark.',
    type: 'Platformer', tags: ['Pixel Art', 'Forest'], published: '2026-11-24', popularity: 'High', visibility: 'public',
    objective: 'Reach the stone portal after collecting enough sun coins to light its runes.',
    mechanics: ['Jump between crumbling ledges', 'Follow a trail of sun coins', 'Unlock the portal at the end of the level'],
    remixIdea: 'Set the game in a winter ruin and make the ledges disappear after each jump.',
  },
  {
    id: 'relay-overdrive', title: 'Relay Overdrive', creator: 'Byte Kite',
    description: 'Pilot a tiny interceptor through a neon starfield and defend the last relay from incoming drones.',
    type: 'Arcade / Shooter', tags: ['Retro', 'Space'], published: '2026-11-17', popularity: 'High', visibility: 'public',
    objective: 'Keep the relay online through three waves of drones.',
    mechanics: ['Steer a top-down interceptor', 'Dodge incoming shots', 'Collect repair cells between waves'],
    remixIdea: 'Swap the interceptor for a submarine and set the defense run in a deep-sea trench.',
  },
  {
    id: 'prism-garden', title: 'Prism Garden', creator: 'Studio Mica',
    description: 'Match colored prisms to water a tiny garden, one pattern and one new bloom at a time.',
    type: 'Puzzle / Match-3', tags: ['Flat Vector', 'Relaxing'], published: '2026-10-08', popularity: 'Medium', visibility: 'public',
    objective: 'Fill each flower’s water meter within a fixed number of moves.',
    mechanics: ['Swap neighboring prisms', 'Chain matches for bonus water', 'Grow different flowers across boards'],
    remixIdea: 'Replace the garden with a night sky where each solved board lights up a constellation.',
  },
  {
    id: 'emberline-run', title: 'Emberline Run', creator: 'Fern Circuit',
    description: 'Sprint along an abandoned rail line at sunset, hopping barricades and collecting coins.',
    type: 'Endless Runner', tags: ['Pixel Art', 'Timing'], published: '2025-12-14', popularity: 'Medium', visibility: 'public',
    objective: 'Reach the other side of the rail line by jumping over the barricades.',
    mechanics: ['Time your jumps over barricades', 'Collect coins above the track', 'Restart for another run'],
    remixIdea: 'Give the runner a glide and replace the rail bridges with rooftops.',
  },
  {
    id: 'odd-orbit', title: 'Odd Orbit', creator: 'Byte Kite',
    description: 'Answer curious space questions to guide a stranded astronaut back to the launch station.',
    type: 'Quiz / Trivia', tags: ['Flat Vector', 'Space'], published: '2025-08-06', popularity: 'Low', visibility: 'public',
    objective: 'Complete the question deck to chart a route home.',
    mechanics: ['Choose from four answers', 'Learn from hints between questions', 'Track correct answers'],
    remixIdea: 'Write a new question deck about oceans, music or your favorite subject.',
  },
  {
    id: 'dune-dash', title: 'Dune Dash', creator: 'Sandbyte',
    description: 'Weave through sun-baked gates and time every jump in a short 3D obstacle course.',
    type: '3D Obstacle Run', tags: ['Low-Poly', 'Timing'], published: '2026-11-29', popularity: 'Medium', visibility: 'public',
    objective: 'Clear the canyon course and collect the coins along the way.',
    mechanics: ['Change lanes at speed', 'Jump over stone barriers', 'Cross the finish gate'],
    remixIdea: 'Add moving bridges and place the course high above a canyon.',
  },
  {
    id: 'cloudroot-peak', title: 'Cloudroot Peak', creator: 'Studio Mica',
    description: 'Climb a floating mountain on shifting platforms and bring five coins to the summit gate.',
    type: '3D Platformer', tags: ['Stylized 3D', 'Exploration'], published: '2025-11-09', popularity: 'High', visibility: 'public',
    objective: 'Collect five coins and cross the gate on the summit island.',
    mechanics: ['Jump across suspended platforms', 'Collect five coins', 'Return to your last island after a fall'],
    remixIdea: 'Change the mountain to a lighthouse and replace the coins with lanterns.',
  },
  {
    id: 'lantern-below', title: 'The Lantern Below', creator: 'Sandbyte',
    description: 'Follow lanterns through a quiet underground city and piece together stories left in its empty halls.',
    type: '3D Exploration', tags: ['Stylized 3D', 'Mystery'], published: '2026-09-15', popularity: 'Low', visibility: 'public',
    objective: 'Find the lantern keepers’ notes and reopen the city gate.',
    mechanics: ['Explore branching passages', 'Inspect markers and notes', 'Follow symbols to the exit'],
    remixIdea: 'Give the city a new mystery and let players decide which passages light up.',
  },
  {
    id: 'pulse-range', title: 'Pulse Range', creator: 'Gamebrew',
    description: 'Step into a neon training hangar and tag five moving drones with a light pulse.',
    type: '3D First-Person Shooter', tags: ['Sci-fi', 'Aim'], published: '2026-11-27', popularity: 'Medium', visibility: 'public',
    objective: 'Tag all five training drones in the hangar.',
    mechanics: ['Aim from a first-person camera', 'Track the motion of the drones', 'Clear the range in any order'],
    remixIdea: 'Build a timed round where the drones drift between lanes in alternating waves.',
  },
]

export function readGallery(params: URLSearchParams) {
  return {
    q: params.get('q') ?? '',
    type: gameTypes.filter(value => params.getAll('type').includes(value)),
    popularity: popularityLevels.filter(value => params.getAll('popularity').includes(value)),
    year: publishedYears.filter(value => params.getAll('year').includes(value)),
    sort: sorts.find(value => value === params.get('sort')) ?? 'featured',
  }
}

export function getResults(query: ReturnType<typeof readGallery>, catalog = games) {
  const search = query.q.trim().toLocaleLowerCase('en')
  const result = catalog.filter(game =>
    game.visibility === 'public' &&
    (!search || [game.title, game.description, game.type, game.creator, ...game.tags]
      .some(value => value.toLocaleLowerCase('en').includes(search))) &&
    (!query.type.length || query.type.includes(game.type)) &&
    (!query.popularity.length || query.popularity.includes(game.popularity)) &&
    (!query.year.length || query.year.some(year => game.published.startsWith(year))),
  )
  const byName = (a: PublishedGame, b: PublishedGame) => a.title.localeCompare(b.title, 'en')
  if (query.sort === 'name') return result.sort(byName)
  if (query.sort === 'newest') return result.sort((a, b) => b.published.localeCompare(a.published) || byName(a, b))
  if (query.sort === 'popular') return result.sort((a, b) =>
    popularityLevels.indexOf(a.popularity) - popularityLevels.indexOf(b.popularity) || byName(a, b))
  return result
}

export const publicGames = getResults(readGallery(new URLSearchParams()))
export const getGame = (id: string | undefined) => publicGames.find(game => game.id === id)
export const formatDate = (date: string) => new Intl.DateTimeFormat('en', {
  month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
}).format(new Date(date))
