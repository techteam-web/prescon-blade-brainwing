// Every string in the application, keyed by section id.
//
// LAW 4 — real content only. All copy here is verbatim from the client's vision
// document. Do not paraphrase, do not invent marketing copy, do not add lorem. A slot
// with no content stays structurally empty with a // TODO: client content marker.

import {
  LuLightbulb,
  LuAppWindow,
  LuSunMedium,
  LuShieldCheck,
  LuCloudRain,
  LuDroplets,
  LuRecycle,
  LuLeaf,
  LuTrash2,
  LuZap,
  LuFan,
} from 'react-icons/lu';
import { GROUP_IMAGES } from './groupRenders';

export const LANDING = {

  headline: ['SCULPTED FOR', 'THE DISTINGUISHED,', 'THE INFLUENTIAL,', 'THE POWERFUL.'],
  place: 'Worli Naka',
  enter: 'ENTER EXPERIENCE',
  disclaimer:
    'This presentation is prepared by Prescon Group solely for informational purposes in relation to Prescon Chambers, a proposed commercial development at Worli, Mumbai. This document in meant for internal use only, and does not constitue an offer, invitation, solicitation, or committment of any kind, and shall not be construed as a prospectus, advertisement, or public offering under any applicable law.',
};

// MahaRERA registration line, fixed bottom-right on every screen except the preloader
// gate (see ReraNote.jsx).
export const RERA = { label: 'MahaRERA Registration No.', number: 'PC1170002602854' };

export const GATE = {
  enter: 'ENTER FULLSCREEN',
  // Where fullscreen does not exist (iPhone Safari) the same control simply enters.
  enterPlain: 'ENTER',
  resume: 'RETURN TO FULLSCREEN',
  unsupported: 'Fullscreen is unavailable on this device. The experience continues as is.',
};

export const SITE = 'www.prescon.in';

