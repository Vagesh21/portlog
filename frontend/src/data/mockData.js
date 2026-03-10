// Mock data for Vagesh Anagani's Cybersecurity Portfolio

export const personalInfo = {
  name: "Vagesh Anagani",
  title: "Cybersecurity & AI Systems Engineer",
  subtitle: "Master's Candidate in Cybersecurity at AIH Melbourne",
  location: "Melbourne, Australia",
  email: "vagesh.anagani@gmail.com",
  phone: "",
  bio: "Ambitious IT professional and Master's candidate in Cybersecurity at AIH Melbourne, with a B.Tech in Information Technology. Hands-on experience across cybersecurity, AI/ML, networking, and full-stack development. Passionate about building secure, intelligent systems — from CCTV AI monitoring platforms to blockchain security solutions. Strong track record across internships, academic projects, and self-driven builds spanning Python, React, Docker, Linux, and cloud infrastructure.",
  github: "https://github.com/Vagesh21",
  linkedin: "https://www.linkedin.com/in/vagesh-anagani-777952240/",
  profileImage: "https://api.dicebear.com/7.x/avataaars/svg?seed=Vagesh"
};

export const skills = [
  { category: "Cybersecurity (Penetration Testing, Threat Management)", level: 90 },
  { category: "Networking (TCP/IP, VLAN, Firewalls)", level: 85 },
  { category: "Python (FastAPI, AI/ML, Scripting)", level: 88 },
  { category: "React & TailwindCSS", level: 80 },
  { category: "MongoDB & SQL Databases", level: 78 },
  { category: "Docker, Linux & Server Management", level: 85 },
  { category: "AI/ML (OpenCV, Claude Vision, Classification)", level: 82 },
  { category: "Blockchain (Ethereum, Smart Contracts)", level: 75 }
];

export const projects = [
  {
    id: 1,
    title: "SENTINEL — AI-Powered CCTV Monitoring",
    description: "Real-time AI-powered CCTV monitoring system with dual TP-Link Tapo cameras via RTSP, Python/OpenCV backend, Claude Vision for scene analysis, face detection, persistent person database, and WebSocket multi-tab dashboard.",
    category: "AI & Security",
    duration: "2024 - Present",
    technologies: ["Python", "OpenCV", "Claude Vision API", "WebSocket", "React", "MongoDB"],
    metrics: {
      security_score: 95,
      vulnerabilities_fixed: 8,
      performance: 92
    },
    status: "Active",
    highlights: [
      "Dual camera RTSP streaming integration",
      "AI-powered scene analysis and threat detection",
      "Face recognition with persistent database",
      "Real-time multi-tab dashboard"
    ]
  },
  {
    id: 2,
    title: "portlog — Cybersecurity Portfolio",
    description: "This portfolio website featuring React frontend, FastAPI backend, MongoDB database, Docker containerization, admin CMS, visitor analytics, and JWT authentication with 2FA.",
    category: "Full-Stack Development",
    duration: "2024 - Present",
    technologies: ["React", "FastAPI", "MongoDB", "Docker", "TailwindCSS", "JWT"],
    metrics: {
      security_score: 92,
      vulnerabilities_fixed: 15,
      performance: 90
    },
    status: "Active",
    highlights: [
      "Complete admin CMS for content management",
      "Real-time visitor analytics dashboard",
      "Secure JWT-based authentication with 2FA",
      "Docker deployment ready"
    ]
  },
  {
    id: 3,
    title: "Blockchain Secure Transaction System",
    description: "Bachelor's capstone project implementing Ethereum-based secure transaction flow with smart contracts for tamper-proof financial operations.",
    category: "Blockchain Security",
    duration: "Dec 2023 - May 2024",
    technologies: ["Ethereum", "Geth", "Smart Contracts", "Solidity", "Python"],
    metrics: {
      security_score: 94,
      vulnerabilities_fixed: 12,
      performance: 88
    },
    status: "Completed",
    highlights: [
      "Ethereum blockchain implementation",
      "Secure smart contract development",
      "Transaction verification system",
      "Security audit and testing"
    ]
  },
  {
    id: 4,
    title: "Cybersecurity Lab Environment",
    description: "Comprehensive security testing environment with Kali Linux, Metasploit, vulnerability scanning tools, and Windows Server 2022 Active Directory with roaming profiles and GPOs.",
    category: "Security Infrastructure",
    duration: "2023 - Present",
    technologies: ["Kali Linux", "Metasploit", "Windows Server 2022", "Active Directory", "GPO"],
    metrics: {
      security_score: 96,
      vulnerabilities_fixed: 30,
      performance: 88
    },
    status: "Active",
    highlights: [
      "Penetration testing environment setup",
      "Active Directory domain configuration",
      "Group Policy management",
      "Vulnerability assessment tooling"
    ]
  }
];

