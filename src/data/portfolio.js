// All portfolio content lives here, so updating the site never means touching components.

export const profile = {
  name: 'Murali Kumar S',
  firstName: 'Murali',
  lastName: 'Kumar S',
  role: 'Software Development Engineer',
  location: 'Coimbatore, India',
  email: '0904muralikumar@gmail.com',
  site: 'https://buildwithmk.app',
  current: { company: 'Hexite Technology', role: 'SDE Intern' },
  roles: ['mobile apps', 'real-time systems', 'AI pipelines', 'cloud backends'],
  summary:
    'I ship production-ready mobile and web applications, from multilingual AI transcription apps to real-time robotic control dashboards. I work across the stack with React Native, Node.js and Django, build RAG pipelines and LLM-powered features, and take products from code to cloud with Docker, AWS and CI/CD.',
}

export const socials = [
  { label: 'GitHub', handle: '@murali2277', href: 'https://github.com/murali2277', icon: 'github' },
  {
    label: 'LinkedIn',
    handle: 'Murali Kumar S',
    href: 'https://www.linkedin.com/in/murali-kumar-s-12994b291',
    icon: 'linkedin',
  },
  { label: 'LeetCode', handle: 'muralikumars', href: 'https://leetcode.com/u/muralikumars/', icon: 'code' },
  { label: 'Email', handle: '0904muralikumar@gmail.com', href: 'mailto:0904muralikumar@gmail.com', icon: 'mail' },
]

export const stats = [
  { value: 2, suffix: '', label: 'Engineering internships' },
  { value: 3, suffix: '', label: 'React Native apps built' },
  { value: 60, suffix: '+', label: 'Endpoints automated' },
  { value: 8.29, suffix: '', label: 'CGPA, B.E. CSE', decimals: 2 },
]

export const experience = [
  {
    company: 'Hexite Technology',
    role: 'Software Development Engineer Intern',
    period: 'Aug 2026 – Present',
    current: true,
    highlights: ['Zenxscribe', 'Zen Caller', 'Zen Dialer'],
    points: [
      'Developed React Native mobile applications, including Zenxscribe, Zen Caller and Zen Dialer, shipping production-ready features across several business use cases.',
      'Engineered Zenxscribe, a multilingual audio and video transcription platform that handles files, Reels and Shorts, with an offline-first architecture for reliable transcription.',
      'Built Zen Caller for phone and WhatsApp call tracking and recording, with Click-to-Call (C2C) workflows that connect web applications to mobile calling.',
      'Implemented technical and on-page SEO for client websites: content structure, metadata and search engine discoverability.',
    ],
    tags: ['React Native', 'Offline-first', 'Click-to-Call', 'Transcription', 'SEO'],
  },
  {
    company: 'KS Drives',
    role: 'Software Development Engineer Intern',
    period: 'Apr 2025 – Sep 2025',
    highlights: ['6-axis robotic arm'],
    points: [
      'Developed backend systems for a 6-axis robotic arm dashboard, enabling real-time control and telemetry over serial and UDP.',
      'Implemented inverse kinematics and motion profile generation (triangular, trapezoidal, S-curve) to turn Cartesian inputs into joint commands.',
      'Built WebSocket APIs for live status updates, logs and event tracking.',
      'Designed secure authentication with session management, CSRF protection and role-based access to system logs.',
    ],
    tags: ['WebSockets', 'Serial / UDP', 'Inverse Kinematics', 'Motion Profiles', 'RBAC'],
  },
]

export const skillGroups = [
  {
    id: 'languages',
    title: 'Languages',
    color: '#d4ff3f',
    skills: ['Python', 'Core Java', 'JavaScript', 'HTML', 'CSS'],
    note: 'Python and modern JavaScript (ES6+) every day; Java for fundamentals',
  },
  {
    id: 'ai',
    title: 'AI & Automation',
    color: '#b18cff',
    skills: ['RAG Pipelines', 'LLM APIs', 'Qdrant'],
    note: 'Retrieval pipelines, LLM APIs and vector search with Qdrant',
  },
  {
    id: 'backend',
    title: 'Backend',
    color: '#3fe0c5',
    skills: ['Node.js', 'Express.js', 'Django', 'REST APIs', 'Middleware', 'Auth', 'Socket.IO', 'JWT / OAuth2'],
    note: 'APIs, middleware, authentication and real-time sockets',
  },
  {
    id: 'frontend',
    title: 'Frontend',
    color: '#61dafb',
    skills: ['React.js', 'React Native', 'Tailwind CSS'],
    note: 'Web and mobile from one React mental model',
  },
  {
    id: 'databases',
    title: 'Databases',
    color: '#ffb84d',
    skills: ['MySQL', 'MongoDB', 'Supabase', 'Redis'],
    note: 'Relational, document and in-memory stores',
  },
  {
    id: 'cloud',
    title: 'Cloud & DevOps',
    color: '#ff7a59',
    skills: ['AWS', 'Docker', 'Kubernetes', 'Jenkins', 'GitHub Actions', 'CI/CD'],
    note: 'AWS: EC2, S3, VPC, Lambda, EKS',
  },
  {
    id: 'tools',
    title: 'Tools',
    color: '#ff6fb1',
    skills: ['Git', 'GitHub', 'Firebase', 'Swagger', 'Postman'],
    note: 'Version control, API docs and testing',
  },
]