export const CONTENT = {
  /* ------------------------------------------------------------------- 01 views */
  views: {
    headline: ['THE VIEW FROM', 'EVERY ALTITUDE'],
    body: 'One view, three moods. Watch the city turn from day to evening to twilight.',
    hint: 'Drag to look around · ↑ ↓ to change view',
    empty: 'Panorama pending — drone capture scheduled for this view.',
  },

  /* ----------------------------------------------------------------- 02 profile */
  profile: {
    headline: ['BUSINESS-LIFE,', 'FINELY COMPOSED.'],
    body:
      'Most towers stack offices. Prescon Chambers arranges them with greater ' +
      'intent. It introduces four distinct lifestyle experiences at different ' +
      'altitudes, each one giving the day a finer rhythm.',
    floors: [
      { level: '41F', height: '+165m', label: 'The Sky Chambers' },
      { level: '13F', height: '+50m', label: "The Members' Lounge" },
      { level: '12F', height: '+47m', label: 'The Upper Retreat' },
      { level: 'GL', height: '0m', label: 'The Arrival Gallery' },
    ],
    ranges: [
      { code: '15F–40F', label: 'Office Floors' },
      { code: '1F–11F', label: 'Parking Levels' },
      { code: '-1F/-3F', label: 'Services & Parking' },
    ],
  },

  /* --------------------------------------------------------------- 03 amenities */
  // The four lifestyle experiences, verbatim. Each is a render with its own heading;
  // the page is a gallery, navigated by arrow keys or the on-screen controls.
  gallery: [
    {
      id: 'arrival',
      index: 'The Arrival Gallery',
      level: 'Ground Floor',
      headline: ['FOR BUSINESSES THAT', 'DO NOT MAKE', 'SMALL ENTRANCES'],
      body:
        'An arrival powerful businesses deserve, and then some more. Its Neo Deco ' +
        "language, our contemporary homage to Mumbai's deco legacy, gives the space a " +
        'distinct lifestyle poise while hosting, gathering and leaving a mark of ' +
        'distinction.',
      list: ['Arrival Plaza', 'Garden Court', 'Grand Hall'],
    },
    {
      id: 'retreat',
      index: 'The Upper Retreat',
      level: '12F',
      headline: ['THE VERDANT SIDE', 'OF BUSINESS'],
      body:
        'A double-height entrance hall opens onto an outdoor terrace, framed by travertine ' +
        'flooring and lush mature foliage. More than a café floor, it becomes a greener, ' +
        'more leisurely setting for long lunches, deeper conversations, team gatherings and ' +
        'unhurried strolls.',
      list: ['The Bistro', 'Restaurant & Bar', 'The Sky Garden'],
    },
    {
      id: 'lounge',
      index: "The Members' Lounge",
      level: '13F',
      headline: ['YOUR SECOND OFFICE', 'WITHOUT THE SECOND LEASE'],
      body:
        'A fully serviced business lounge beyond your own office space. From fluted timber ' +
        'columns to cognac leather seating, every detail feels exceptional. Whether it’s ' +
        'quarterly reviews, the next big Unicorn idea, client presentations or channel ' +
        'partner meets, this is where business comes together better.',
      list: ['The Chambers Cafe', 'The Chambers Library', 'Boardroom Suites', 'Screening Room'],
    },
    {
      id: 'crown',
      index: 'The Sky Chambers',
      level: '41F',
      headline: ['LIFE SHOULD MATCH', 'THE SEAT YOU HAVE EARNED.'],
      body:
        "A private members' club at the tower's highest level, designed for those used to " +
        'the finest. Recharge and entertain in spaces crafted in rich materials like ' +
        'Calacatta Viola, Verde Alpi and brushed brass. A privilege that lets life rise to ' +
        'the level you have reached.',
      list: ['Sports Bar', 'Lounge Services', 'Grade A Hospitality', 'Alfresco Seating'],
    },
  ],

  /* ------------------------------------------------------------------- 03 plans */
  plans: {
    tableTitle: 'RERA CARPET AREA',
    units: { sqft: 'SQ.FT', sqm: 'SQ.M' },
  },

  /* ---------------------------------------------------------------- 04 location */
  location: {
    headline: ['BETTER BUSINESS.', 'CLOSER, SWIFTER.'],
    filters: [
      { id: 'residences', label: 'Residences', tone: 'cream' },
      { id: 'hospitality', label: 'Hospitality', tone: 'copper' },
      { id: 'commerce', label: 'Commerce', tone: 'terracotta' },
      { id: 'enterprise', label: 'Enterprise', tone: 'rose' },
      { id: 'connectivity', label: 'Connectivity', tone: 'rose' },
    ],
  },

  /* ------------------------------------------------------------------- 08 group */
  // `headline`, `body` and `stats` are verbatim from the client's "Prescon. Beyond the
  // Ordinary." deck slide. `eyebrow` is still a placeholder — it is NOT verbatim from
  // the vision document, which breaks LAW 4 above on purpose because the menu row
  // ('Prescon Group') had no screen behind it at all. Replace it with verified copy
  // before this reaches a client.
  group: {
    eyebrow: 'About the Developer',
    headline: ['BEYOND THE ORDINARY.'],
    body:
      'Prescon has built its reputation on a more thoughtful way of creating places of ' +
      'value. Across asset classes and geographies, our work is marked by design, ' +
      'reliability and a clear sense of distinction. From townships to high-rises, ' +
      'every project reflects the kind of care that earns enduring trust.',

    stats: [
      { id: 'legacy', to: null, suffix: '', label: 'Legacy spanning over four decades' },
      { id: 'projects', to: 23, suffix: '', label: 'Projects completed' },
      { id: 'families', to: 5000, suffix: '+', label: 'Trusted by over 5,000 families' },
      { id: 'area', to: 5.85, decimals: 2, suffix: 'M+', label: 'Sq. Ft. of total saleable area' },
      { id: 'waterfront', to: null, suffix: '', label: 'Waterfront development — Prescon Midtown Bay, Mahim, Mumbai' },
      { id: 'developments', to: null, suffix: '', label: 'Residential, commercial & township developments' },
      { id: 'township', to: null, suffix: '', label: 'Landmark township development including Prescon Amanha, Goa' },
    ],
    // Images for the frame on the right of the Prescon Group screen, in order. Each is
    // { src, alt, caption?, tag? }, src under /public (caption = plate title, tag = the
    // copper line under it). While this is empty the frame shows
    // numbered placeholder slides (GROUP_PLACEHOLDER_COUNT in Group.jsx).
    // The client's Prescon Group photographs, generated by scripts/ingest-group.mjs
    // (order and crop live in that script's FILES list).
    images: GROUP_IMAGES,
  },
};

