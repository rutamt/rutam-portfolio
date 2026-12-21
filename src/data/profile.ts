// Everything about Rutam that isn't a project. Projects live in content/projects/.
export const profile = {
  name: 'Rutam Tasgaonkar',
  role: 'RTL design & EDA tooling',
  bio: 'Computer engineering student at Purdue. I design digital hardware in Verilog and SystemVerilog, and build the tools to draw and simulate it. I also lead a 15-engineer electrical subteam at Autonomous Motorsports Purdue.',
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
  /** one personal line, shown under Education on Home */
  outside: 'I’m from Richmond, VA. I like high-speed hardware, EVs, F1, the NBA, the NFL, Purdue sports, reading, and food.',
};

export interface ExperienceItem {
  role: string;
  org: string;
  /** 'YYYY-MM' */
  start: string;
  /** 'YYYY-MM', or null for a current position */
  end: string | null;
  /** what was done, in the order a reader should see it */
  points: string[];
}

/** tag buttons on /projects, in this order; every project still lists all its tags as keywords */
export const filterTags = ['Verilog', 'SystemVerilog', 'FPGA', 'RISC-V', 'Verification', 'EDA'];

export const experience: ExperienceItem[] = [
  {
    role: 'SoC Design Engineer',
    org: 'SoC Extension Technologies (Vertically Integrated Projects), Purdue',
    start: '2026-08',
    end: null,
    points: [
      'Designed a 16-state Moore FSM game controller in SystemVerilog for a 4-person team building an FPGA Simon game, playable for up to 99 rounds on a Basys 3.',
      'Wrote the top level integrating 5 teammate modules with a display digit multiplexer, plus the score counter.',
      'Wrote 3 self-checking testbenches for the controller, score counter and full design, with a 5-round pin-level test.',
      'Brought the design up on the board with scripted Vivado build and programming flows and pin constraints.',
    ],
  },
  {
    role: 'Electrical Subteam Lead',
    org: 'Autonomous Motorsports Purdue',
    start: '2026-01',
    end: null,
    points: [
      'Designed the schematic and selected switching MOSFETs for a team-built anti-spark PCB that cut battery-connection inrush current by 90%.',
      'Led a 15-engineer electrical subteam across 2 projects: a custom BMS and an inertial reference system.',
      'Coordinated hardware milestones across both projects, keeping deliverables on schedule for vehicle testing.',
    ],
  },
  {
    role: 'Programmer',
    org: 'Google Developer Group, Purdue',
    start: '2025-08',
    end: null,
    points: [
      'Built Python retrieval-augmented generation (RAG) pipelines that ground LLM answers in internal team wikis.',
      'Developed real-time synchronization features for a Firebase and Google Gemini app with a cross-functional team.',
    ],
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
