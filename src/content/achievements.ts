// UNLOCKS wall (real achievements) + the quiet in-site toasts.

export interface Unlock {
  title: string;
  note?: string;
  kind: 'final' | 'award' | 'grant' | 'robotics' | 'leadership';
}

export const unlocks: Unlock[] = [
  // Code Conquest, Shaastra 2027 (IIT Madras): bot programming, rovers. Format per code-conquest.shaastra.org; placing from Nilesh.
  { title: 'Code Conquest · Shaastra 2027', note: 'Finalist · IIT Madras · #3 of 60 teams in prelims', kind: 'final' },
  { title: 'RoboReach', note: 'Finalist · Techfest IIT Bombay', kind: 'final' },
  { title: 'EcoCircuit', note: 'Finalist · Techfest IIT Bombay', kind: 'final' },
  { title: 'Namma Space', note: 'Pre-Final', kind: 'final' },
  { title: 'VINHACK', note: 'Finalist', kind: 'final' },
  { title: 'TechnoXian World Robotics Championship 2026', note: 'Quarter-finals', kind: 'robotics' },
  { title: 'Smart India Hackathon Jr. 2022', note: 'Grand Finalist & Team Leader', kind: 'final' },
  { title: 'Youth Ideathon', note: 'Top 25 (2021) · Top 100 (2023) · Top 250 (2024)', kind: 'final' },
  { title: 'INSPIRE MANAK Grant', note: '₹10,000 · DST, Govt. of India', kind: 'grant' },
  { title: 'District Young Scientist Award', kind: 'award' },
  { title: 'National Innovation Fair', note: 'Presented before the Hon’ble Prime Minister', kind: 'award' },
  { title: 'RoboWar / RoboSumo / RoboRace', note: 'Prizes · inter-school competitions', kind: 'robotics' },
  { title: 'Inter-school Web Development', note: '1st Prize', kind: 'award' },
  { title: 'National Youth Parliament 2024', note: 'Minister of Environment', kind: 'leadership' },
  { title: 'Tech Savvy Star Award', note: '2025–26', kind: 'award' },
  { title: 'STEM volunteer educator', note: 'Certified scribe for students with disabilities', kind: 'leadership' },
];

export const beyondTheLab: string[] = [
  'Infotech Secretary, School Tech Club',
  'Junior inter-school yoga — 1st position',
  '400m athletics',
  'Lead vocalist, Annual Day',
];

export type AchievementId = 'first-boot' | 'visited-block' | 'opened-case' | 'found-uart' | 'all-powered';

export const achievements: Record<AchievementId, string> = {
  'first-boot': 'First boot',
  'visited-block': 'Visited a block',
  'opened-case': 'Opened a case file',
  'found-uart': 'Found the UART terminal',
  'all-powered': '7/7 powered',
};

/** Finals coming up. Shown as boarding passes in the Signal scene. */
export interface Final {
  event: string;
  fest: string;
  where: string;
  line: string;
  stat?: string;
  url?: string;
}

export const finalsSeason: Final[] = [
  {
    event: 'Code Conquest',
    fest: 'Shaastra 2027',
    where: 'IIT Madras',
    line: 'Bot programming: write the code, command the rovers, conquer the map.',
    stat: '#3 of 60 teams in prelims',
    url: 'https://code-conquest.shaastra.org/',
  },
  {
    event: 'EcoCircuit',
    fest: 'Techfest',
    where: 'IIT Bombay',
    line: 'Through to the finals.',
  },
];