/* ------------------------------------------------------------------ 05 features */
// The features deck. One idea per slide, advanced by click, arrow keys or swipe.
// Every string is verbatim from the vision document — this deck is where the material
// that used to be spread across eight separate screens now lives.
export const FEATURE_SLIDES = [
  {
    id: 'design',
    kind: 'columns',
    eyebrow: 'Design & Façade',
    headline: ['SCULPTED, NOT BUILT.'],
    body:
      'A façade composed of fluted copper fins, ribbed champagne metal and dark vein ' +
      'stone. A crown that reveals itself only at the skyline. A jewel-like signature ' +
      'engineered for dusk.',
    columns: [
      { eyebrow: 'FORM', subtitle: 'Sculpted silhouette', body: 'Tapered reveals, deeper setbacks, a defined crown.' },
      { eyebrow: 'MATERIAL', subtitle: 'Crafted, not clad', body: 'Fluted copper fins, ribbed champagne mesh, dark vein stone portals.' },
      { eyebrow: 'PRECISION', subtitle: 'Engineered restraint', body: 'Foster-grade detailing across mullions, reveals & corner geometry.' },
      { eyebrow: 'LIGHT', subtitle: 'A skyline at dusk', body: 'Backlit fins and an illuminated blade edge.' },
    ],
  },
  {
    id: 'systems',
    kind: 'rows',
    eyebrow: 'Tech Specs',
    headline: ['ENGINEERED', 'TO GRADE A.'],
    rows: [
      { label: 'Façade glazing', value: 'Low-E Double Glazed unit (DGU).' },
      { label: 'Power backup', value: '100% DG back up.' },
      { label: 'Elevatoring', value: 'Passenger 10 · Parking level 02 · Fire evacuation 01 · Service 01 · Capacity up to 20 pax · High speed up to 7 m/s · Average wait ≤35 secs at peak · Destination control system.' },
      { label: 'Fire safety', value: '2 fire staircases 2.00 m width · Fire tower comprising 1 fire staircase & 1 fire evacuation lift · Water sprinklers, smoke detectors along with fire escapes as per CFO norms.' },
      { label: 'Indoor air quality', value: 'Comfort & Air Quality designed to ASHRAE Standards · optimal indoor climate of 73.4°F at 55% RH across common areas · fresh air delivery 7.5 CFM/person for common areas.' },
      { label: 'Floor plate', value: 'Approx. 10,000 SF large floor plates with efficient vastu compliant layouts — four offices in low and mid rise zones, two in high rise zones.' },
      { label: 'Parking', value: 'Ratio approx. 1:590 & EV charging facility.' },
      { label: 'Building security', value: '3 tier security system.' },
    ],
  },
  {
    id: 'green',
    kind: 'list',
    eyebrow: 'Sustainability',
    headline: ['GREEN BUILDING FEATURES'],
    stat: { label: 'Certification', value: 'IGBC Platinum (Proposed)' },
    
    items: [
  { icon: LuLightbulb, text: 'Efficient Lighting System Design and Fixtures to Reduce Total Energy Demand' },
  { icon: LuAppWindow, text: 'High Performance Glass to Reduce Internal Heat Gain Through Glazing' },
  { icon: LuSunMedium, text: 'Well Day-Lit Habitats to Enhance the Indoor Environment' },
  { icon: LuShieldCheck, text: 'Low VOC Material to Reduce Adverse Health Impacts for Occupants' },
  { icon: LuCloudRain, text: 'Rainwater Harvesting to Reduce Municipal Water Demand and Maintain the Groundwater Table' },
  { icon: LuDroplets, text: 'Water Efficient Fixtures and Flushing Systems' },
  { icon: LuRecycle, text: 'Waste Water Treatment Plant With Reuse for Landscaping and Flushing' },
  { icon: LuLeaf, text: 'Native Species Landscaping to Reduce Water Demand and Maintain Biodiversity' },
  { icon: LuTrash2, text: 'Centralised Garbage Disposal and Waste Management' },
  { icon: LuZap, text: 'Electric Charging Provision to Encourage Non-Fossil-Fuel Vehicles' },
  { icon: LuFan, text: 'Energy Efficient HVAC to Optimise Consumption' },
],
  },
  {
    id: 'partners',
    kind: 'partners',
    eyebrow: 'Partners',
    headline: ['OUR PARTNERS.', 'A CUT ABOVE THE REST.'],
    body:
      'To craft a tower of this calibre, we have brought together consultants of ' +
      'exceptional standing across every discipline.',
    rows: [
      { name: 'Anupam De & Associates', role: 'Design Architect', credentials: ['One World Centre, Lower Parel', 'Blu Estate & Club, Worli'] },
      { name: 'B.N. Shah & Associates (CY Corp)', role: 'Architect', credentials: ['TMGL Skye, Dadar', 'Purohit, Mahalakshmi'] },
      { name: 'MEP Consultants Pvt. Ltd.', role: 'MEP Consultant', credentials: ['British Gas, Mumbai', 'International Finance Centre for TCGRE, Mumbai'] },
      { name: 'Avante Facades', role: 'Façade Consultant', credentials: ['Allianz Tower, Istanbul', 'Godrej GCR, Gurgaon'] },
      { name: 'STS Consultants LLP', role: 'Structural Consultant', credentials: ['Poonawala SEZ Biotech Park, Pune', 'Rustomjee Panorama, Juhu'] },
      { name: 'Roots Designs', role: 'Landscape Architect', credentials: ['Barclays, Pune', 'Infosys, Bhubaneshwar'] },
      { name: 'Kaizen Design Solutions Pvt. Ltd.', role: 'Green Consultant', credentials: ['20 Opera – Nussar House, Mumbai', 'Kalpataru Paramount, Thane'] },
    ],
  },
];

export const getContent = (id) => CONTENT[id] ?? null;
