// The story layer: one day on the line, told in timestamps.
// Narration is voice, not fact. Every factual claim inside it comes from identity.ts / projects.ts.

export type SceneId = 'wake' | 'commute' | 'transit' | 'clockin' | 'signal' | 'offclock' | 'dusk' | 'afterhours' | 'endofline';

export interface Scene {
  id: SceneId;
  n: string;
  time: string;
  place: string;
  title: string;
  file: string;
}

export const scenes: Scene[] = [
  { id: 'wake', n: '01', time: '05:47', place: 'Noida, NCR', title: 'Wake', file: 'scene_01_wake.mp4' },
  { id: 'commute', n: '02', time: '06:12', place: 'Platform 2', title: 'Commute', file: 'scene_02_commute.mp4' },
  { id: 'transit', n: '03', time: '06:20', place: 'Line 1 · Car 4', title: 'In transit', file: 'scene_03_transit.mp4' },
  { id: 'clockin', n: '04', time: '07:05', place: 'Solkrit', title: 'Clock in', file: 'scene_04_clockin.mp4' },
  { id: 'signal', n: '05', time: '13:30', place: 'The lab', title: 'Signal', file: 'scene_05_signal.mp4' },
  { id: 'offclock', n: '06', time: '17:30', place: 'Canteen', title: 'Off the clock', file: 'scene_06_offclock.mp4' },
  { id: 'dusk', n: '07', time: '18:52', place: 'Off the map', title: 'Off the map', file: 'scene_07_offthemap.mp4' },
  { id: 'afterhours', n: '08', time: '21:40', place: 'Dark room', title: 'After hours', file: 'scene_08_afterhours.mp4' },
  { id: 'endofline', n: '09', time: '23:59', place: 'Rooftop', title: 'End of line', file: 'scene_09_endofline.mp4' },
];

export const sceneById = (id: SceneId): Scene => scenes.find((s) => s.id === id)!;

export const monologue = {
  wake: [
    'ik u like scrolling..',
    'keep scrolling this page too :)',
  ],
  commute: {
    head: 'Same train every morning. Different problem every time.',
    lines: [
      'First-year B.Tech at VIT Vellore.',
      'Embedded Systems Engineering Intern at Solkrit.',
      'AI/ML at Vinnovate IT. Projects at E-CELL VIT.',
      'I turn sensor data, physical systems and algorithms into things that work outside a browser tab.',
    ],
    doors: 'Mind the gap.',
  },
  transit: {
    head: 'Next stations: everything I’ve built.',
    sub: 'Keep scrolling. The train does the rest.',
  },
  clockin: {
    head: 'Badge in. Bench on. Flash, probe, repeat.',
    features: 'Three things I obsess over',
  },
  signal: {
    head: 'Some signals take a whole year to arrive.',
  },
  offclock: {
    head: 'Lab’s done. Here’s what refills me.',
    voice: 'Chai first. Then the stuff that isn’t on the résumé.',
  },
  dusk: {
    head: 'Line 1 ends here. The map doesn’t.',
    sub: 'I like adventure: exploring places nobody’s mapped for me yet. Always down for a budget trip.',
  },
  afterhours: {
    head: 'The log of everything that went right.',
  },
  endofline: {
    doodle: 'The platform wall. Everyone who rides leaves a mark.',
    head: 'Last train’s gone.',
    sub: 'Your move.',
    outro: 'The 06:12 leaves tomorrow. It always does.',
  },
} as const;

/** Projects shown as stations in the horizontal ride, in order. Everything else goes to the archive. */
export const stations = [
  'exoshock',
  'walle-eve',
  'kinetisync',
  'mb-target-gps',
  'thockflow',
  'saavn-modern',
  'saavlay',
  'moirex',
  'translatex',
  'telegram-bots',
] as const;

export const archive = ['agrisense', 'school-builds', 'pcci', 'lattice', 'roboreach', 'wrc-2026', 'robo-events'] as const;

export const frontier = ['smart-bandage', 'namma-space'] as const;

export interface Feature {
  n: string;
  title: string;
  line: string;
  tools: string[];
}

export const features: Feature[] = [
  {
    n: '01',
    title: 'Embedded Systems',
    line: 'Bring-up, firmware and power budgets — the parts of a product nobody screenshots.',
    tools: ['ESP32', 'STM32', 'Arduino', 'Raspberry Pi', 'I2C/SPI/UART', 'GPS/GNSS', 'KiCad'],
  },
  {
    n: '02',
    title: 'Edge AI',
    line: 'Vision and inference that run on the device, under noise and a battery budget.',
    tools: ['MediaPipe', 'OpenCV', 'PyTorch', 'Bayesian inference', 'DTW', 'NumPy'],
  },
  {
    n: '03',
    title: 'Autonomous Robotics',
    line: 'Machines that sense, decide and move — from ring bots to gesture-taught arms.',
    tools: ['Servo control', 'PCA9685', 'ESP32', 'WebSerial', 'Mission Planner', '3D modelling'],
  },
];

/** Spare time, in his own words. Shown in the Off the clock scene. */
export const spareTime = {
  music: {
    title: 'Music',
    line: 'I like to sing, and I’d love to jam with people. Always in for a jam.',
    plays: ['Tabla', 'Keyboard (basics)', 'Guitar (learning)'],
  },
  cricket: {
    title: 'Cricket',
    line: 'Right-arm fast bowler. Played inter-section matches, and sometimes on weekends at VIT.',
  },
  travel: {
    title: 'Adventure',
    line: 'Exploring unexplored places, and always down for budget travelling.',
  },
  badminton: {
    title: 'Badminton',
    line: 'The other racket in the bag. Keep the shuttle up as long as you can.',
  },
} as const;