export const certifications = [
  { name: "Introduction to Cybersecurity", issuer: "Cisco", year: 2024, verified: true, color: "#00d4ff" },
  { name: "Cybersecurity Essentials", issuer: "Cisco", year: 2024, verified: true, color: "#10b981" },
  { name: "CyberOps Associate", issuer: "Cisco", year: 2024, verified: true, color: "#06b6d4" },
  { name: "Cyber Threat Management", issuer: "Cisco", year: 2024, verified: true, color: "#0ea5e9" },
  { name: "Cloud Computing", issuer: "NPTEL", year: 2023, verified: true, color: "#8b5cf6" },
  { name: "Android Application Development", issuer: "A.P.S.S.D.C", year: 2023, verified: true, color: "#14b8a6" },
  { name: "Learn Ethical Hacking From Scratch", issuer: "Udemy", year: 2023, verified: true, color: "#f59e0b" },
  { name: "Project Management Professional (PMP)", issuer: "Udemy", year: 2023, verified: true, color: "#ec4899" },
  { name: "Python Programming", issuer: "A.P.S.S.D.C", year: 2022, verified: true, color: "#3b82f6" },
  { name: "AI For Everyone", issuer: "Coursera", year: 2021, verified: true, color: "#ef4444" }
];

export const threatMapData = [
  { id: 1, country: "USA", lat: 37.0902, lng: -95.7129, threats: 1247, severity: "high" },
  { id: 2, country: "China", lat: 35.8617, lng: 104.1954, threats: 892, severity: "high" },
  { id: 3, country: "Russia", lat: 61.5240, lng: 105.3188, threats: 756, severity: "critical" },
  { id: 4, country: "Brazil", lat: -14.2350, lng: -51.9253, threats: 543, severity: "medium" },
  { id: 5, country: "India", lat: 20.5937, lng: 78.9629, threats: 634, severity: "medium" },
  { id: 6, country: "UK", lat: 55.3781, lng: -3.4360, threats: 421, severity: "medium" },
  { id: 7, country: "Germany", lat: 51.1657, lng: 10.4515, threats: 389, severity: "low" },
  { id: 8, country: "Australia", lat: -25.2744, lng: 133.7751, threats: 298, severity: "low" },
  { id: 9, country: "Japan", lat: 36.2048, lng: 138.2529, threats: 512, severity: "medium" },
  { id: 10, country: "France", lat: 46.2276, lng: 2.2137, threats: 367, severity: "low" }
];

export const stats = {
  projectsCompleted: 12,
  certificationsEarned: 10,
  vulnerabilitiesFixed: 65,
  securityScore: 92
};

export const experience = [
  {
    title: "AI CCTV System Developer",
    company: "SENTINEL Project",
    duration: "2024 - Present",
    location: "Melbourne, Australia",
    description: "Designing and building a dual-camera AI surveillance system with real-time scene analysis, face detection, and live dashboard.",
    achievements: [
      "Integrated dual TP-Link Tapo cameras via RTSP",
      "Implemented Claude Vision API for intelligent scene analysis",
      "Built face detection with persistent person database",
      "Created WebSocket-based real-time multi-tab dashboard"
    ]
  },
  {
    title: "Blockchain Developer",
    company: "Bachelor's Capstone Project",
    duration: "Dec 2023 - May 2024",
    description: "Implemented Ethereum-based secure transaction flow as final year project.",
    achievements: [
      "Developed smart contracts for secure transactions",
      "Configured Geth Ethereum node",
      "Implemented transaction verification and auditing",
      "Documented security best practices"
    ]
  },
  {
    title: "Cybersecurity Virtual Intern",
    company: "EduSkills",
    duration: "May 2023 - July 2023",
    description: "Completed security assessments and threat analysis tasks in a virtual internship program.",
    achievements: [
      "Conducted comprehensive security assessments",
      "Performed threat analysis and reporting",
      "Implemented security controls based on ISO 27001",
      "Documented vulnerability findings and remediations"
    ]
  },
  {
    title: "AI & ML Intern",
    company: "TeamYuva Techno Solutions",
    duration: "Aug 2022 - Sep 2022",
    location: "Hyderabad, India",
    description: "Built classification models and ML pipelines using Python in an internship focused on AI/ML applications.",
    achievements: [
      "Developed machine learning classification models",
      "Built data preprocessing and ML pipelines",
      "Implemented pattern recognition algorithms",
      "Collaborated on cross-functional AI projects"
    ]
  }
];

export const education = [
  {
    degree: "Master of Business Information Systems (Cybersecurity)",
    institution: "Australian Institute of Higher Education (AIH)",
    location: "Melbourne, Australia",
    expected: "July 2026",
    current: true
  },
  {
    degree: "B.Tech in Information Technology",
    institution: "SRK Institute Of Technology",
    location: "India",
    completed: "May 2024",
    current: false
  }
];