export const projects = [
  {
    title: 'ThinkTrace',
    kind: 'Real-time collaboration platform',
    year: '2026',
    description:
      'Workspace-centric collaboration backend with low-latency chat and collaborative editing over Socket.IO, an AI meeting-intelligence pipeline for transcript summaries and semantic search, and Clerk-based RBAC that keeps workspaces isolated.',
    tags: ['Node.js', 'React', 'MongoDB', 'Redis', 'Socket.IO', 'Clerk', 'LLM APIs'],
    live: 'https://thinktrace-frontend.onrender.com/',
  },
  {
    title: 'NovaNet',
    kind: 'LAN software deployment system',
    year: '2025',
    description:
      'Centralized Python platform that silently installs software across 60+ networked machines. Packages are scanned with the VirusTotal API and verified with cryptographic hashes over chunked transfer, managed from a PyQt5 admin dashboard.',
    tags: ['Python', 'PyQt5', 'VirusTotal API', 'Networking'],
    image: '/assets/novanet.png',
    live: 'https://nova-net.netlify.app/',
    code: 'https://github.com/murali2277/LAN_Auto_Install',
  },
  {
    title: 'Robotic Arm Control',
    kind: '6-axis robot dashboard',
    year: '2025',
    description:
      'Control dashboard for a 6-axis robotic arm: inverse kinematics, motion profiles and live telemetry streamed over WebSockets.',
    tags: ['Robotics', 'Inverse Kinematics', 'WebSockets'],
    image: '/assets/six-axis-robot.png',
    live: 'https://six-axis-frontend.onrender.com/',
    code: 'https://github.com/murali2277/6-axis',
  },
  {
    title: 'Clyra',
    kind: 'Peer-to-peer communication',
    year: '2025',
    description: 'Secure, low-latency WebRTC peer-to-peer communication app with a Node.js signalling backend and a React frontend.',
    tags: ['WebRTC', 'React', 'Node.js', 'Express'],
    image: '/assets/clyra.png',
    live: 'https://clyra-eta.vercel.app/',
    code: 'https://github.com/murali2277/clyra',
  },
  {
    title: 'VScan',
    kind: 'Web vulnerability scanner',
    year: '2025',
    description: 'Vulnerability scanner that probes web applications for common security weaknesses and reports what it finds.',
    tags: ['Python', 'Security', 'Scanning'],
    image: '/assets/vscan.png',
    live: 'https://vulnerabality-scanner-2.onrender.com/',
    code: 'https://github.com/murali2277/vulnerabality-scanner',
  },
  {
    title: 'Bus Live Tracking',
    kind: 'Real-time GPS tracking',
    year: '2024',
    description: 'Real-time bus tracking with GPS integration and Leaflet maps for following routes and schedules.',
    tags: ['GPS', 'Leaflet', 'Real-time'],
    image: '/assets/bus-livetracking.png',
    live: 'https://bus-live-tracking.vercel.app/',
    code: 'https://github.com/murali2277/bus-live-tracking',
  },
  {
    title: 'Bus Attendance',
    kind: 'Automated attendance',
    year: '2024',
    description: 'Automated attendance system that records student presence on college buses.',
    tags: ['Python', 'Automation', 'IoT'],
    image: '/assets/bus-attendance.png',
    live: 'https://bus-attendance-system.vercel.app/',
    code: 'https://github.com/murali2277/Bus_Attendance_System',
  },
]

export const education = [
  {
    school: 'Sri Shakthi Institute of Engineering and Technology',
    degree: 'B.E. Computer Science Engineering (Cyber Security)',
    detail: 'CGPA 8.29',
    period: 'Sep 2023 – Apr 2027',
    place: 'Coimbatore',
  },
  {
    school: "Fusco's Matriculation Higher Secondary School",
    degree: 'Higher Secondary Certificate',
    detail: '80.6%',
    period: 'Jun 2022 – Apr 2023',
    place: 'Madurai',
  },
]

export const navLinks = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'work', label: 'Work' },
  { id: 'contact', label: 'Contact' },
]
