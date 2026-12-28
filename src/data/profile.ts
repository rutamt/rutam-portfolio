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
  outside: 'I’m from Richmond, VA. I enjoy spending time with friends both at home and at Purdue. I follow the NBA (mainly for Luka Doncic) and like watching football games as well. I love working on new things and putting time into learning technologies, which is why I began working on RTLMake.',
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
      "Built the game controller for a 4-person team's FPGA Simon game: a 16-state Moore FSM in SystemVerilog that plays up to 99 rounds on a Basys 3.",
      "Wrote the score counter and the top level, which joins 5 teammates' modules with a display digit multiplexer.",
      'Verified the controller, score counter and full design with 3 self-checking testbenches, including a 5-round test driven at the pins.',
      'Got the design running on the board with pin constraints and scripted Vivado flows for building and programming.',
    ],
  },
  {
    role: 'Electrical Subteam Lead',
    org: 'Autonomous Motorsports Purdue',
    start: '2026-01',
    end: null,
    points: [
      'Drew the schematic and chose the switching MOSFETs for an anti-spark PCB the team built, cutting inrush current on battery connection by 90%.',
      'Led the 15-engineer electrical subteam on 2 projects: a custom battery management system (BMS) and an inertial reference system.',
      "Kept both projects' hardware milestones on track, so deliverables were ready on schedule for vehicle testing.",
    ],
  },
  {
    role: 'Programmer',
    org: 'Google Developer Group, Purdue',
    start: '2025-08',
    end: null,
    points: [
      "Built retrieval-augmented generation (RAG) pipelines in Python so LLM answers draw on the team's internal wikis.",
      'With a cross-functional team, built real-time sync features for an app running on Firebase and Google Gemini.',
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
