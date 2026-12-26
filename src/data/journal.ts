export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  author: string;
  cover: string;
  body: string[];
}

export const posts: Post[] = [
  {
    slug: 'the-case-for-fewer-objects',
    title: 'The case for fewer objects',
    excerpt:
      'Why a room gets calmer when you remove eleven things from it — and how to choose the twelfth.',
    category: 'Philosophy',
    date: '2026-11-18',
    readTime: '6 min',
    author: 'Mira Halvorsen',
    cover: 'images/editorial/story-ceramic.webp',
    body: [
      'We started NOVARA with a rule that felt almost rude: if an object cannot justify the space it takes from the room, it does not ship. Not because minimalism is a style, but because the things you keep should earn their silence.',
      'A bowl is the easiest test case. It sits on a table doing nothing for most of the day. So it has to be good at doing nothing — the way light falls across the honed rim, the weight when you lift it, the sound it makes when you put it back down.',
      'That is what we ask of every piece in the collection: not whether it is beautiful on a shelf in a photograph, but whether it is still interesting on the ninth month of living with it.',
      'The result is a small catalogue. Ten objects, four families, one palette borrowed from stone and undyed wool. We would rather add one thing a year that belongs than twelve that decorate.',
    ],
  },
  {
    slug: 'how-a-mono-vase-is-thrown',
    title: 'How a Mono vase is thrown',
    excerpt:
      'Six minutes at the wheel, three weeks of drying, one firing that decides everything.',
    category: 'Craft',
    date: '2026-11-02',
    readTime: '9 min',
    author: 'Studio Notes',
    cover: 'images/editorial/story-ceramic.webp',
    body: [
      'Our ceramics partner works out of a converted barn an hour north of Lisbon, where the humidity does half the work and the kiln does the rest.',
      'Each Mono is thrown from 1.8 kg of stoneware, pulled twice, and left with a deliberately soft shoulder so the form reads as a body rather than a cylinder. The rim is left a little uneven — the one signature you can feel with your thumb.',
      'Drying takes three weeks. Rushing it cracks the base. Then a single firing at 1240°C fuses the matte glaze to the exterior and seals the interior so it holds water.',
      'Roughly one in nine does not survive the kiln. Those do not get sold at a discount; they go back into the clay bin and become the next attempt.',
    ],
  },
  {
    slug: 'light-after-dark',
    title: 'Light after dark',
    excerpt:
      'Three temperatures, three moods: a short guide to lighting a room once the sun is gone.',
    category: 'Living',
    date: '2026-10-14',
    readTime: '5 min',
    author: 'Mira Halvorsen',
    cover: 'images/editorial/editorial-light.webp',
    body: [
      'Overhead light flattens a room. Everything we make is designed to sit low — on the floor, on a side table, in your hand — so that light arrives from the side and leaves shadows with somewhere to live.',
      'Start with 2200K if the goal is a conversation, 2700K if the goal is reading, and one 3000K pool for anywhere you need to actually see something. Nothing in a home needs 4000K.',
      'The most useful move is a second, smaller light. A room lit by two sources at different heights feels twice as deep as a room lit by one.',
    ],
  },
  {
    slug: 'a-guide-to-living-with-brass',
    title: 'A guide to living with brass',
    excerpt:
      'Unlacquered brass changes. That is the point. Here is how to steer it.',
    category: 'Care',
    date: '2026-09-27',
    readTime: '4 min',
    author: 'Studio Notes',
    cover: 'images/editorial/editorial-glass.webp',
    body: [
      'We leave our brass unlacquered so it can develop a patina — the slow shift from gold to a deeper, warmer brown that tells you an object has been used.',
      'If you like it bright, polish once a month with a soft cloth and a paste of lemon and salt, then rinse and dry completely. If you like it dark, do nothing at all.',
      'Never use abrasive pads. Brass is soft; the scratches stay forever, which is charming on a candleholder from 1930 and less charming on something you bought last spring.',
    ],
  },
];

export const byJournalSlug = (slug: string): Post | undefined =>
  posts.find((p) => p.slug === slug);
