import type { BlockId } from './blocks';

export type Badge = 'OPEN SOURCE' | 'PRIVATE' | 'FINALIST' | 'PRE-FINAL' | 'SELECTED' | 'LIVE DEMO';

export interface Project {
  id: string;
  block: BlockId;
  name: string;
  /** ≤ 35 words. */
  what: string;
  /** Short detail shown when the case file is opened. */
  detail: string[];
  stack: string[];
  badges: Badge[];
  /** Must be one of the public repos listed in the brief. Private projects never get one. */
  repo?: string;
  /** GitHub repo name, used for live "last updated" + README. */
  repoName?: string;
  live?: string;
  /** README drawer enabled (repo has a README, verified against GitHub). */
  readme?: boolean;
  /** Skill names (must match entries in skills.ts) for the skills matrix filter. */
  skills: string[];
  /** Named lines for grouped cards. */
  lines?: string[];
}

export const projects: Project[] = [
  // ── 1. SENSE ───────────────────────────────────────────────
  {
    id: 'exoshock',
    block: 'sense',
    name: 'Exoshock',
    what: 'Seat-integrated edge device for driver drowsiness: the camera wakes only when someone sits, then MediaPipe tracks eye closure on a Raspberry Pi.',
    detail: [
      'MediaPipe face-mesh + Eye Aspect Ratio on a Raspberry Pi. An Arduino reads a force-sensitive resistor in the seat and wakes the camera only when someone sits.',
      'Acoustic + haptic alerts, plus an idle-timer alert after 10 minutes seated with no facial-movement event.',
    ],
    stack: ['Python', 'MediaPipe', 'Raspberry Pi', 'Arduino'],
    badges: ['OPEN SOURCE'],
    repo: 'https://github.com/Nileshsrv/exoshock',
    repoName: 'exoshock',
    readme: true,
    skills: ['Python', 'MediaPipe', 'Raspberry Pi', 'Arduino'],
  },
  {
    id: 'mb-target-gps',
    block: 'sense',
    name: 'MB-Target-GPS',
    what: 'Android handheld target locator: point a crosshair at a distant ground point and estimate its latitude and longitude.',
    detail: [
      'Rotation-vector sensors + camera crosshair + GPS estimate lat/long of a distant ground point from camera height, depression angle, and azimuth on the WGS-84 ellipsoid.',
    ],
    stack: ['Kotlin', 'CameraX', 'Fused Location'],
    badges: ['OPEN SOURCE'],
    repo: 'https://github.com/Nileshsrv/MB-Target-GPS',
    repoName: 'MB-Target-GPS',
    readme: true,
    skills: ['Kotlin', 'GPS/GNSS'],
  },
  {
    id: 'agrisense',
    block: 'sense',
    name: 'AgriSense',
    what: 'ESP32 multi-sensor grain-storage monitor that forecasts spoilage risk, with a FastAPI backend and SHA-256 event provenance.',
    detail: ['ESP32 multi-sensor grain-storage monitor forecasting spoilage risk; FastAPI backend with SHA-256 event provenance.'],
    stack: ['ESP32', 'FastAPI'],
    badges: [],
    skills: ['ESP32', 'FastAPI'],
  },
  {
    id: 'school-builds',
    block: 'sense',
    name: 'Pest deterrence · JUKY · E-MAYS',
    what: 'Three early builds behind a District Young Scientist Award, an INSPIRE MANAK grant, and a presentation before the Hon’ble Prime Minister.',
    detail: [
      'Tied to the District Young Scientist Award, the INSPIRE MANAK grant, and a presentation before the Hon’ble Prime Minister at the National Innovation Fair.',
    ],
    lines: [
      'Ultrasonic pest deterrence — acoustic deterrence research.',
      'JUKY — an autonomous IoT agricultural rover.',
      'E-MAYS — a maker platform for student builders.',
    ],
    stack: ['IoT', 'Ultrasonics'],
    badges: [],
    skills: [],
  },

  // ── 2. THINK ───────────────────────────────────────────────
  {
    id: 'walle-eve',
    block: 'think',
    name: 'WALL-E & EVE: Bayesian Pursuit',
    what: 'Pursuit on a procedurally generated 14×14 grid where WALL-E never sees EVE: noisy scans, decoy beacons, and a strict battery budget.',
    detail: [
      'WALL-E gets noisy bearing and signal-strength scans mixed with decoy beacons, under a battery budget (move = 1, scan = 3).',
      'Exact Bayesian filtering, decoy association, information-gain scan planning, and QMDP path planning.',
      'The project README reports 10 tests passing, a 100% capture rate, and 0 battery deaths on its benchmark (as reported by the README, not independently measured here).',
    ],
    stack: ['Python', 'Flask', 'NumPy'],
    badges: ['OPEN SOURCE', 'LIVE DEMO'],
    repo: 'https://github.com/Nileshsrv/Walle-eve',
    repoName: 'Walle-eve',
    live: 'https://walle-eve.netlify.app/',
    readme: true,
    skills: ['Python', 'Flask', 'NumPy', 'Bayesian inference'],
  },
  {
    id: 'pcci',
    block: 'think',
    name: 'PCCI: Packaged Commodity Compliance Intelligence',
    what: 'Checks label declarations — net content, MRP, dates, consumer-care details — against India’s Legal Metrology (Packaged Commodities) Rules, 2011.',
    detail: [
      'Python tool checking label declarations (net content, MRP, manufacturing/expiry dates, consumer-care details) against India’s Legal Metrology (Packaged Commodities) Rules, 2011.',
      'Google Vision OCR + NLP.',
    ],
    stack: ['Python', 'Google Vision OCR', 'NLP'],
    badges: [],
    skills: ['Python', 'OCR', 'NLP'],
  },
  {
    // TODO(nilesh): résumé calls Lattice private but it may appear public on GitHub. Do not link until confirmed.
    id: 'lattice',
    block: 'think',
    name: 'Lattice',
    what: 'Collaborative research workspace linking data, physics tools, and AI into reproducible reports with traceable figures. AI assists, engines calculate.',
    detail: [
      'Collaborative research workspace linking data, physics tools, and AI into reproducible reports with traceable figures.',
      'Principle: “AI assists, engines calculate.”',
    ],
    stack: ['Python'],
    badges: [],
    skills: ['Python'],
  },
  {
    id: 'moirex',
    block: 'think',
    name: 'Physics-Demoire (MoireX)',
    what: 'Non-generative, physics-guided image demoireing in strict FP32, with confidence maps, lossless metadata, and 4K tiled inference.',
    detail: ['Non-generative, physics-guided image demoireing in strict FP32 with confidence maps, lossless metadata, and 4K tiled inference.'],
    stack: ['Python', 'PyTorch'],
    badges: ['PRIVATE'],
    skills: ['Python', 'PyTorch'],
  },
  {
    id: 'translatex',
    block: 'think',
    name: 'TranslateX',
    what: 'Live speech translator that suggests three context-aware replies from recent conversation turns, then speaks them.',
    detail: ['Live speech translator suggesting three context-aware replies from recent conversation turns, with spoken output.'],
    stack: ['Gemini API', 'Speech recognition'],
    badges: ['PRIVATE'],
    skills: ['LLM APIs'],
  },

  {
    id: 'telegram-bots',
    block: 'craft',
    name: 'Telegram Bots + Data API',
    what: 'Telegram bots backed by a database I host myself: the bot pulls its data through APIs. Built as a cybersecurity project.',
    detail: [
      'Telegram bots that fetch their data over APIs from a self-hosted database.',
      'Built as a cybersecurity project.',
    ],
    stack: ['Telegram Bot API', 'REST APIs', 'Hosted database'],
    badges: [],
    skills: ['REST'],
  },

  // ── 3. ACT ─────────────────────────────────────────────────
  {
    id: 'kinetisync',
    block: 'act',
    name: 'KinetiSync: Zero-Code Robot Teaching',
    what: 'Webcam hand gestures drive a robotic arm through servo control and a 3D digital twin; Dynamic Time Warping scores motion fidelity.',
    detail: [
      'Webcam hand gestures drive a robotic arm via servo control and a 3D digital twin.',
      'Dynamic Time Warping measures motion fidelity. Finalist at VINHACK.',
    ],
    stack: ['MediaPipe', 'DTW', 'WebSerial', 'ESP32'],
    badges: ['PRIVATE', 'FINALIST'],
    skills: ['MediaPipe', 'DTW', 'WebSerial', 'ESP32'],
  },
  {
    id: 'roboreach',
    block: 'act',
    name: 'RoboReach',
    what: 'Finalist at Techfest, IIT Bombay.',
    detail: ['RoboReach finalist, Techfest IIT Bombay.'],
    stack: ['Robotics'],
    badges: ['FINALIST'],
    skills: [],
  },
  {
    id: 'wrc-2026',
    block: 'act',
    name: 'TechnoXian World Robotics Championship 2026',
    what: 'Advanced to the quarter-finals.',
    detail: ['Advanced to the quarter-finals.'],
    stack: ['Robotics'],
    badges: [],
    skills: [],
  },
  {
    id: 'robo-events',
    block: 'act',
    name: 'RoboWar · RoboSumo · RoboRace',
    what: 'Prize winner in all three at inter-school robotics competitions.',
    detail: ['Prizes in RoboWar, RoboSumo and RoboRace at inter-school competitions.'],
    stack: ['Robotics'],
    badges: [],
    skills: [],
  },

  // ── 4. CRAFT ───────────────────────────────────────────────
  {
    id: 'thockflow',
    block: 'craft',
    name: 'ThockFlow',
    what: 'Windows 10/11 app that makes a laptop keyboard sound mechanical: 48 switch profiles, spatial audio by physical scan code, auto-mute in calls.',
    detail: [
      '48 switch profiles, layout-independent spatial audio mapped by physical scan codes, per-app profiles with auto-mute in calls, a live taskbar WPM pill, and ambient soundscapes.',
      'Processes keystrokes in memory only; no network at runtime.',
    ],
    stack: ['Python', 'Windows'],
    badges: ['OPEN SOURCE'],
    repo: 'https://github.com/Nileshsrv/ThockFlow',
    repoName: 'ThockFlow',
    readme: true,
    skills: ['Python'],
  },
  {
    id: 'saavn-modern',
    block: 'craft',
    name: 'Saavn Modern & Lyrics Sidekick',
    what: 'Manifest V3 extension that redesigns the JioSaavn web player: glass UI, cover-art ambiance, time-synced lyrics, and a Picture-in-Picture mini player.',
    detail: ['Glass UI, cover-art ambiance, time-synced lyrics, and a Picture-in-Picture mini player for the JioSaavn web player.'],
    stack: ['JavaScript', 'Manifest V3'],
    badges: ['OPEN SOURCE'],
    repo: 'https://github.com/Nileshsrv/jio-saavn-extension',
    repoName: 'jio-saavn-extension',
    readme: true,
    skills: ['JavaScript'],
  },
  {
    id: 'saavlay',
    block: 'craft',
    name: 'Saavlay',
    what: 'Kotlin Android companion that floats synced lyrics over the JioSaavn app using MediaSession and LRCLIB.',
    detail: ['Synced lyrics as a floating overlay on the JioSaavn app via MediaSession + LRCLIB.'],
    stack: ['Kotlin', 'Android', 'MediaSession', 'LRCLIB'],
    badges: ['OPEN SOURCE'],
    repo: 'https://github.com/Nileshsrv/Saavlay',
    repoName: 'Saavlay',
    readme: true,
    skills: ['Kotlin'],
  },

  // ── 5. FRONTIER ────────────────────────────────────────────
  {
    id: 'smart-bandage',
    block: 'frontier',
    name: 'Closed-Loop Transient Smart Bandage',
    what: 'Bioresorbable wound-care concept with bioimpedance, temperature, and pH sensing, a low-power controller, and safety-oriented intervention logic.',
    detail: [
      'Bioresorbable / biodegradable wound-care concept with bioimpedance, temperature, and pH sensing, a low-power controller, and safety-oriented intervention logic.',
      'Finalist, EcoCircuit, Techfest IIT Bombay 2026–27.',
    ],
    stack: ['Bioimpedance', 'Low-power control'],
    badges: ['PRIVATE', 'FINALIST'],
    skills: [],
  },
  {
    id: 'namma-space',
    block: 'frontier',
    name: 'Namma Space',
    what: 'Multi-image room capture, a 3D scene viewer, point-of-interest search, and pathfinding-based indoor navigation.',
    detail: [
      'Multi-image room capture, 3D scene viewer, point-of-interest search, and pathfinding-based indoor navigation.',
      'Gaussian Splatting is being explored; it is not a finished feature.',
    ],
    stack: ['3D capture', 'Pathfinding'],
    badges: ['PRIVATE', 'PRE-FINAL'],
    skills: [],
  },
  {
    id: 'plans-2027',
    block: 'frontier',
    name: 'IEEE/ION PLANS 2027',
    what: 'Paper selected for IEEE/ION PLANS 2027, April 12–15, 2027, Portland, Oregon. Details to be shared when public.',
    detail: [
      'April 12–15, 2027 · Hilton Portland Downtown, Portland, Oregon, USA.',
      'Details to be shared when public.',
    ],
    stack: ['Navigation'],
    badges: ['SELECTED'],
    skills: ['GPS/GNSS'],
  },
];

export const projectsFor = (block: BlockId) => projects.filter((p) => p.block === block);
