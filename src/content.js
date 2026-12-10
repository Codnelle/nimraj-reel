/* ============================================================================
   THE REEL · all copy and event data lives here.
   Anything still to be confirmed is marked TODO (in a string) or null.
   null times / venues / km render as "TBC" on the site; "TODO:" strings render
   visibly so nobody ships them by accident.
   Mini-markup in titles: *word* = Bodoni italic emphasis.
   ========================================================================== */

const WEDDING = {
  couple: { a: 'Rajat', b: 'Nimisha' },
  families: { a: 'Dhir', b: 'Jadhav' },
  location: 'Goa',
  dates: {
    short: '26–27 FEB 2027',
    long: '26 & 27 February 2027',
    month: 'February 2027',
  },
  // Take 1 = the first call time. Countdown runs to this.
  take1: '2027-02-26T13:00:00+05:30', // the Haldi, 1 PM in Goa
  vows: '2027-02-27T15:30:00+05:30', // the wedding, 3:30 PM in Goa
  celebration: '2027-02-26T12:00:00+05:30', // day one, 12 noon in Goa: the countdown runs to this

  // Whole page plays as a 4-minute reel at 24fps.
  runtime: { fps: 24, seconds: 240 },

  // Scene list: drives the HUD, the shot list and the anchors.
  // Scene list: drives the HUD, the shot list, the anchors and the evening.
  // slug = the screenplay heading. sky = the light the scene sits in:
  // late → golden → sunset → dusk → blue → night. The site plays as one evening.
  scenes: [
    { id: 'leader', no: '00', title: 'Slate' },
    { id: 'cold-open', no: '01', title: 'Cold open', slug: 'EXT. Palm path, Goa — late sun', sky: 'late' },
    { id: 'invitation', no: '02', title: 'The invitation', slug: 'EXT. The beach — late sun', sky: 'late', time: '5:10 PM' },
    { id: 'story', no: '03', title: 'The story', slug: 'INT. Memory — golden hour', sky: 'golden', time: '5:40 PM' },
    { id: 'haldi', no: '04', title: 'Haldi', slug: 'EXT. The lawn — full sun', sky: 'haldi', time: 'TBC' },
    { id: 'sangeet', no: '05', title: 'Sangeet', slug: 'EXT. Under the palms — night (flash forward)', sky: 'jewel', time: 'TBC' },
    { id: 'sundowner', no: '06', title: 'Sundowner', slug: 'EXT. The shore — sunset', sky: 'sunset', time: 'TBC' },
    { id: 'wedding', no: '07', title: 'The wedding', slug: 'EXT. The mandap — dusk', sky: 'dusk', time: 'TBC' },
    { id: 'location', no: '08', title: 'Finding the set', slug: 'EXT. Goa — blue hour', sky: 'blue', time: '7:05 PM' },
    { id: 'rsvp', no: '09', title: 'Call time', slug: 'INT. The verandah — night', sky: 'night', time: '8:30 PM' },
    { id: 'credits', no: '10', title: 'End credits', slug: 'EXT. The sea — late night', sky: 'night', time: '11:59 PM' },
  ],


  slate: [
    ['Producers', 'The Dhir & Jadhav families'],
    ['Cast', 'Rajat {heart} Nimisha'],
    ['Location', 'Goa'],
    ['Date', '26–27 Feb 2027'],
  ],

  coldOpen: {
    titleCard: 'The Dhir & Jadhav families present',
    dateline: '26 & 27 February 2027 · Goa',
  },

  invitation: {
    eyebrow: 'You are invited',
    title: 'Two days *by the sea*',
    // Each line reveals like a subtitle. Keep lines short.
    // Set as screenplay dialogue: the couple speaking to camera.
    cue: 'Rajat & Nimisha',
    parenthetical: '(to camera, a little nervous)',
    // DRAFT (Dec 2026): written to fill the brief's slot; replace with the couple's own words.
    note: [
      'We’ve been rehearsing this for years, mostly by accident. Now we’d love you with us for the real thing: two slow days by the sea in Goa, with the people who made us who we are.',
      'Come as you are, and stay for the credits.',
    ],
    countdownLabel: 'Countdown to the Celebration',
    // screenplay stage direction before the couple speak
    action: 'Rajat and Nimisha turn to the camera.',
    slug: 'EXT. Ashvem beach, Goa — late sun',
  },

  // The Cast. Waiting on the couple: 15–25 photos and a few lines on how they met.
  // Until then the frames show as empty film frames.
  story: {
    title: 'How it *started*',
    intro: 'How Rajat and Nimisha met is still in the cutting room. Until it arrives, a few stills from the set.',
    frames: [
      { year: null, caption: null, img: null },
      { year: null, caption: null, img: null },
      { year: null, caption: null, img: null },
    ],
  },

  /* --------------------------------------------------------------------------
     Events. Order in this list = order on the site.
     TODO confirm: day, time, venue for each.
  -------------------------------------------------------------------------- */
  events: [
    {
      id: 'haldi',
      stage: { tall: true, wide: true }, // painted scenes with an open gap for the words (public/img/fest/haldi-tall-*, haldi-wide-*)
      art: 'A painted Haldi setting by the sea: carved pale-blue arches hung with marigold strings, blue-and-white urns of marigolds and brass bowls of turmeric on a carpet of petals',
      name: 'Tropical Haldi',
      kicker: 'A tropical poolside garden Haldi',
      day: 1,
      date: 'Fri 26 Feb 2027',
      venue: 'Poolside',
      grade: 'haldi',
      img: 'hands',
      wardrobe: {
        line: 'Tropical Western Printed Resort wear.',
        detail: 'Sundresses, linen shirts, florals and bright prints: light, easy clothes for an afternoon by the pool.',
        chips: [
          // the Tropical Haldi colour & print palette (sent by the couple, 9 Dec 2026)
          { name: 'Lemon', hex: '#FEE016' },
          { name: 'Mango', hex: '#FEB105' },
          { name: 'Tangerine', hex: '#FE6703' },
          { name: 'Coral', hex: '#FE755C' },
          { name: 'Fuchsia', hex: '#F4036E' },
          { name: 'Plum', hex: '#AF014B' },
          { name: 'Lime', hex: '#D4E120' },
          { name: 'Aqua', hex: '#4FDAC0' },
        ],
        // the prints from the same palette; a swatch image (public/img/prints/<img>.webp) shows when there is one
        prints: [
          { name: 'Scenic floral & fauna', img: 'scenic' },
          { name: 'Patchwork print', img: 'patchwork' },
          { name: 'Citrus print', img: 'citrus' },
          { name: 'Tropical floral', img: 'tropical' },
          { name: 'Stripe print', img: 'stripe' },
          { name: 'Polka print', img: 'polka' },
          { name: 'Botanical print', img: 'botanical' },
          { name: 'Resort print', img: 'resort' },
        ],
      },
    },
    {
      id: 'sangeet',
      stage: { tall: true, wide: true }, // painted scenes with an open gap for the words (public/img/fest/sangeet-tall-*, sangeet-wide-*)
      art: 'A painted Sangeet night by the sea under a carved sandstone arch strung with tiny lights: the couple dancing in navy and silver at the centre, friends around them in emerald, ruby, plum and gold, a dhol and brass lamps',
      name: 'Red Carpet Cocktail',
      alias: 'Filmy Razzle Dazzle',
      kicker: 'Where glamour meets the rhythm of the night',
      day: 1,
      date: 'Fri 26 Feb 2027',
      venue: 'Banquet Hall',
      grade: 'jewel',
      img: null,
      wardrobe: {
        line: 'Red carpet glam.',
        detail: 'Dress like it’s a film premiere: gowns, sequins, sharp suits and tuxedos. Jewel tones, metallics and black all shine.',
        forbid: { name: 'Navy blue', hex: '#1F2A44', reason: 'The couple is wearing navy. Please choose any other colour.' },
        chips: [
          // the cocktail's curated palette: rich jewel tones, each shown as its fabric (public/img/swatch/<img>.webp), sent by the couple 9 Dec 2026
          { name: 'Plum', hex: '#6E1048', img: 'plum' },
          { name: 'Violet', hex: '#4B1680', img: 'violet' },
          { name: 'Emerald green', hex: '#0B5A3E', img: 'emerald' },
          { name: 'Brown', hex: '#5A2E10', img: 'brown' },
          { name: 'Wine', hex: '#6E0A1E', img: 'wine' },
          { name: 'Black', hex: '#0B0B0B', img: 'black' },
          { name: 'Gold', hex: '#C8962E', img: 'gold' },
          { name: 'Silver', hex: '#B9B9BC', img: 'silver' },
        ],
      },
    },
    {
      id: 'wedding',
      stage: { tall: true, wide: true }, // painted scenes with an open gap for the words (public/img/fest/wedding-tall-*, wedding-wide-*)
      art: 'A painted wedding by the sea under a blush sandstone arch draped in chiffon: the couple hand in hand beneath a canopy of white roses and jasmine, guests in soft pastels either side',
      name: 'The Wedding',
      kicker: 'A sundowner wedding by the sea',
      day: 2,
      date: 'Sat 27 Feb 2027',
      venue: 'Beach lawn',
      grade: 'pastel-cool',
      img: 'mandap',
      wardrobe: {
        line: 'Pastel elegance.',
        detail: 'Soft pastels in plain, flowing fabrics; no loud prints, please. Light, breathable fabrics are kindest on the beach lawn in the afternoon sun.',
        chips: [
          // the wedding colour palette: soft pastels (sent by the couple, 9 Dec 2026)
          { name: 'Sage', hex: '#9AAA8A' },
          { name: 'Mint', hex: '#C3D7C4' },
          { name: 'Ivory', hex: '#F3E7D6' },
          { name: 'Champagne', hex: '#DCC6AF' },
          { name: 'Blush', hex: '#EBC1C1' },
          { name: 'Peach', hex: '#EFC1A6' },
          { name: 'Lilac', hex: '#CABBD2' },
          { name: 'Powder blue', hex: '#B3C7DC' },
        ],
      },
    },
    {
      id: 'baarat',
      stage: { tall: true, wide: true }, // painted scenes with an open gap for the words (public/img/fest/baarat-tall-*, baarat-wide-*)
      art: 'A painted Baarat on the beach under a carved palace arch hung with marigolds: the groom on a white horse beneath a gold umbrella, dhol drummers in front and family dancing around him in saffron, coral and teal',
      name: 'Baarat',
      kicker: 'The groom arrives, with the dhol',
      day: 2,
      date: 'Sat 27 Feb 2027',
      venue: null,
      wardrobe: null,
    },
    {
      id: 'hightea',
      stage: { tall: true, wide: true }, // painted scenes with an open gap for the words (public/img/fest/hightea-tall-*, hightea-wide-*)
      art: 'A painted high tea on a garden lawn by the sea at golden hour, under a carved arch hung with jasmine and roses: tiered stands of pastel sweets, brass chai kettles and porcelain cups, guests in soft pastels',
      name: 'High tea',
      kicker: 'Tea and something sweet after the vows',
      day: 2,
      date: 'Sat 27 Feb 2027',
      venue: null,
      wardrobe: null,
    },
  ],

  /* --------------------------------------------------------------------------
     The order of the days (the timeline). time: null renders "time to follow";
     until: an end time. Event times and venues are the couple's (Dec 2026); the
     smaller hours on day two are from their Canva schedule.
     TODO: meals and smaller functions on day one; confirm high tea at 6:00 PM
     (the wedding now runs to 7:00 PM).
  -------------------------------------------------------------------------- */
  days: [
    {
      n: 'Day one',
      short: 'Fri 26',
      date: 'Friday 26 February',
      iso: '2027-02-26',
      // each event is a call sheet of its own: its place, its wardrobe and colours, then its times
      sheets: [
        { event: 'haldi', venue: 'Poolside', items: [{ time: '1:00 PM', until: '4:00 PM', name: 'Haldi' }] },
        { event: 'sangeet', venue: 'Banquet Hall', items: [{ time: '7:00 PM', name: 'Engagement and Sangeet' }] },
      ],
      items: [],
    },
    {
      n: 'Day two',
      short: 'Sat 27',
      date: 'Saturday 27 February',
      iso: '2027-02-27',
      // the whole day is one call sheet: one place, one wardrobe, one palette (the wedding's),
      // then the order of the day. TODO: the Varmala's time.
      sheets: [
        { event: 'wedding', venue: 'Beach side lawn', items: [
          { time: '1:00 PM', name: 'Baarat' },
          { time: null, name: 'Varmala' },
          { time: '3:30 PM', until: '7:00 PM', name: 'Wedding' },
          { time: '7:30 PM', until: '10:30 PM', name: 'Meet & greet' },
        ] },
      ],
      items: [],
    },
    {
      n: 'Day three',
      short: 'Sun 28',
      date: 'Sunday 28 February',
      iso: '2027-02-28',
      items: [
        { time: '10:30 AM', name: 'Check-out', note: 'Safe travels home' },
      ],
    },
  ],

  /* --------------------------------------------------------------------------
     Location. km: null renders "km TBC".
  -------------------------------------------------------------------------- */
  venue: {
    name: 'Dallas Beach Resort',
    area: 'Ashvem, North Goa',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Dallas+Beach+Resort+Ashvem+Goa',
    stay: null, // TODO: hotel block details, booking code and the last date to book
    line: 'On the beach at Ashvem, in North Goa',
    weather: 'Dry and warm: about 32°C by day, 21°C after dark, with a sea breeze. Bring a light layer and sunscreen.',
  },
  // Road distances from OpenStreetMap routing (Dec 2026); drive times allow for
  // ordinary traffic.
  // the nearest railway station: Thivim, on the Konkan Railway, about 22 km by road
  station: { name: 'Thivim', code: 'THVM', km: 22, lat: 15.619, lon: 73.872 },
  airports: [
    {
      id: 'gox',
      code: 'GOX',
      name: 'Mopa',
      full: 'Manohar International Airport, Mopa',
      km: 33,
      time: 'about 45 min',
      via: 'NH 166S, then the Pernem road to the coast',
      directions: 'https://www.google.com/maps/dir/?api=1&origin=Manohar+International+Airport+Mopa+Goa&destination=Dallas+Beach+Resort+Ashvem+Goa',
    },
    {
      id: 'goi',
      code: 'GOI',
      name: 'Dabolim',
      full: 'Goa International Airport, Dabolim',
      km: 59,
      time: 'about 1½ hours',
      via: 'NH 66 over the Zuari and the Mandovi, then Siolim and the Chapora bridge',
      directions: 'https://www.google.com/maps/dir/?api=1&origin=Goa+International+Airport+Dabolim&destination=Dallas+Beach+Resort+Ashvem+Goa',
    },
  ],

  /* --------------------------------------------------------------------------
     RSVP
  -------------------------------------------------------------------------- */
  rsvp: {
    title: 'Confirm your *call time*',
    deadline: '10 January 2027',
    maxGuests: 10,
    days: [
      { key: 'day1', label: 'Day 01', date: 'Fri 26', day: 'Friday 26 Feb', what: 'Tropical Haldi & Red Carpet Cocktail' },
      { key: 'day2', label: 'Day 02', date: 'Sat 27', day: 'Saturday 27 Feb', what: 'Baarat, wedding & evening' },
    ],
    food: [
      { value: 'vegetarian', label: 'Vegetarian' },
      { value: 'non-veg', label: 'Non-veg' },
      { value: 'Jain', label: 'Jain' },
    ],
    submit: 'Send my reply',
    wrap: 'That’s a wrap.',
    wrapSub: 'See you on set.',
  },

  // Who to ask: shown in the end credits, after Special thanks, and in the FAQ. An empty list hides them.
  contacts: [
    { name: 'Nikhila Jadhav', phone: '9820477802' },
    { name: 'Om Adhav', phone: '8857022995' },
  ],

  // Good to know. Only what is already settled; add more as the couple confirm it.
  faq: [
    { q: 'When should we arrive?', a: 'Check in on Friday 26 February. The first call is the Haldi at 1:00 PM by the pool, so aim to land by late morning. Mopa (GOX) is the closer airport; directions from both are under [Goa](#goa).' },
    { q: 'When do we leave?', a: 'Check-out is at 10:30 AM on Sunday 28 February.' },
    { q: 'Which time zone are the times in?', a: 'Every time on this page is Goa time (IST, UTC+5:30).' },
    { q: 'What should I wear?', a: 'Each event has its own wardrobe note on the [call sheets](#callsheets). One rule for the Red Carpet Cocktail: no navy blue, please, as the couple are wearing it.' },
    { q: 'Where do we stay?', a: 'Room details are on their way. We’ll add them here as soon as they are confirmed.' },
    { q: 'When should I reply?', a: 'By 10 January 2027, using the [reply card](#rsvp) on this page. It takes a minute, and you can tell us if you can’t make it.' },
  ],

  credits: [
    { role: 'Starring', name: 'Rajat & Nimisha', big: true },
    { role: 'Produced by', name: 'The Dhir & Jadhav families' },
    { role: 'On location', name: 'Goa, February 2027' },
    { role: 'And', name: 'You, for being in it', em: true },
  ],
  studio: 'A Sosh Media production',
};

if (typeof window !== 'undefined') window.WEDDING = WEDDING;
export default WEDDING;
