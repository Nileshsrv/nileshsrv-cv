// Curated identity facts. Source of truth for every view (board, terminal, plain).
// Never add facts that are not confirmed by Nilesh.

export const identity = {
  name: 'Nilesh Kumar Srivastava',
  shortName: 'Nilesh',
  initials: 'NKS',
  tagline: 'Embedded Systems · Edge AI · Autonomous Robotics',
  subline: 'currently debugging something that worked yesterday.',
  bio: 'First-year B.Tech student at VIT Vellore and embedded-systems developer. Turns sensor data, physical systems, and algorithms into practical solutions across agritech, disaster resilience, vehicular safety, and intelligent automation.',
  based: 'Noida, NCR, India',
  studying: 'VIT Vellore',
  campus: ['Vinnovate IT (AI/ML Domain)', 'E-CELL VIT (Projects Domain)'],
  site: 'nileshsrv.cv',
  siteUrl: 'https://nileshsrv.cv',
  email: 'nileshsrvjul25@gmail.com',
  github: { handle: 'Nileshsrv', url: 'https://github.com/Nileshsrv' },
  linkedin: 'https://www.linkedin.com/in/nilesh-kumar-srivastava/',
  instagram: { handle: 'nileshsrv_0725', url: 'https://instagram.com/nileshsrv_0725' },
  // TODO(nilesh): paste your Spotify profile URL here. Until then the Spotify button shows "soon".
  spotify: null as string | null,
  resume: '/resume.pdf',
} as const;

export interface Experience {
  role: string;
  org: string;
  period: string;
  /** null until confirmed. */
  location: string | null;
  summary: string;
  points: string[];
}

export const experience: Experience[] = [
  {
    role: 'Embedded Systems Engineering Intern',
    org: 'Solkrit',
    period: 'AUG 2026 – Present',
    // TODO(nilesh): README says "Vellore", résumé says "Noida" for the internship location.
    // Show no city on the experience card until confirmed.
    location: null,
    summary:
      'Board bring-up, circuit integration, and product-level validation across hardware/IoT releases.',
    points: [
      'Dynamic GPS polling and geofencing firmware that cut battery draw by more than 40% by avoiding unnecessary GNSS acquisition.',
      'Flash, debug, and bench-test firmware on custom microcontrollers.',
      'Rugged enclosure integration and engineering documentation.',
    ],
  },
];

export const research = {
  status: 'SELECTED' as const,
  venue: 'IEEE/ION PLANS 2027',
  dates: 'April 12–15, 2027',
  place: 'Hilton Portland Downtown, Portland, Oregon, USA',
  // Title is not public. Do not invent one.
  title: null as string | null,
  note: 'Details to be shared when public.',
};

export interface Education {
  what: string;
  where: string;
  when: string;
}

export const education: Education[] = [
  { what: 'B.Tech', where: 'VIT Vellore', when: '2026 – Present' },
  { what: 'CBSE Class XII (PCM + CS)', where: 'Salwan Public School, Mayur Vihar Phase 3', when: '2026' },
  { what: 'CBSE Class X', where: 'Bal Bharati Public School, Noida', when: '2024' },
];
