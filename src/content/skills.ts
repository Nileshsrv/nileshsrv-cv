export interface SkillGroup {
  id: string;
  label: string;
  tools: string[];
}

export const skills: SkillGroup[] = [
  { id: 'lang', label: 'Languages', tools: ['Python', 'C', 'C++', 'Java', 'Kotlin', 'JavaScript', 'TypeScript', 'HTML/CSS'] },
  {
    id: 'hw',
    label: 'Embedded & Hardware',
    tools: [
      'ESP32', 'STM32', 'Arduino', 'Raspberry Pi', 'NodeMCU', 'PCA9685', 'I2C/SPI/UART', 'GPS/GNSS',
      'Firmware', 'Bring-up', 'KiCad', 'Tinkercad', 'Mission Planner', 'Soldering', 'SMD rework', '3D modelling',
    ],
  },
  {
    id: 'ai',
    label: 'AI & Vision',
    tools: ['PyTorch', 'OpenCV', 'NumPy', 'MediaPipe', 'Hugging Face', 'OCR', 'NLP', 'Bayesian inference', 'RAG', 'DTW', 'LLM APIs'],
  },
  {
    id: 'web',
    label: 'Web & Backend',
    tools: ['React', 'Tailwind', 'Electron', 'FastAPI', 'Flask', 'REST', 'WebSerial', 'WebRTC', 'Vercel', 'Netlify', 'Cloudflare'],
  },
  {
    id: 'sec',
    label: 'Security & Forensics',
    tools: ['Linux', 'Kali', 'Nmap', 'Wireshark', 'Autopsy', 'OSINT', 'Reconnaissance', 'Digital forensics'],
  },
  { id: 'tools', label: 'Tools', tools: ['Git/GitHub', 'GNU Octave', 'Figma'] },
];
