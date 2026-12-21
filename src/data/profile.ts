import type { Fact } from '../lib/projects';

// Everything about Rutam that isn't a project. Projects live in content/projects/.
export const profile = {
  name: 'Rutam Tasgaonkar',
  role: 'RTL design & EDA tooling',
  bio: 'Computer engineering student at Purdue. I design digital hardware in Verilog and SystemVerilog, and build the tools to draw and simulate it.',
  /** the "project summary" table in the home hero */
  facts: [
    { label: 'focus', value: 'RTL design, FPGA, EDA tools' },
    { label: 'school', value: 'Purdue, B.S. Computer Engineering' },
    { label: 'languages', value: 'Verilog, SystemVerilog, Python, Tcl, C' },
    { label: 'leads', value: 'Electrical subteam of 15, Autonomous Motorsports Purdue' },
  ] satisfies Fact[],
  /** meta description for search results; names the person and the keywords people search */
  seoDescription:
    'Rutam Tasgaonkar is a Purdue computer engineering student who designs digital hardware in Verilog and SystemVerilog and builds EDA tools. See his RTLMake, FPGA and RISC-V projects.',
  location: 'West Lafayette, IN',
  links: {
    github: 'https://github.com/rutamt',
    linkedin: 'https://www.linkedin.com/in/rutam-tasgaonkar/',
    email: 'tasgaonkar.rutam@gmail.com',
  },
  resumePath: '/resume/Rutam_Tasgaonkar_Resume.pdf',
  about: [
    'I’m a computer engineering student at Purdue focused on digital design, RTL, and FPGA systems. I mostly write Verilog and SystemVerilog, plus Python and C.',
    'Outside class I build RTLMake and lead an electrical subteam on an autonomous race car.',
    'I’m from Richmond, VA. I like high-speed hardware, EVs, F1, the NBA, the NFL, Purdue sports, reading, and food.',
  ],
};

export interface ExperienceItem {
  role: string;
  org: string;
  /** 'YYYY-MM' */
  start: string;
  /** 'YYYY-MM', or null for a current position */
  end: string | null;
  summary: string;
}

/** tag buttons on /projects, in this order; every project still lists all its tags as keywords */
export const filterTags = ['Verilog', 'SystemVerilog', 'FPGA', 'RISC-V', 'Verification', 'EDA'];

export const experience: ExperienceItem[] = [
  {
    role: 'SoC Design Engineer',
    org: 'SoC Extension Technologies (Vertically Integrated Projects), Purdue',
    start: '2026-08',
    end: null,
    summary: 'Designed the 16-state Moore FSM game controller in SystemVerilog for a 4-person FPGA Simon game; wrote the top level integrating 5 teammate modules, 3 self-checking testbenches, and brought it up on a Basys 3.',
  },
  {
    role: 'Electrical Subteam Lead',
    org: 'Autonomous Motorsports Purdue',
    start: '2026-01',
    end: null,
    summary: 'Leads 15 engineers across a custom BMS and an inertial reference system; designed an anti-spark PCB that cut inrush current by 90%.',
  },
  {
    role: 'Programmer',
    org: 'Google Developer Group, Purdue',
    start: '2025-08',
    end: null,
    summary: 'Python RAG pipelines over team wikis; real-time sync for a Firebase + Gemini app.',
  },
];

export const education = {
  school: 'Purdue University',
  degree: 'B.S. Computer Engineering',
  coursework: ['Digital Systems Design', 'Data Structures in C', 'Circuit Analysis', 'ASIC Design Lab'],
};

export interface SkillGroup {
  label: string;
  items: string[];
}

export const skills: SkillGroup[] = [
  { label: 'rtl & eda', items: ['Verilog', 'SystemVerilog', 'Vivado', 'Icarus Verilog', 'EPWave'] },
  { label: 'scripting', items: ['Python', 'Tcl', 'Bash', 'Perl', 'C'] },
  { label: 'hardware', items: ['Basys 3 / Artix-7', 'KiCad', 'LTspice'] },
  { label: 'software', items: ['TypeScript', 'React', 'Git', 'GitHub Actions'] },
];
