import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma";
import { connectMongo } from "../config/mongo";
import mongoose from "mongoose";
import { Company } from "../models/Company.model";
import { EmployeeDetail } from "../models/EmployeeDetail.model";
import { Announcement } from "../models/Announcement.model";
import { AuditLog } from "../models/AuditLog.model";
import { DocumentVault } from "../models/DocumentVault.model";
import { OfferLetter } from "../models/OfferLetter.model";

// Deterministic seed avatars
const AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
];

const COMPANY_IMAGES = [
  "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80",
];

export interface SeedCompanyDef {
  id: string;
  name: string;
  domain: string;
  regNumber: string;
  gstNumber: string;
  panNumber: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  directorName: string;
  ceoName: string;
  ctoName: string;
  cooName: string;
  boardMembers: Array<{ name: string; designation: string }>;
  sector: string;
  category: string;
  sectorKey: string;
  description: string;
  rules: string;
  timing: string;
  branches: Array<{
    id: string;
    code: string;
    name: string;
    city: string;
    state: string;
    phone: string;
    isHq: boolean;
  }>;
  departments: Array<{
    code: string;
    name: string;
    headName: string;
    headEmail: string;
    budget: number;
    color: string;
  }>;
  employees: Array<{
    codeSuffix: string;
    firstName: string;
    lastName: string;
    designation: string;
    deptCode: string;
    role: "super_admin" | "admin" | "hr_manager" | "employee";
    gender: "male" | "female";
    ctc: number;
    basic: number;
    hra: number;
    allowance: number;
    bloodGroup: string;
  }>;
  announcements: Array<{
    title: string;
    content: string;
    category: "Policy" | "Facility" | "Culture" | "Benefits" | "Emergency";
    priority: "low" | "medium" | "high";
  }>;
}

export const COMPANIES_TO_SEED: SeedCompanyDef[] = [
  // =========================================================================
  // 5 IT COMPANIES
  // =========================================================================
  {
    id: "comp-it-01",
    name: "Apex Global Cloud Systems Pvt Ltd",
    domain: "apexcloud.com",
    regNumber: "REG-2026-IT01-APEX",
    gstNumber: "29AAACA1122B1Z1",
    panNumber: "AAACA1122B",
    phone: "+91 80 4112 8900",
    address: "Apex Cyber Park, Tower A, Outer Ring Road, Bellandur, Bangalore, Karnataka - 560103",
    city: "Bangalore",
    state: "Karnataka",
    directorName: "Aditya Vikram Roy",
    ceoName: "Aditya Vikram Roy",
    ctoName: "Sameer Kulkarni",
    cooName: "Shalini Nair",
    boardMembers: [
      { name: "Aditya Vikram Roy", designation: "Founder & Executive Chairman" },
      { name: "Dr. Aris Thorne", designation: "Independent Cloud Architecture Advisor" },
      { name: "Shalini Nair", designation: "Director of Global Operations" },
    ],
    sector: "5. Information Technology (IT)",
    category: "Cloud Computing & DevOps",
    sectorKey: "information_technology",
    description: "Enterprise multi-cloud orchestration, automated Kubernetes infrastructure, and site reliability engineering platform.",
    rules: "1. Mandatory multi-factor authentication on all production bastions.\n2. Continuous integration quality gates require 90%+ test coverage.\n3. SOC-2 Type II audit adherence across all client data stores.",
    timing: "09:00 AM - 06:00 PM (Mon-Fri) | 40 Hours Flexible",
    branches: [
      { id: "branch-apx-blr", code: "APX-BLR", name: "Apex Global Cloud HQ - Bangalore", city: "Bangalore", state: "Karnataka", phone: "+91 80 4112 8900", isHq: true },
      { id: "branch-apx-hyd", code: "APX-HYD", name: "Apex Cloud R&D Center - Hyderabad", city: "Hyderabad", state: "Telangana", phone: "+91 40 4112 8901", isHq: false },
    ],
    departments: [
      { code: "APX-ENG", name: "Cloud Infrastructure & SRE", headName: "Sameer Kulkarni", headEmail: "sameer.k@apexcloud.com", budget: 35000000, color: "indigo" },
      { code: "APX-DEV", name: "Full Stack & Microservices", headName: "Priya Sundaram", headEmail: "priya.s@apexcloud.com", budget: 28000000, color: "blue" },
      { code: "APX-SEC", name: "Cloud Security & DevSecOps", headName: "Rohan Deshmukh", headEmail: "rohan.d@apexcloud.com", budget: 18000000, color: "rose" },
      { code: "APX-QA", name: "Automation & Chaos Testing", headName: "Kavita Menon", headEmail: "kavita.m@apexcloud.com", budget: 12000000, color: "amber" },
      { code: "APX-HR", name: "Talent & Cloud People Ops", headName: "Sneha Bansal", headEmail: "sneha.b@apexcloud.com", budget: 8500000, color: "emerald" },
    ],
    employees: [
      { codeSuffix: "1001", firstName: "Aditya", lastName: "Roy", designation: "Chief Executive Officer & Super Admin", deptCode: "APX-ENG", role: "super_admin", gender: "male", ctc: 9500000, basic: 400000, hra: 200000, allowance: 191666, bloodGroup: "O+" },
      { codeSuffix: "1002", firstName: "Sameer", lastName: "Kulkarni", designation: "Chief Technology Officer", deptCode: "APX-ENG", role: "admin", gender: "male", ctc: 7500000, basic: 320000, hra: 160000, allowance: 145000, bloodGroup: "A+" },
      { codeSuffix: "1003", firstName: "Sneha", lastName: "Bansal", designation: "Head of People Operations", deptCode: "APX-HR", role: "hr_manager", gender: "female", ctc: 3600000, basic: 150000, hra: 75000, allowance: 75000, bloodGroup: "B+" },
      { codeSuffix: "1004", firstName: "Priya", lastName: "Sundaram", designation: "Lead Platform Architect", deptCode: "APX-DEV", role: "employee", gender: "female", ctc: 4200000, basic: 180000, hra: 90000, allowance: 80000, bloodGroup: "AB+" },
      { codeSuffix: "1005", firstName: "Rohan", lastName: "Deshmukh", designation: "Staff DevSecOps Engineer", deptCode: "APX-SEC", role: "employee", gender: "male", ctc: 3200000, basic: 140000, hra: 70000, allowance: 56666, bloodGroup: "O-" },
      { codeSuffix: "1006", firstName: "Kavita", lastName: "Menon", designation: "Senior Automation Specialist", deptCode: "APX-QA", role: "employee", gender: "female", ctc: 2400000, basic: 100000, hra: 50000, allowance: 50000, bloodGroup: "A-" },
      { codeSuffix: "1007", firstName: "Arjun", lastName: "Kapoor", designation: "Site Reliability Associate", deptCode: "APX-ENG", role: "employee", gender: "male", ctc: 1400000, basic: 60000, hra: 30000, allowance: 26666, bloodGroup: "B-" },
    ],
    announcements: [
      { title: "Zero-Downtime Migration to Kubernetes v1.31 Complete", content: "All global clusters have successfully migrated with sub-second failover verified.", category: "Facility", priority: "high" },
      { title: "Annual Cloud Innovation Hackathon", content: "Registrations are open for the 48-hour internal cloud hackathon with $25k in prize pool.", category: "Culture", priority: "medium" },
    ],
  },
  {
    id: "comp-it-02",
    name: "NexGen AI Technologies India Ltd",
    domain: "nexgenai.tech",
    regNumber: "REG-2026-IT02-NXG",
    gstNumber: "27AABCN2233C1Z2",
    panNumber: "AABCN2233C",
    phone: "+91 22 6150 4400",
    address: "NexGen AI Hub, 14th Floor, Mindspace Tech Park, Airoli, Navi Mumbai, Maharashtra - 400708",
    city: "Mumbai",
    state: "Maharashtra",
    directorName: "Dr. Siddharth Sen",
    ceoName: "Dr. Siddharth Sen",
    ctoName: "Arunav Sengupta",
    cooName: "Kavita Raman",
    boardMembers: [
      { name: "Dr. Siddharth Sen", designation: "Managing Director & AI Research Fellow" },
      { name: "Arunav Sengupta", designation: "Chief Architect" },
      { name: "Prof. Ananya Mukherjee", designation: "Academic Research Director" },
    ],
    sector: "5. Information Technology (IT)",
    category: "Artificial Intelligence & ML",
    sectorKey: "information_technology",
    description: "Next-generation generative AI foundation models, multi-agent enterprise workflows, and high-throughput vector inference engines.",
    rules: "1. Data privacy: zero customer training without explicit governance sign-off.\n2. Prompt and output safety evaluations required for all deployed models.\n3. Mandatory GPU compute quota budgeting.",
    timing: "09:30 AM - 06:30 PM (Mon-Fri) | 42 Hours Weekly",
    branches: [
      { id: "branch-nxg-mum", code: "NXG-MUM", name: "NexGen AI Headquarters - Mumbai", city: "Mumbai", state: "Maharashtra", phone: "+91 22 6150 4400", isHq: true },
      { id: "branch-nxg-pun", code: "NXG-PUN", name: "NexGen Neural Labs - Pune", city: "Pune", state: "Maharashtra", phone: "+91 20 6150 4401", isHq: false },
    ],
    departments: [
      { code: "NXG-LLM", name: "Foundation Models & Deep Learning", headName: "Arunav Sengupta", headEmail: "arunav.s@nexgenai.tech", budget: 60000000, color: "indigo" },
      { code: "NXG-MLOPS", name: "MLOps & Vector Pipelines", headName: "Tanya Chawla", headEmail: "tanya.c@nexgenai.tech", budget: 32000000, color: "blue" },
      { code: "NXG-APP", name: "Autonomous Enterprise Agents", headName: "Vikram Sethi", headEmail: "vikram.s@nexgenai.tech", budget: 22000000, color: "amber" },
      { code: "NXG-HR", name: "AI Talent & Culture", headName: "Meera Nair", headEmail: "meera.n@nexgenai.tech", budget: 9000000, color: "emerald" },
    ],
    employees: [
      { codeSuffix: "2001", firstName: "Siddharth", lastName: "Sen", designation: "Chief Executive Officer & Super Admin", deptCode: "NXG-LLM", role: "super_admin", gender: "male", ctc: 11000000, basic: 460000, hra: 230000, allowance: 226666, bloodGroup: "B+" },
      { codeSuffix: "2002", firstName: "Arunav", lastName: "Sengupta", designation: "Chief Technology Officer", deptCode: "NXG-LLM", role: "admin", gender: "male", ctc: 8800000, basic: 370000, hra: 185000, allowance: 178333, bloodGroup: "O+" },
      { codeSuffix: "2003", firstName: "Meera", lastName: "Nair", designation: "Director of Talent & People", deptCode: "NXG-HR", role: "hr_manager", gender: "female", ctc: 3800000, basic: 160000, hra: 80000, allowance: 76666, bloodGroup: "A+" },
      { codeSuffix: "2004", firstName: "Tanya", lastName: "Chawla", designation: "Principal MLOps Engineer", deptCode: "NXG-MLOPS", role: "employee", gender: "female", ctc: 4500000, basic: 190000, hra: 95000, allowance: 90000, bloodGroup: "AB+" },
      { codeSuffix: "2005", firstName: "Vikram", lastName: "Sethi", designation: "Senior Autonomous Agent Engineer", deptCode: "NXG-APP", role: "employee", gender: "male", ctc: 3400000, basic: 145000, hra: 72500, allowance: 65833, bloodGroup: "O-" },
      { codeSuffix: "2006", firstName: "Aanya", lastName: "Joshi", designation: "Research Scientist - Neural RAG", deptCode: "NXG-LLM", role: "employee", gender: "female", ctc: 2800000, basic: 120000, hra: 60000, allowance: 53333, bloodGroup: "B-" },
    ],
    announcements: [
      { title: "H100 GPU Cluster Expansion Complete", content: "256 new NVIDIA H100 SXM5 accelerators are now live for training foundation models.", category: "Facility", priority: "high" },
      { title: "Generative AI Research Fellowship 2026", content: "Applications for the internal innovation grant are now accepted.", category: "Benefits", priority: "medium" },
    ],
  },
  {
    id: "comp-it-03",
    name: "CyberShield Infosec Solutions Pvt Ltd",
    domain: "cybershield.io",
    regNumber: "REG-2026-IT03-CSH",
    gstNumber: "36AABCC3344D1Z3",
    panNumber: "AABCC3344D",
    phone: "+91 40 4880 7711",
    address: "CyberShield Fortress, Level 6, HITEC City 2, Madhapur, Hyderabad, Telangana - 500081",
    city: "Hyderabad",
    state: "Telangana",
    directorName: "Rohan Nambiar",
    ceoName: "Rohan Nambiar",
    ctoName: "Zainab Merchant",
    cooName: "Vivek Murthy",
    boardMembers: [
      { name: "Rohan Nambiar", designation: "Executive Chairman & Chief Security Officer" },
      { name: "Zainab Merchant", designation: "Head of Cryptography" },
      { name: "Col. Rajesh Pillai (Retd)", designation: "National Cyber Defense Consultant" },
    ],
    sector: "5. Information Technology (IT)",
    category: "Cybersecurity & Network Defense",
    sectorKey: "information_technology",
    description: "24/7 Managed SOC operations, military-grade penetration testing, zero-trust cryptographic identities, and dark web threat intelligence.",
    rules: "1. Air-gapped protocols for client incident forensic drives.\n2. Security clearances reviewed quarterly.\n3. Zero device connecting to unauthorized Wi-Fi.",
    timing: "24/7 Shift Operations (Rotational) | 40 Hours Weekly",
    branches: [
      { id: "branch-csh-hyd", code: "CSH-HYD", name: "CyberShield SOC Command Center - Hyderabad", city: "Hyderabad", state: "Telangana", phone: "+91 40 4880 7711", isHq: true },
      { id: "branch-csh-blr", code: "CSH-BLR", name: "CyberShield Threat Intel Bureau - Bangalore", city: "Bangalore", state: "Karnataka", phone: "+91 80 4880 7712", isHq: false },
    ],
    departments: [
      { code: "CSH-SOC", name: "Security Operations Center (SOC)", headName: "Zainab Merchant", headEmail: "zainab.m@cybershield.io", budget: 40000000, color: "indigo" },
      { code: "CSH-RED", name: "Offensive Security & Red Team", headName: "Varun Malhotra", headEmail: "varun.m@cybershield.io", budget: 25000000, color: "rose" },
      { code: "CSH-GRC", name: "Governance, Risk & Compliance", headName: "Pooja Hegde", headEmail: "pooja.h@cybershield.io", budget: 14000000, color: "blue" },
      { code: "CSH-HR", name: "Infosec Human Resources", headName: "Sunita Rao", headEmail: "sunita.r@cybershield.io", budget: 7500000, color: "emerald" },
    ],
    employees: [
      { codeSuffix: "3001", firstName: "Rohan", lastName: "Nambiar", designation: "Chief Executive Officer & Super Admin", deptCode: "CSH-SOC", role: "super_admin", gender: "male", ctc: 9800000, basic: 410000, hra: 205000, allowance: 201666, bloodGroup: "O+" },
      { codeSuffix: "3002", firstName: "Zainab", lastName: "Merchant", designation: "Chief Information Security Officer", deptCode: "CSH-SOC", role: "admin", gender: "female", ctc: 8200000, basic: 345000, hra: 172500, allowance: 165833, bloodGroup: "A+" },
      { codeSuffix: "3003", firstName: "Sunita", lastName: "Rao", designation: "Head of People & SecOps Talent", deptCode: "CSH-HR", role: "hr_manager", gender: "female", ctc: 3400000, basic: 145000, hra: 72500, allowance: 65833, bloodGroup: "B+" },
      { codeSuffix: "3004", firstName: "Varun", lastName: "Malhotra", designation: "Lead Ethical Hacker & Red Teamer", deptCode: "CSH-RED", role: "employee", gender: "male", ctc: 4000000, basic: 170000, hra: 85000, allowance: 78333, bloodGroup: "AB+" },
      { codeSuffix: "3005", firstName: "Pooja", lastName: "Hegde", designation: "Senior Compliance Auditor", deptCode: "CSH-GRC", role: "employee", gender: "female", ctc: 2600000, basic: 110000, hra: 55000, allowance: 51666, bloodGroup: "O-" },
      { codeSuffix: "3006", firstName: "Dinesh", lastName: "Karthik", designation: "Tier-2 SOC Threat Analyst", deptCode: "CSH-SOC", role: "employee", gender: "male", ctc: 1800000, basic: 75000, hra: 37500, allowance: 37500, bloodGroup: "A-" },
    ],
    announcements: [
      { title: "ISO 27001:2022 Recertification Achieved", content: "CyberShield has attained 100% compliance across all 93 controls with zero non-conformances.", category: "Policy", priority: "high" },
      { title: "Global Cyber Threat Bulletin: Q4 Ransomware Vectors", content: "Mandatory reading for all SOC engineers on CVE-2026-4412 mitigations.", category: "Emergency", priority: "high" },
    ],
  },
  {
    id: "comp-it-04",
    name: "QuantMatrix FinTech Platforms Pvt Ltd",
    domain: "quantmatrix.com",
    regNumber: "REG-2026-IT04-QNT",
    gstNumber: "06AABCQ4455E1Z4",
    panNumber: "AABCQ4455E",
    phone: "+91 124 490 8822",
    address: "QuantMatrix Tower, Sector 29, Cyber City, Gurugram, Haryana - 122002",
    city: "Gurugram",
    state: "Haryana",
    directorName: "Ishaan Agarwal",
    ceoName: "Ishaan Agarwal",
    ctoName: "Anurag Kashyap",
    cooName: "Nandita Sanyal",
    boardMembers: [
      { name: "Ishaan Agarwal", designation: "Chief Executive Officer & MD" },
      { name: "Nandita Sanyal", designation: "Director of Institutional Markets" },
      { name: "Suresh Tendulkar", designation: "Risk Governance Advisor" },
    ],
    sector: "5. Information Technology (IT)",
    category: "Fintech & Algorithmic Trading",
    sectorKey: "information_technology",
    description: "Ultra-low latency algorithmic trading engines, unified merchant payment rails, and autonomous quantitative risk analytics.",
    rules: "1. No personal devices on high-frequency trading floor.\n2. Insider trading and conflict disclosures submitted every 30 days.\n3. Precision clock synchronization (PTP IEEE 1588) mandatory.",
    timing: "08:30 AM - 05:30 PM (Mon-Fri) | Market Timings",
    branches: [
      { id: "branch-qnt-ggn", code: "QNT-GGN", name: "QuantMatrix Financial Center - Gurugram", city: "Gurugram", state: "Haryana", phone: "+91 124 490 8822", isHq: true },
      { id: "branch-qnt-bom", code: "QNT-BOM", name: "QuantMatrix Exchange Hub - Mumbai", city: "Mumbai", state: "Maharashtra", phone: "+91 22 490 8823", isHq: false },
    ],
    departments: [
      { code: "QNT-TRD", name: "Algorithmic Engine & Trading", headName: "Anurag Kashyap", headEmail: "anurag.k@quantmatrix.com", budget: 50000000, color: "indigo" },
      { code: "QNT-PAY", name: "Payments Rails & Settlement", headName: "Ritika Sen", headEmail: "ritika.s@quantmatrix.com", budget: 30000000, color: "blue" },
      { code: "QNT-RISK", name: "Market Risk & Compliance", headName: "Deepak Bhatia", headEmail: "deepak.b@quantmatrix.com", budget: 16000000, color: "amber" },
      { code: "QNT-HR", name: "Fintech Human Resources", headName: "Ananya Roy", headEmail: "ananya.r@quantmatrix.com", budget: 8000000, color: "emerald" },
    ],
    employees: [
      { codeSuffix: "4001", firstName: "Ishaan", lastName: "Agarwal", designation: "Chief Executive Officer & Super Admin", deptCode: "QNT-TRD", role: "super_admin", gender: "male", ctc: 12500000, basic: 520000, hra: 260000, allowance: 261666, bloodGroup: "O+" },
      { codeSuffix: "4002", firstName: "Anurag", lastName: "Kashyap", designation: "Chief Technology Officer", deptCode: "QNT-TRD", role: "admin", gender: "male", ctc: 9200000, basic: 390000, hra: 195000, allowance: 181666, bloodGroup: "B+" },
      { codeSuffix: "4003", firstName: "Ananya", lastName: "Roy", designation: "Head of People & Culture", deptCode: "QNT-HR", role: "hr_manager", gender: "female", ctc: 3700000, basic: 155000, hra: 77500, allowance: 75833, bloodGroup: "A+" },
      { codeSuffix: "4004", firstName: "Ritika", lastName: "Sen", designation: "VP - Payment Architecture", deptCode: "QNT-PAY", role: "employee", gender: "female", ctc: 4800000, basic: 200000, hra: 100000, allowance: 100000, bloodGroup: "AB+" },
      { codeSuffix: "4005", firstName: "Deepak", lastName: "Bhatia", designation: "Principal Quantitative Risk Modeler", deptCode: "QNT-RISK", role: "employee", gender: "male", ctc: 3800000, basic: 160000, hra: 80000, allowance: 76666, bloodGroup: "O-" },
      { codeSuffix: "4006", firstName: "Manish", lastName: "Tiwari", designation: "C++ Low-Latency Developer", deptCode: "QNT-TRD", role: "employee", gender: "male", ctc: 2600000, basic: 110000, hra: 55000, allowance: 51666, bloodGroup: "B-" },
    ],
    announcements: [
      { title: "Sub-Microsecond Order Routing Live on NSE/BSE", content: "Colocation setup in BKC achieves median tick-to-trade latency of 780 nanoseconds.", category: "Facility", priority: "high" },
      { title: "Annual Performance Bonus Declaration", content: "Q3 performance incentives will be credited alongside the November salary cycle.", category: "Benefits", priority: "medium" },
    ],
  },
  {
    id: "comp-it-05",
    name: "CodeCraft Agile Software Studio",
    domain: "codecraftstudio.com",
    regNumber: "REG-2026-IT05-CDC",
    gstNumber: "33AABCC5566F1Z5",
    panNumber: "AABCC5566F",
    phone: "+91 44 4299 6600",
    address: "CodeCraft Campus, OMR IT Highway, Sholinganallur, Chennai, Tamil Nadu - 600119",
    city: "Chennai",
    state: "Tamil Nadu",
    directorName: "Madhavan Iyer",
    ceoName: "Madhavan Iyer",
    ctoName: "Sudha Ranganathan",
    cooName: "Karan Chhabra",
    boardMembers: [
      { name: "Madhavan Iyer", designation: "Managing Director" },
      { name: "Sudha Ranganathan", designation: "Head of Engineering" },
      { name: "Karan Chhabra", designation: "Head of Client Solutions" },
    ],
    sector: "5. Information Technology (IT)",
    category: "Custom Web & Mobile Engineering",
    sectorKey: "information_technology",
    description: "Product engineering boutique developing reactive web apps, high-speed mobile platforms, and composable digital architectures for Fortune 500s.",
    rules: "1. Code reviews are collaborative and mandatory before merging to main.\n2. Agile standups at 10:00 AM sharp.\n3. Work-life balance protected: zero weekend deployment pings.",
    timing: "10:00 AM - 07:00 PM (Mon-Fri) | 40 Hours Weekly",
    branches: [
      { id: "branch-cdc-che", code: "CDC-CHE", name: "CodeCraft Innovation Studio - Chennai", city: "Chennai", state: "Tamil Nadu", phone: "+91 44 4299 6600", isHq: true },
      { id: "branch-cdc-coi", code: "CDC-COI", name: "CodeCraft Product Hub - Coimbatore", city: "Coimbatore", state: "Tamil Nadu", phone: "+91 422 4299 6601", isHq: false },
    ],
    departments: [
      { code: "CDC-WEB", name: "Modern Web Platforms (Next.js)", headName: "Sudha Ranganathan", headEmail: "sudha.r@codecraftstudio.com", budget: 26000000, color: "indigo" },
      { code: "CDC-MOB", name: "Mobile Apps (iOS & Android)", headName: "Gautam Prasad", headEmail: "gautam.p@codecraftstudio.com", budget: 22000000, color: "blue" },
      { code: "CDC-UX", name: "Product Design & HCI", headName: "Priyanka Ghosh", headEmail: "priyanka.g@codecraftstudio.com", budget: 14000000, color: "purple" },
      { code: "CDC-HR", name: "Developer Experience & People", headName: "Lakshmi Narayanan", headEmail: "lakshmi.n@codecraftstudio.com", budget: 7000000, color: "emerald" },
    ],
    employees: [
      { codeSuffix: "5001", firstName: "Madhavan", lastName: "Iyer", designation: "Chief Executive Officer & Super Admin", deptCode: "CDC-WEB", role: "super_admin", gender: "male", ctc: 8800000, basic: 370000, hra: 185000, allowance: 178333, bloodGroup: "O+" },
      { codeSuffix: "5002", firstName: "Sudha", lastName: "Ranganathan", designation: "Chief Technology Officer", deptCode: "CDC-WEB", role: "admin", gender: "female", ctc: 7200000, basic: 300000, hra: 150000, allowance: 150000, bloodGroup: "A+" },
      { codeSuffix: "5003", firstName: "Lakshmi", lastName: "Narayanan", designation: "Lead People Partner", deptCode: "CDC-HR", role: "hr_manager", gender: "female", ctc: 3200000, basic: 135000, hra: 67500, allowance: 64166, bloodGroup: "B+" },
      { codeSuffix: "5004", firstName: "Gautam", lastName: "Prasad", designation: "Staff Mobile Architect", deptCode: "CDC-MOB", role: "employee", gender: "male", ctc: 3600000, basic: 150000, hra: 75000, allowance: 75000, bloodGroup: "AB+" },
      { codeSuffix: "5005", firstName: "Priyanka", lastName: "Ghosh", designation: "Lead UX Researcher & Designer", deptCode: "CDC-UX", role: "employee", gender: "female", ctc: 2700000, basic: 115000, hra: 57500, allowance: 52500, bloodGroup: "O-" },
      { codeSuffix: "5006", firstName: "Suresh", lastName: "Babu", designation: "Full Stack Engineer (TypeScript)", deptCode: "CDC-WEB", role: "employee", gender: "male", ctc: 1900000, basic: 80000, hra: 40000, allowance: 38333, bloodGroup: "A-" },
    ],
    announcements: [
      { title: "React 19 & Next.js 16 Standardization", content: "All new greenfield client portals will leverage modern server actions and Cache Components.", category: "Policy", priority: "medium" },
      { title: "Quarterly Hack-and-Ship Showcase", content: "Join us in the auditorium on Friday at 4 PM for team demos and pizza.", category: "Culture", priority: "low" },
    ],
  },

  // =========================================================================
  // 3 HOSPITAL / HEALTHCARE COMPANIES
  // =========================================================================
  {
    id: "comp-hosp-01",
    name: "Metropolitan Super-Specialty Hospital & Trauma Center",
    domain: "metropolitanhospital.com",
    regNumber: "REG-2026-HOSP01-MSH",
    gstNumber: "07AABCD8821K1ZX",
    panNumber: "AABCD8821K",
    phone: "+91 11 4988 7700",
    address: "Plot 42, Health City Expressway, Sector 18, New Delhi - 110001",
    city: "New Delhi",
    state: "Delhi",
    directorName: "Dr. Devendra Singhania, MD, FRCS",
    ceoName: "Dr. Devendra Singhania",
    ctoName: "Dr. Rajeshwar Rao, MS",
    cooName: "Col. Sanjeev Khanna",
    boardMembers: [
      { name: "Dr. Devendra Singhania, MD, FRCS", designation: "Chief Medical Director & Chairman" },
      { name: "Dr. Rajeshwar Rao, MS", designation: "Medical Superintendent" },
      { name: "Col. Sanjeev Khanna", designation: "Chief Operating Officer" },
      { name: "Dr. Alok Verma, MCh", designation: "Chief of Surgery" },
    ],
    sector: "1. Healthcare & Pharmaceuticals",
    category: "Multi-Specialty & Tertiary Hospital",
    sectorKey: "healthcare_pharmaceuticals",
    description: "Tertiary-care 500-bed super-specialty hospital, NABH & JCI accredited level-1 trauma care and academic research institute.",
    rules: "1. Strict patient sterility & WHO infection control protocols in all OTs and ICUs.\n2. Emergency code blue alarms take absolute precedence.\n3. Zero compromise on biohazard medical waste segregation.",
    timing: "24/7 Emergency & Inpatient Services (08:00 AM - 08:00 PM OPD)",
    branches: [
      { id: "branch-msh-del", code: "MSH-DEL", name: "Metropolitan Central Hospital - New Delhi", city: "New Delhi", state: "Delhi", phone: "+91 11 4988 7700", isHq: true },
      { id: "branch-msh-ncr", code: "MSH-NCR", name: "Metropolitan Trauma & Rehab - Noida", city: "Noida", state: "Uttar Pradesh", phone: "+91 120 4988 7701", isHq: false },
    ],
    departments: [
      { code: "MSH-CAR", name: "Cardiology & Cardiac Surgery", headName: "Dr. Devendra Singhania", headEmail: "dr.singhania@metropolitanhospital.com", budget: 65000000, color: "rose" },
      { code: "MSH-ICU", name: "Critical Care & ICU", headName: "Dr. Rajeshwar Rao", headEmail: "dr.rao@metropolitanhospital.com", budget: 45000000, color: "indigo" },
      { code: "MSH-EMG", name: "Emergency Medicine & Trauma", headName: "Dr. Alok Verma", headEmail: "dr.verma@metropolitanhospital.com", budget: 35000000, color: "amber" },
      { code: "MSH-NUR", name: "Nursing Administration", headName: "Sister Mary Varghese", headEmail: "mary.v@metropolitanhospital.com", budget: 20000000, color: "emerald" },
      { code: "MSH-HR", name: "Clinical HR & Credentialing", headName: "Ritu Chawla", headEmail: "ritu.c@metropolitanhospital.com", budget: 11000000, color: "blue" },
    ],
    employees: [
      { codeSuffix: "6001", firstName: "Devendra", lastName: "Singhania", designation: "Chief Medical Director & Super Admin", deptCode: "MSH-CAR", role: "super_admin", gender: "male", ctc: 14000000, basic: 580000, hra: 290000, allowance: 296666, bloodGroup: "O+" },
      { codeSuffix: "6002", firstName: "Rajeshwar", lastName: "Rao", designation: "Medical Superintendent", deptCode: "MSH-ICU", role: "admin", gender: "male", ctc: 9500000, basic: 400000, hra: 200000, allowance: 191666, bloodGroup: "A+" },
      { codeSuffix: "6003", firstName: "Ritu", lastName: "Chawla", designation: "Head of Healthcare People Operations", deptCode: "MSH-HR", role: "hr_manager", gender: "female", ctc: 3500000, basic: 150000, hra: 75000, allowance: 66666, bloodGroup: "B+" },
      { codeSuffix: "6004", firstName: "Alok", lastName: "Verma", designation: "Chief Trauma Surgeon & HOD", deptCode: "MSH-EMG", role: "employee", gender: "male", ctc: 7200000, basic: 300000, hra: 150000, allowance: 150000, bloodGroup: "AB+" },
      { codeSuffix: "6005", firstName: "Mary", lastName: "Varghese", designation: "Director of Nursing Services", deptCode: "MSH-NUR", role: "employee", gender: "female", ctc: 2800000, basic: 120000, hra: 60000, allowance: 53333, bloodGroup: "O-" },
      { codeSuffix: "6006", firstName: "Vikramaditya", lastName: "Sharma", designation: "Senior Resident - Cardiology", deptCode: "MSH-CAR", role: "employee", gender: "male", ctc: 2200000, basic: 95000, hra: 47500, allowance: 40833, bloodGroup: "A-" },
      { codeSuffix: "6007", firstName: "Pooja", lastName: "Thomas", designation: "ICU Staff Nurse Grade-I", deptCode: "MSH-ICU", role: "employee", gender: "female", ctc: 850000, basic: 38000, hra: 19000, allowance: 13833, bloodGroup: "B+" },
    ],
    announcements: [
      { title: "JCI Re-accreditation Audit Scheduled Next Week", content: "All clinical heads are requested to ensure documentation and emergency protocols are in top shape.", category: "Policy", priority: "high" },
      { title: "24/7 Stroke Care Unit Inauguration", content: "The new dedicated neuro-interventional cath lab is now operational in Wing C.", category: "Facility", priority: "high" },
    ],
  },
  {
    id: "comp-hosp-02",
    name: "CareMax Oncology & Critical Care Institute",
    domain: "caremaxhealth.org",
    regNumber: "REG-2026-HOSP02-CMX",
    gstNumber: "29AABCC7788G1Z6",
    panNumber: "AABCC7788G",
    phone: "+91 80 4390 1200",
    address: "CareMax Cancer Pavilion, Bannerghatta Road, Bangalore, Karnataka - 560076",
    city: "Bangalore",
    state: "Karnataka",
    directorName: "Dr. Radhika Swaminathan, MD, DM",
    ceoName: "Dr. Radhika Swaminathan",
    ctoName: "Dr. Pradeep Shenoy, MCh",
    cooName: "Brigadier Ramesh Joshi",
    boardMembers: [
      { name: "Dr. Radhika Swaminathan, MD, DM", designation: "Founder & Chief of Medical Oncology" },
      { name: "Dr. Pradeep Shenoy, MCh", designation: "Surgical Oncology Director" },
      { name: "Brigadier Ramesh Joshi", designation: "Chief Administrative Officer" },
    ],
    sector: "1. Healthcare & Pharmaceuticals",
    category: "Specialized Oncology & Cancer Care",
    sectorKey: "healthcare_pharmaceuticals",
    description: "Advanced precision oncology, proton beam therapy, robotic surgical oncology, and compassionate palliative patient care.",
    rules: "1. AERB radiation safety compliance mandatory in all linear accelerator bunkers.\n2. Chemotherapy spill protocol drills held monthly.\n3. Strict multi-disciplinary tumor board consensus on all treatment plans.",
    timing: "08:00 AM - 08:00 PM OPD | 24/7 Emergency Oncology",
    branches: [
      { id: "branch-cmx-blr", code: "CMX-BLR", name: "CareMax Comprehensive Cancer Center - Bangalore", city: "Bangalore", state: "Karnataka", phone: "+91 80 4390 1200", isHq: true },
      { id: "branch-cmx-mys", code: "CMX-MYS", name: "CareMax Daycare Chemo Hub - Mysore", city: "Mysore", state: "Karnataka", phone: "+91 821 4390 1201", isHq: false },
    ],
    departments: [
      { code: "CMX-MED", name: "Medical Oncology & Daycare Chemo", headName: "Dr. Radhika Swaminathan", headEmail: "dr.radhika@caremaxhealth.org", budget: 55000000, color: "indigo" },
      { code: "CMX-SUR", name: "Surgical Oncology & Robotic Unit", headName: "Dr. Pradeep Shenoy", headEmail: "dr.shenoy@caremaxhealth.org", budget: 48000000, color: "rose" },
      { code: "CMX-RAD", name: "Radiation Oncology & CyberKnife", headName: "Dr. Sandeep Hedge", headEmail: "dr.hegde@caremaxhealth.org", budget: 62000000, color: "amber" },
      { code: "CMX-HR", name: "Clinical Staffing & Governance", headName: "Kavitha Sundaram", headEmail: "kavitha.s@caremaxhealth.org", budget: 9500000, color: "emerald" },
    ],
    employees: [
      { codeSuffix: "7001", firstName: "Radhika", lastName: "Swaminathan", designation: "Director General & Super Admin", deptCode: "CMX-MED", role: "super_admin", gender: "female", ctc: 13500000, basic: 560000, hra: 280000, allowance: 285000, bloodGroup: "O+" },
      { codeSuffix: "7002", firstName: "Pradeep", lastName: "Shenoy", designation: "Director - Surgical Oncology", deptCode: "CMX-SUR", role: "admin", gender: "male", ctc: 10200000, basic: 430000, hra: 215000, allowance: 205000, bloodGroup: "A+" },
      { codeSuffix: "7003", firstName: "Kavitha", lastName: "Sundaram", designation: "Head of Medical Administration", deptCode: "CMX-HR", role: "hr_manager", gender: "female", ctc: 3400000, basic: 145000, hra: 72500, allowance: 65833, bloodGroup: "B+" },
      { codeSuffix: "7004", firstName: "Sandeep", lastName: "Hedge", designation: "Senior Radiation Physicist & Oncologist", deptCode: "CMX-RAD", role: "employee", gender: "male", ctc: 6500000, basic: 275000, hra: 137500, allowance: 129166, bloodGroup: "AB+" },
      { codeSuffix: "7005", firstName: "Dr. Ananya", lastName: "Pai", designation: "Fellow in Pediatric Oncology", deptCode: "CMX-MED", role: "employee", gender: "female", ctc: 2400000, basic: 100000, hra: 50000, allowance: 50000, bloodGroup: "O-" },
      { codeSuffix: "7006", firstName: "Suma", lastName: "Rao", designation: "Oncology Chemo Nurse Supervisor", deptCode: "CMX-MED", role: "employee", gender: "female", ctc: 920000, basic: 40000, hra: 20000, allowance: 16666, bloodGroup: "A-" },
    ],
    announcements: [
      { title: "TrueBeam STx Stereotactic Radiosurgery Suite Operational", content: "Sub-millimeter beam accuracy enables single-session outpatient tumor ablations.", category: "Facility", priority: "high" },
      { title: "Compassionate Care and Palliative Workshop", content: "Mandatory CME session for all inpatient nurses on Saturday morning.", category: "Culture", priority: "medium" },
    ],
  },
  {
    id: "comp-hosp-03",
    name: "LifeLine Diagnostic Laboratories & Clinics Network",
    domain: "lifelinediagnostics.com",
    regNumber: "REG-2026-HOSP03-LLD",
    gstNumber: "27AABCL8899H1Z7",
    panNumber: "AABCL8899H",
    phone: "+91 22 2840 5500",
    address: "LifeLine Central Pathology Tower, Bandra East, Mumbai, Maharashtra - 400051",
    city: "Mumbai",
    state: "Maharashtra",
    directorName: "Dr. Ananya Mathur, MD",
    ceoName: "Dr. Ananya Mathur",
    ctoName: "Dr. Tushar Bhatia, MD",
    cooName: "Meenakshi Iyer",
    boardMembers: [
      { name: "Dr. Ananya Mathur, MD", designation: "Managing Director & Chief Pathologist" },
      { name: "Dr. Tushar Bhatia, MD", designation: "Director of Molecular Genetics" },
      { name: "Meenakshi Iyer", designation: "Director of Diagnostic Network" },
    ],
    sector: "1. Healthcare & Pharmaceuticals",
    category: "Pathology & Diagnostic Services",
    sectorKey: "healthcare_pharmaceuticals",
    description: "NABL & CAP accredited central reference laboratory offering over 3,500 routine, specialized, and genomic diagnostic assays.",
    rules: "1. Zero barcode mismatch policy; two-operator verification on all blood tubes.\n2. Internal quality control (IQC) ran every 4 hours on automated analyzers.\n3. Critical panic values called directly to treating physician within 15 minutes.",
    timing: "06:30 AM - 10:00 PM (All 7 Days) | 24/7 Emergency Lab",
    branches: [
      { id: "branch-lld-mum", code: "LLD-MUM", name: "LifeLine Central Reference Lab - Mumbai", city: "Mumbai", state: "Maharashtra", phone: "+91 22 2840 5500", isHq: true },
      { id: "branch-lld-pun", code: "LLD-PUN", name: "LifeLine Imaging & Genomics Hub - Pune", city: "Pune", state: "Maharashtra", phone: "+91 20 2840 5501", isHq: false },
    ],
    departments: [
      { code: "LLD-MOL", name: "Molecular Diagnostics & Next-Gen Sequencing", headName: "Dr. Tushar Bhatia", headEmail: "dr.tushar@lifelinediagnostics.com", budget: 42000000, color: "indigo" },
      { code: "LLD-BIO", name: "Clinical Biochemistry & Automation", headName: "Dr. Shweta Kulkarni", headEmail: "dr.shweta@lifelinediagnostics.com", budget: 30000000, color: "blue" },
      { code: "LLD-HIS", name: "Histopathology & Cytogenetics", headName: "Dr. Ananya Mathur", headEmail: "dr.ananya@lifelinediagnostics.com", budget: 25000000, color: "rose" },
      { code: "LLD-HR", name: "Diagnostic Operations & HR", headName: "Pooja Varma", headEmail: "pooja.v@lifelinediagnostics.com", budget: 7000000, color: "emerald" },
    ],
    employees: [
      { codeSuffix: "8001", firstName: "Ananya", lastName: "Mathur", designation: "Managing Director & Super Admin", deptCode: "LLD-HIS", role: "super_admin", gender: "female", ctc: 9500000, basic: 400000, hra: 200000, allowance: 191666, bloodGroup: "O+" },
      { codeSuffix: "8002", firstName: "Tushar", lastName: "Bhatia", designation: "Chief of Molecular Medicine", deptCode: "LLD-MOL", role: "admin", gender: "male", ctc: 8200000, basic: 345000, hra: 172500, allowance: 165833, bloodGroup: "A+" },
      { codeSuffix: "8003", firstName: "Pooja", lastName: "Varma", designation: "Head of Talent & Laboratory Operations", deptCode: "LLD-HR", role: "hr_manager", gender: "female", ctc: 3200000, basic: 135000, hra: 67500, allowance: 64166, bloodGroup: "B+" },
      { codeSuffix: "8004", firstName: "Shweta", lastName: "Kulkarni", designation: "Lead Clinical Biochemist", deptCode: "LLD-BIO", role: "employee", gender: "female", ctc: 4200000, basic: 180000, hra: 90000, allowance: 80000, bloodGroup: "AB+" },
      { codeSuffix: "8005", firstName: "Abhishek", lastName: "Patel", designation: "Senior Next-Gen Sequencing Technologist", deptCode: "LLD-MOL", role: "employee", gender: "male", ctc: 2100000, basic: 90000, hra: 45000, allowance: 40000, bloodGroup: "O-" },
      { codeSuffix: "8006", firstName: "Sunil", lastName: "Jadhav", designation: "Phlebotomy Team Lead", deptCode: "LLD-BIO", role: "employee", gender: "male", ctc: 750000, basic: 34000, hra: 17000, allowance: 11500, bloodGroup: "A-" },
    ],
    announcements: [
      { title: "NABL Annual Surveillance Audit Cleared With High Honors", content: "Audit commended sample tracking barcode automation and cold chain telemetry.", category: "Policy", priority: "high" },
      { title: "Launch of Comprehensive 120-Gene Hereditary Oncology Panel", content: "Available across all collection centers starting this Monday.", category: "Facility", priority: "medium" },
    ],
  },

  // =========================================================================
  // 4 REAL ESTATE COMPANIES
  // =========================================================================
  {
    id: "comp-re-01",
    name: "Skyline Urban Developers & Infrastructure Pvt Ltd",
    domain: "skylineurban.com",
    regNumber: "REG-2026-RE01-SKY",
    gstNumber: "29AABCS9900I1Z8",
    panNumber: "AABCS9900I",
    phone: "+91 80 4600 3300",
    address: "Skyline Heights, 18th Floor, Embassy Golf Links Business Park, Bangalore - 560071",
    city: "Bangalore",
    state: "Karnataka",
    directorName: "Harshavardhan Reddy",
    ceoName: "Harshavardhan Reddy",
    ctoName: "Ar. Rajesh Bopanna",
    cooName: "Venkatramana Raju",
    boardMembers: [
      { name: "Harshavardhan Reddy", designation: "Chairman & Managing Director" },
      { name: "Ar. Rajesh Bopanna", designation: "Director of Architecture & Master Planning" },
      { name: "Venkatramana Raju", designation: "Director of Civil Infrastructure" },
    ],
    sector: "11. Real Estate & Construction",
    category: "Residential High-Rise & Townships",
    sectorKey: "real_estate_construction",
    description: "Premium sustainable high-rise residential towers, integrated gated townships, and IGBC Platinum green buildings.",
    rules: "1. Zero safety tolerance on construction sites: hard hats, harnesses, and steel-toe boots mandatory.\n2. RERA disclosure timeline compliance non-negotiable.\n3. Third-party concrete cube strength testing for every pour.",
    timing: "09:00 AM - 06:00 PM (Mon-Sat) | 48 Hours Site Weekly",
    branches: [
      { id: "branch-sky-blr", code: "SKY-BLR", name: "Skyline Corporate Headquarters - Bangalore", city: "Bangalore", state: "Karnataka", phone: "+91 80 4600 3300", isHq: true },
      { id: "branch-sky-che", code: "SKY-CHE", name: "Skyline Coastal Township Bureau - Chennai", city: "Chennai", state: "Tamil Nadu", phone: "+91 44 4600 3301", isHq: false },
    ],
    departments: [
      { code: "SKY-CIV", name: "Civil Construction & Engineering", headName: "Venkatramana Raju", headEmail: "raju.v@skylineurban.com", budget: 85000000, color: "indigo" },
      { code: "SKY-ARC", name: "Architecture & Master Planning", headName: "Ar. Rajesh Bopanna", headEmail: "bopanna.r@skylineurban.com", budget: 35000000, color: "blue" },
      { code: "SKY-LND", name: "Land Acquisition & Title Legal", headName: "Sanjay Hegde", headEmail: "sanjay.h@skylineurban.com", budget: 45000000, color: "amber" },
      { code: "SKY-SLS", name: "Residential Sales & CRM", headName: "Tanvi Narang", headEmail: "tanvi.n@skylineurban.com", budget: 20000000, color: "rose" },
      { code: "SKY-HR", name: "Real Estate People & Culture", headName: "Rani Deshmukh", headEmail: "rani.d@skylineurban.com", budget: 9000000, color: "emerald" },
    ],
    employees: [
      { codeSuffix: "9001", firstName: "Harshavardhan", lastName: "Reddy", designation: "Managing Director & Super Admin", deptCode: "SKY-CIV", role: "super_admin", gender: "male", ctc: 12000000, basic: 500000, hra: 250000, allowance: 250000, bloodGroup: "O+" },
      { codeSuffix: "9002", firstName: "Rajesh", lastName: "Bopanna", designation: "Chief Architect & Director", deptCode: "SKY-ARC", role: "admin", gender: "male", ctc: 8500000, basic: 360000, hra: 180000, allowance: 168333, bloodGroup: "A+" },
      { codeSuffix: "9003", firstName: "Rani", lastName: "Deshmukh", designation: "Head of Human Resources", deptCode: "SKY-HR", role: "hr_manager", gender: "female", ctc: 3400000, basic: 145000, hra: 72500, allowance: 65833, bloodGroup: "B+" },
      { codeSuffix: "9004", firstName: "Venkatramana", lastName: "Raju", designation: "Chief Project General Manager", deptCode: "SKY-CIV", role: "employee", gender: "male", ctc: 7500000, basic: 320000, hra: 160000, allowance: 145000, bloodGroup: "AB+" },
      { codeSuffix: "9005", firstName: "Tanvi", lastName: "Narang", designation: "VP - Luxury Sales", deptCode: "SKY-SLS", role: "employee", gender: "female", ctc: 4200000, basic: 180000, hra: 90000, allowance: 80000, bloodGroup: "O-" },
      { codeSuffix: "9006", firstName: "Kishore", lastName: "Gowda", designation: "Senior Site Civil Engineer", deptCode: "SKY-CIV", role: "employee", gender: "male", ctc: 1800000, basic: 75000, hra: 37500, allowance: 37500, bloodGroup: "A-" },
    ],
    announcements: [
      { title: "RERA Approval Granted for Skyline Serenity Phase-3", content: "Construction mobilization to commence across all 4 towers this month.", category: "Policy", priority: "high" },
      { title: "Annual Site Safety Milestone: 2 Million Safe Work Hours", content: "Congratulations to the civil engineering teams at our Whitefield township.", category: "Culture", priority: "medium" },
    ],
  },
  {
    id: "comp-re-02",
    name: "Prestige Landmark Commercial SEZ Parks",
    domain: "prestigelandmark.com",
    regNumber: "REG-2026-RE02-PLM",
    gstNumber: "36AABCP1011J1Z9",
    panNumber: "AABCP1011J",
    phone: "+91 40 4500 8800",
    address: "Prestige Landmark Apex Tower, Financial District, Gachibowli, Hyderabad - 500032",
    city: "Hyderabad",
    state: "Telangana",
    directorName: "Raghavendra Singhania",
    ceoName: "Raghavendra Singhania",
    ctoName: "Eng. Tarun Saxena",
    cooName: "Shikha Roy",
    boardMembers: [
      { name: "Raghavendra Singhania", designation: "Executive Chairman" },
      { name: "Shikha Roy", designation: "Managing Director - Commercial Assets" },
      { name: "Tarun Saxena", designation: "Director of MEP & Smart Infrastructure" },
    ],
    sector: "11. Real Estate & Construction",
    category: "Commercial Grade-A Office Parks",
    sectorKey: "real_estate_construction",
    description: "Developing and operating institutional Grade-A IT parks, SEZ campuses, and LEED Platinum smart corporate office developments.",
    rules: "1. Strict BMS automation calibration for energy conservation.\n2. Tenant fit-out guidelines strictly enforced with architectural approvals.\n3. Fire suppression tests conducted monthly on Sundays.",
    timing: "08:30 AM - 06:30 PM (Mon-Fri) | 45 Hours Weekly",
    branches: [
      { id: "branch-plm-hyd", code: "PLM-HYD", name: "Prestige Landmark SEZ Hub - Hyderabad", city: "Hyderabad", state: "Telangana", phone: "+91 40 4500 8800", isHq: true },
      { id: "branch-plm-blr", code: "PLM-BLR", name: "Prestige Commercial Towers - Bangalore", city: "Bangalore", state: "Karnataka", phone: "+91 80 4500 8801", isHq: false },
    ],
    departments: [
      { code: "PLM-SEZ", name: "SEZ Development & Approvals", headName: "Shikha Roy", headEmail: "shikha.r@prestigelandmark.com", budget: 70000000, color: "indigo" },
      { code: "PLM-MEP", name: "MEP & Building Automation", headName: "Tarun Saxena", headEmail: "tarun.s@prestigelandmark.com", budget: 50000000, color: "blue" },
      { code: "PLM-LES", name: "Corporate Leasing & Portfolio", headName: "Aditi Rao", headEmail: "aditi.r@prestigelandmark.com", budget: 28000000, color: "amber" },
      { code: "PLM-HR", name: "Enterprise Commercial HR", headName: "Gaurav Sen", headEmail: "gaurav.s@prestigelandmark.com", budget: 8500000, color: "emerald" },
    ],
    employees: [
      { codeSuffix: "9101", firstName: "Raghavendra", lastName: "Singhania", designation: "Executive Chairman & Super Admin", deptCode: "PLM-SEZ", role: "super_admin", gender: "male", ctc: 13000000, basic: 540000, hra: 270000, allowance: 273333, bloodGroup: "O+" },
      { codeSuffix: "9102", firstName: "Shikha", lastName: "Roy", designation: "Managing Director - Assets", deptCode: "PLM-SEZ", role: "admin", gender: "female", ctc: 9200000, basic: 390000, hra: 195000, allowance: 181666, bloodGroup: "A+" },
      { codeSuffix: "9103", firstName: "Gaurav", lastName: "Sen", designation: "Head of Human Capital", deptCode: "PLM-HR", role: "hr_manager", gender: "male", ctc: 3500000, basic: 150000, hra: 75000, allowance: 66666, bloodGroup: "B+" },
      { codeSuffix: "9104", firstName: "Tarun", lastName: "Saxena", designation: "VP - MEP & Smart Buildings", deptCode: "PLM-MEP", role: "employee", gender: "male", ctc: 6800000, basic: 290000, hra: 145000, allowance: 131666, bloodGroup: "AB+" },
      { codeSuffix: "9105", firstName: "Aditi", lastName: "Rao", designation: "Director of Enterprise Leasing", deptCode: "PLM-LES", role: "employee", gender: "female", ctc: 4500000, basic: 190000, hra: 95000, allowance: 90000, bloodGroup: "O-" },
      { codeSuffix: "9106", firstName: "Kartik", lastName: "Nair", designation: "Building Management Systems Engineer", deptCode: "PLM-MEP", role: "employee", gender: "male", ctc: 1900000, basic: 80000, hra: 40000, allowance: 38333, bloodGroup: "A-" },
    ],
    announcements: [
      { title: "LEED Zero Carbon Certification Awarded to Campus-1", content: "Prestige Landmark becomes the 1st commercial SEZ in Telangana to achieve net-zero carbon operations.", category: "Facility", priority: "high" },
      { title: "Signing of 500,000 sq ft Anchor Lease with Global Tech Giant", content: "Commencing phased interior handovers starting next quarter.", category: "Policy", priority: "medium" },
    ],
  },
  {
    id: "comp-re-03",
    name: "PrimeLiving Smart City & Villa Township Developers",
    domain: "primeliving.com",
    regNumber: "REG-2026-RE03-PLV",
    gstNumber: "06AABCP1212K1Z0",
    panNumber: "AABCP1212K",
    phone: "+91 124 480 2200",
    address: "PrimeLiving Pavilion, Golf Course Extension Road, Sector 65, Gurugram - 122101",
    city: "Gurugram",
    state: "Haryana",
    directorName: "Manish Malhotra",
    ceoName: "Manish Malhotra",
    ctoName: "Pawan Deshmukh",
    cooName: "Alka Bhatnagar",
    boardMembers: [
      { name: "Manish Malhotra", designation: "Chief Executive Officer & MD" },
      { name: "Alka Bhatnagar", designation: "Director of Luxury Hospitality & Townships" },
      { name: "Pawan Deshmukh", designation: "Director of Smart Infrastructure" },
    ],
    sector: "11. Real Estate & Construction",
    category: "Luxury Villas & Smart Cities",
    sectorKey: "real_estate_construction",
    description: "Architecting ultra-luxury custom villas, bespoke estate residences, and integrated smart-city master townships.",
    rules: "1. Architectural control committee approval required for all facade modifications.\n2. Underground fiber and solar power grid standards strictly maintained.\n3. 24/7 biometric and vehicular RFID perimeter security.",
    timing: "09:30 AM - 06:30 PM (Mon-Sat) | 48 Hours Weekly",
    branches: [
      { id: "branch-plv-ggn", code: "PLV-GGN", name: "PrimeLiving Design Studio & Gallery - Gurugram", city: "Gurugram", state: "Haryana", phone: "+91 124 480 2200", isHq: true },
      { id: "branch-plv-del", code: "PLV-DEL", name: "PrimeLiving Urban Projects - New Delhi", city: "New Delhi", state: "Delhi", phone: "+91 11 480 2201", isHq: false },
    ],
    departments: [
      { code: "PLV-VIL", name: "Villa Engineering & Fine Finishing", headName: "Pawan Deshmukh", headEmail: "pawan.d@primeliving.com", budget: 60000000, color: "indigo" },
      { code: "PLV-SMT", name: "Smart City IoT & Green Grid", headName: "Dr. Alok Nath", headEmail: "alok.n@primeliving.com", budget: 35000000, color: "blue" },
      { code: "PLV-INT", name: "Interior Architecture & Styling", headName: "Natasha Kapoor", headEmail: "natasha.k@primeliving.com", budget: 25000000, color: "purple" },
      { code: "PLV-HR", name: "Township Staffing & Culture", headName: "Sangeeta Roy", headEmail: "sangeeta.r@primeliving.com", budget: 8000000, color: "emerald" },
    ],
    employees: [
      { codeSuffix: "9201", firstName: "Manish", lastName: "Malhotra", designation: "Chief Executive Officer & Super Admin", deptCode: "PLV-VIL", role: "super_admin", gender: "male", ctc: 11500000, basic: 480000, hra: 240000, allowance: 238333, bloodGroup: "O+" },
      { codeSuffix: "9202", firstName: "Alka", lastName: "Bhatnagar", designation: "Chief Operating Officer", deptCode: "PLV-VIL", role: "admin", gender: "female", ctc: 8800000, basic: 370000, hra: 185000, allowance: 178333, bloodGroup: "A+" },
      { codeSuffix: "9203", firstName: "Sangeeta", lastName: "Roy", designation: "Head of People & Operations", deptCode: "PLV-HR", role: "hr_manager", gender: "female", ctc: 3300000, basic: 140000, hra: 70000, allowance: 65000, bloodGroup: "B+" },
      { codeSuffix: "9204", firstName: "Pawan", lastName: "Deshmukh", designation: "VP - Luxury Construction", deptCode: "PLV-VIL", role: "employee", gender: "male", ctc: 6200000, basic: 260000, hra: 130000, allowance: 126666, bloodGroup: "AB+" },
      { codeSuffix: "9205", firstName: "Natasha", lastName: "Kapoor", designation: "Principal Luxury Interior Architect", deptCode: "PLV-INT", role: "employee", gender: "female", ctc: 3800000, basic: 160000, hra: 80000, allowance: 76666, bloodGroup: "O-" },
      { codeSuffix: "9206", firstName: "Mohit", lastName: "Verma", designation: "Smart Home Automation Specialist", deptCode: "PLV-SMT", role: "employee", gender: "male", ctc: 2000000, basic: 85000, hra: 42500, allowance: 39166, bloodGroup: "A-" },
    ],
    announcements: [
      { title: "Groundbreaking of Grand Estate Club & Spa", content: "World-class Olympic swimming pool and concierge facility to be completed by Q3.", category: "Facility", priority: "medium" },
      { title: "PrimeLiving Smart City App v3.0 Released", content: "Residents can now book EV charging bays and clubhouse dining directly from their phone.", category: "Policy", priority: "low" },
    ],
  },
  {
    id: "comp-re-04",
    name: "Imperial Logistics Parks & Warehousing Developments",
    domain: "imperialparks.com",
    regNumber: "REG-2026-RE04-IMP",
    gstNumber: "27AABCI1313L1Z1",
    panNumber: "AABCI1313L",
    phone: "+91 22 2780 9900",
    address: "Imperial Logistics Gateway, JNPT Port Corridor, Nhava Sheva, Navi Mumbai - 400707",
    city: "Navi Mumbai",
    state: "Maharashtra",
    directorName: "Capt. Gurpreet Singh",
    ceoName: "Capt. Gurpreet Singh",
    ctoName: "Sunil Vardhan",
    cooName: "Deepali Joshi",
    boardMembers: [
      { name: "Capt. Gurpreet Singh", designation: "Managing Director" },
      { name: "Sunil Vardhan", designation: "Director of Heavy Engineering" },
      { name: "Deepali Joshi", designation: "Director of Industrial Leasing" },
    ],
    sector: "11. Real Estate & Construction",
    category: "Industrial Logistics & Warehousing Parks",
    sectorKey: "real_estate_construction",
    description: "Building modern Grade-A industrial logistics parks, cold chain fulfillment hubs, and heavy PEB warehousing facilities along freight corridors.",
    rules: "1. NFPA-compliant automated in-rack sprinkler systems mandatory.\n2. Truck loading bay turnaround speed tracked in real time.\n3. Industrial heavy vehicle speed limited to 15 km/h within park boundaries.",
    timing: "24/7 Logistics & Freight Yard Operations",
    branches: [
      { id: "branch-imp-nav", code: "IMP-NAV", name: "Imperial Logistics Hub - Navi Mumbai", city: "Navi Mumbai", state: "Maharashtra", phone: "+91 22 2780 9900", isHq: true },
      { id: "branch-imp-ahm", code: "IMP-AHM", name: "Imperial Cargo Terminal - Ahmedabad", city: "Ahmedabad", state: "Gujarat", phone: "+91 79 2780 9901", isHq: false },
    ],
    departments: [
      { code: "IMP-WAR", name: "Heavy PEB & Warehouse Construction", headName: "Sunil Vardhan", headEmail: "sunil.v@imperialparks.com", budget: 75000000, color: "indigo" },
      { code: "IMP-LOG", name: "Cold Storage & Freight Systems", headName: "Vikram Rathi", headEmail: "vikram.r@imperialparks.com", budget: 45000000, color: "blue" },
      { code: "IMP-SAF", name: "Industrial Safety & Hazmat", headName: "Capt. Anil Mehra", headEmail: "anil.m@imperialparks.com", budget: 18000000, color: "rose" },
      { code: "IMP-HR", name: "Industrial Relations & HR", headName: "Prerna Joshi", headEmail: "prerna.j@imperialparks.com", budget: 8500000, color: "emerald" },
    ],
    employees: [
      { codeSuffix: "9301", firstName: "Gurpreet", lastName: "Singh", designation: "Managing Director & Super Admin", deptCode: "IMP-WAR", role: "super_admin", gender: "male", ctc: 10500000, basic: 440000, hra: 220000, allowance: 215000, bloodGroup: "O+" },
      { codeSuffix: "9302", firstName: "Sunil", lastName: "Vardhan", designation: "Chief Engineering Officer", deptCode: "IMP-WAR", role: "admin", gender: "male", ctc: 8200000, basic: 345000, hra: 172500, allowance: 165833, bloodGroup: "A+" },
      { codeSuffix: "9303", firstName: "Prerna", lastName: "Joshi", designation: "Head of Industrial Relations & HR", deptCode: "IMP-HR", role: "hr_manager", gender: "female", ctc: 3300000, basic: 140000, hra: 70000, allowance: 65000, bloodGroup: "B+" },
      { codeSuffix: "9304", firstName: "Vikram", lastName: "Rathi", designation: "Director of Cold Chain Infrastructure", deptCode: "IMP-LOG", role: "employee", gender: "male", ctc: 5800000, basic: 245000, hra: 122500, allowance: 115833, bloodGroup: "AB+" },
      { codeSuffix: "9305", firstName: "Anil", lastName: "Mehra", designation: "Chief Fire & Industrial Safety Officer", deptCode: "IMP-SAF", role: "employee", gender: "male", ctc: 3500000, basic: 150000, hra: 75000, allowance: 66666, bloodGroup: "O-" },
      { codeSuffix: "9306", firstName: "Ramesh", lastName: "Pawar", designation: "Dock Operations & Yard Supervisor", deptCode: "IMP-LOG", role: "employee", gender: "male", ctc: 1600000, basic: 70000, hra: 35000, allowance: 28333, bloodGroup: "A-" },
    ],
    announcements: [
      { title: "Commissioning of 1,000,000 sq ft JNPT Port Megawarehouse", content: "Direct customs bonded corridor operational for international ocean freight.", category: "Facility", priority: "high" },
      { title: "Forklift and Yard Machinery Telematics Audit", content: "IoT telemetry modules active on all 140 yard vehicles for zero-collision enforcement.", category: "Policy", priority: "medium" },
    ],
  },
];

async function masterSeed() {
  console.log("================================================================================");
  console.log("🚀 MASTER HRMS POLYGLOT SEEDER: PURGING & SEEDING 12 ENTERPRISE COMPANIES");
  console.log("   (5 IT Companies, 3 Hospital Companies, 4 Real Estate Companies)");
  console.log("================================================================================\n");

  const nowEpoch = BigInt(Date.now());
  const nowMs = Date.now();
  const passwordHash = await bcrypt.hash("password123", 10);

  // =========================================================================
  // STEP 1: PURGE ALL POSTGRESQL TABLES
  // =========================================================================
  console.log("🗑️  Step 1: Purging all PostgreSQL tables via Prisma...");
  try {
    const delAttendance = await prisma.attendance.deleteMany({});
    const delLeaves = await prisma.leaveRequest.deleteMany({});
    const delBalances = await prisma.leaveBalance.deleteMany({});
    const delSalaries = await prisma.salarySlip.deleteMany({});
    const delUsers = await prisma.user.deleteMany({});
    const delEmployees = await prisma.employee.deleteMany({});
    const delDepts = await prisma.department.deleteMany({});

    console.log(`   ✔ Purged Attendance:   ${delAttendance.count}`);
    console.log(`   ✔ Purged LeaveRequest: ${delLeaves.count}`);
    console.log(`   ✔ Purged LeaveBalance: ${delBalances.count}`);
    console.log(`   ✔ Purged SalarySlip:   ${delSalaries.count}`);
    console.log(`   ✔ Purged User:         ${delUsers.count}`);
    console.log(`   ✔ Purged Employee:     ${delEmployees.count}`);
    console.log(`   ✔ Purged Department:   ${delDepts.count}`);
    console.log("✔ PostgreSQL purge completed successfully.\n");
  } catch (err: any) {
    console.error("❌ Failed to purge PostgreSQL tables:", err.message);
    throw err;
  }

  // =========================================================================
  // STEP 2: PURGE MONGODB COLLECTIONS (if MongoDB is connected)
  // =========================================================================
  console.log("🗑️  Step 2: Connecting and purging MongoDB Atlas collections...");
  let mongoConnected = false;
  try {
    mongoConnected = await connectMongo();
    if (mongoConnected && mongoose.connection.readyState === 1) {
      await Company.deleteMany({});
      await EmployeeDetail.deleteMany({});
      await Announcement.deleteMany({});
      await AuditLog.deleteMany({});
      await DocumentVault.deleteMany({});
      await OfferLetter.deleteMany({});
      console.log("✔ MongoDB collections purged successfully.\n");
    } else {
      console.log("⚠ MongoDB Atlas not reachable (check IP whitelist: 0.0.0.0/0). Proceeding with PostgreSQL seed.\n");
    }
  } catch (err: any) {
    console.warn("⚠ MongoDB purge skipped:", err.message, "\n");
  }

  // =========================================================================
  // STEP 3: SEED 12 COMPANIES IN POSTGRESQL & MONGODB
  // =========================================================================
  console.log("🌱 Step 3: Seeding 12 Companies with full relational integrity...\n");

  let totalDepts = 0;
  let totalEmps = 0;
  let totalUsers = 0;
  let totalAttendance = 0;
  let totalLeaveBalances = 0;
  let totalLeaveRequests = 0;
  let totalSalarySlips = 0;

  for (let cIdx = 0; cIdx < COMPANIES_TO_SEED.length; cIdx++) {
    const comp = COMPANIES_TO_SEED[cIdx];
    console.log(`[${cIdx + 1}/12] Seeding ${comp.name} (${comp.id}) [Sector: ${comp.sector}]...`);

    // 1. Seed MongoDB Company Document (if Mongo connected)
    if (mongoConnected && mongoose.connection.readyState === 1) {
      try {
        await Company.create({
          companyName: comp.name,
          gstNumber: comp.gstNumber,
          mobileNumber: comp.phone,
          address: comp.address,
          companyLogo: AVATARS[cIdx % AVATARS.length],
          directorName: comp.directorName,
          ceoName: comp.ceoName,
          ctoName: comp.ctoName,
          cooName: comp.cooName,
          boardMembers: comp.boardMembers,
          websiteLink: `https://${comp.domain}`,
          panNumber: comp.panNumber,
          companyImages: COMPANY_IMAGES,
          email: `contact@${comp.domain}`,
          description: comp.description,
          rulesRegulations: comp.rules,
          timing: comp.timing,
          businessSector: comp.sector,
          businessCategory: comp.category,
          sectorKey: comp.sectorKey,
          branches: comp.branches,
          registrationNumber: comp.regNumber,
          createdAt: nowMs,
          updatedAt: nowMs,
        });
      } catch (mErr: any) {
        console.warn(`   ⚠ MongoDB Company insert note: ${mErr.message}`);
      }
    }

    // 2. Build Departments in memory and batch insert
    const deptIdMap = new Map<string, string>(); // code -> id
    const departmentsToCreate: any[] = [];
    for (const d of comp.departments) {
      const deptId = `dept-${d.code.toLowerCase()}`;
      departmentsToCreate.push({
        id: deptId,
        code: d.code,
        name: d.name,
        headName: d.headName,
        headEmail: d.headEmail,
        headAvatar: AVATARS[(totalDepts + 2) % AVATARS.length],
        annualBudget: d.budget,
        color: d.color,
        companyId: comp.id,
        companyName: comp.name,
        createdAt: nowEpoch,
        updatedAt: nowEpoch,
      });
      deptIdMap.set(d.code, deptId);
      totalDepts++;
    }
    await prisma.department.createMany({ data: departmentsToCreate });

    // 3. Build Employees, Users, Attendance, Leaves, Salary in memory
    const employeesToCreate: any[] = [];
    const usersToCreate: any[] = [];
    const attendancesToCreate: any[] = [];
    const leaveBalancesToCreate: any[] = [];
    const leaveRequestsToCreate: any[] = [];
    const salarySlipsToCreate: any[] = [];

    for (let eIdx = 0; eIdx < comp.employees.length; eIdx++) {
      const empDef = comp.employees[eIdx];
      const deptId = deptIdMap.get(empDef.deptCode) || Array.from(deptIdMap.values())[0];
      const empDbId = `emp-${comp.id}-${empDef.codeSuffix.toLowerCase()}`;
      const employeeId = `${comp.branches[0].code}-${empDef.codeSuffix}`;
      const fullName = `${empDef.firstName} ${empDef.lastName}`;
      const email = `${empDef.firstName.toLowerCase()}.${empDef.lastName.toLowerCase()}@${comp.domain}`;
      const phone = `+91 98765 ${Math.floor(10000 + Math.random() * 89999)}`;
      const avatar = AVATARS[(cIdx * 5 + eIdx) % AVATARS.length];
      const dobEpoch = BigInt(nowMs - (28 + eIdx * 2) * 365 * 86400 * 1000);
      const dojEpoch = BigInt(nowMs - (12 + eIdx * 4) * 30 * 86400 * 1000);

      const pfDeduction = Math.round(empDef.basic * 0.12);
      const taxDeduction = Math.round(empDef.basic * 0.15);

      // Employee
      employeesToCreate.push({
        id: empDbId,
        employeeId: employeeId,
        firstName: empDef.firstName,
        lastName: empDef.lastName,
        name: fullName,
        email: email,
        phone: phone,
        gender: empDef.gender,
        dateOfBirth: dobEpoch,
        avatar: avatar,
        departmentId: deptId,
        designation: empDef.designation,
        employmentType: "full_time",
        status: "active",
        dateOfJoining: dojEpoch,
        managerName: eIdx === 0 ? "Board of Directors" : comp.directorName,
        workLocation: `${comp.branches[0].name}, ${comp.city}`,
        ctc: empDef.ctc,
        basicSalary: empDef.basic,
        hra: empDef.hra,
        allowances: empDef.allowance,
        pfDeduction: pfDeduction,
        taxDeduction: taxDeduction,
        companyId: comp.id,
        companyName: comp.name,
        createdAt: nowEpoch,
        updatedAt: nowEpoch,
      });
      totalEmps++;

      // Create Extended Employee Detail in MongoDB (if connected)
      if (mongoConnected && mongoose.connection.readyState === 1) {
        try {
          await EmployeeDetail.create({
            employeeId: employeeId,
            bloodGroup: empDef.bloodGroup,
            address: {
              street: `${101 + eIdx * 12}, High Street Boulevard`,
              city: comp.city,
              state: comp.state,
              postalCode: "560001",
              country: "India",
            },
            emergencyContact: {
              name: `Primary Family (${empDef.lastName})`,
              relationship: "Family Member",
              phone: `+91 98765 000${eIdx}`,
            },
          });
        } catch {}
      }

      // User
      const isPrivileged = empDef.role === "super_admin" || empDef.role === "admin" || empDef.role === "hr_manager";
      if (isPrivileged || eIdx < 4) {
        const userEmail = empDef.role === "super_admin"
          ? `superadmin@${comp.domain}`
          : empDef.role === "hr_manager"
          ? `hr@${comp.domain}`
          : empDef.role === "admin" && eIdx === 1
          ? `manager@${comp.domain}`
          : email;

        usersToCreate.push({
          id: `usr-${empDbId}`,
          email: userEmail,
          passwordHash: passwordHash,
          name: `${fullName}${empDef.role === "super_admin" ? " (Super Admin)" : ""}`,
          role: empDef.role === "super_admin" ? "admin" : empDef.role,
          avatar: avatar,
          companyId: comp.id,
          companyName: comp.name,
          employeeId: empDbId,
          createdAt: nowEpoch,
          updatedAt: nowEpoch,
        });
        totalUsers++;
      }

      // 4. Attendance (past 5 working days)
      for (let dayOffset = 5; dayOffset >= 1; dayOffset--) {
        const dayEpochMs = nowMs - dayOffset * 86400 * 1000;
        const checkInMs = dayEpochMs + 9 * 3600 * 1000 + Math.floor(Math.random() * 15 * 60 * 1000);
        const checkOutMs = checkInMs + 8.5 * 3600 * 1000 + Math.floor(Math.random() * 20 * 60 * 1000);

        attendancesToCreate.push({
          id: `att-${empDbId}-d${dayOffset}`,
          employeeId: empDbId,
          date: BigInt(dayEpochMs),
          checkIn: BigInt(checkInMs),
          checkOut: BigInt(checkOutMs),
          durationHours: 8.5,
          status: "present",
          workMode: dayOffset % 2 === 0 ? "office" : "hybrid",
          ipAddress: `10.0.${cIdx + 1}.${10 + eIdx}`,
          createdAt: nowEpoch,
        });
        totalAttendance++;
      }

      // 5. Leave Balances (4 standard types)
      const leaveTypes = [
        { type: "paid", total: 18, used: eIdx % 3, pending: 0 },
        { type: "sick", total: 12, used: eIdx % 2, pending: 0 },
        { type: "casual", total: 10, used: 1, pending: 0 },
        { type: "maternity", total: 180, used: 0, pending: 0 },
      ];
      for (const lb of leaveTypes) {
        leaveBalancesToCreate.push({
          id: `lb-${empDbId}-${lb.type}`,
          employeeId: empDbId,
          leaveType: lb.type,
          totalDays: lb.total,
          usedDays: lb.used,
          pendingDays: lb.pending,
          createdAt: nowEpoch,
          updatedAt: nowEpoch,
        });
        totalLeaveBalances++;
      }

      // 6. Leave Request
      if (eIdx === 2 || eIdx === 4) {
        leaveRequestsToCreate.push({
          id: `lr-${empDbId}-01`,
          employeeId: empDbId,
          leaveType: "casual",
          startDate: BigInt(nowMs - 14 * 86400 * 1000),
          endDate: BigInt(nowMs - 13 * 86400 * 1000),
          totalDays: 2,
          reason: "Personal family commitment and travel",
          status: "approved",
          approverComments: "Approved by reporting manager.",
          createdAt: nowEpoch - BigInt(20 * 86400 * 1000),
          updatedAt: nowEpoch - BigInt(18 * 86400 * 1000),
        });
        totalLeaveRequests++;
      }

      // 7. Salary Slips (October & November 2026)
      const months = [
        { name: "October", year: 2026, disburseEpoch: BigInt(nowMs - 25 * 86400 * 1000) },
        { name: "November", year: 2026, disburseEpoch: BigInt(nowMs - 2 * 86400 * 1000) },
      ];
      for (const m of months) {
        const grossSalary = empDef.basic + empDef.hra + empDef.allowance;
        const netSalary = grossSalary - pfDeduction - taxDeduction;

        salarySlipsToCreate.push({
          id: `slip-${empDbId}-${m.name.toLowerCase()}-${m.year}`,
          employeeId: empDbId,
          month: m.name,
          year: m.year,
          disbursementDate: m.disburseEpoch,
          basicSalary: empDef.basic,
          hra: empDef.hra,
          allowances: empDef.allowance,
          bonus: 0,
          grossSalary: grossSalary,
          pfDeduction: pfDeduction,
          taxDeduction: taxDeduction,
          netSalary: netSalary,
          status: "paid",
          createdAt: nowEpoch,
        });
        totalSalarySlips++;
      }
    }

    // Execute batch creates in parallel
    await prisma.employee.createMany({ data: employeesToCreate });
    await prisma.user.createMany({ data: usersToCreate });
    await prisma.attendance.createMany({ data: attendancesToCreate });
    await prisma.leaveBalance.createMany({ data: leaveBalancesToCreate });
    if (leaveRequestsToCreate.length > 0) {
      await prisma.leaveRequest.createMany({ data: leaveRequestsToCreate });
    }
    await prisma.salarySlip.createMany({ data: salarySlipsToCreate });

    // 8. Seed MongoDB Announcements & Audit Logs for this company
    if (mongoConnected && mongoose.connection.readyState === 1) {
      try {
        for (const ann of comp.announcements) {
          await Announcement.create({
            title: `[${comp.name.split(" ")[0]}] ${ann.title}`,
            content: ann.content,
            category: ann.category,
            author: comp.directorName,
            date: nowMs,
            priority: ann.priority,
            isActive: true,
            createdAt: nowMs,
          });
        }

        await AuditLog.create({
          userName: `System Genesis (${comp.directorName})`,
          userEmail: `superadmin@${comp.domain}`,
          action: "Registered Enterprise Organization",
          module: "Multi-Tenant Governance",
          timestamp: nowMs,
          details: `Provisioned 100% compliant enterprise database partition for ${comp.name} with ${comp.departments.length} departments and ${comp.employees.length} core personnel.`,
        });
      } catch {}
    }
  }

  console.log("\n================================================================================");
  console.log("🎉 MASTER SEEDING REPORT ACROSS ALL 12 ENTERPRISE COMPANIES:");
  console.log("================================================================================");
  console.log(`   ✔ Companies Configured:     ${COMPANIES_TO_SEED.length} (5 IT, 3 Hospital, 4 Real Estate)`);
  console.log(`   ✔ Departments Seeded:       ${totalDepts}`);
  console.log(`   ✔ Employees Provisioned:    ${totalEmps}`);
  console.log(`   ✔ Relational Users Created: ${totalUsers}`);
  console.log(`   ✔ Attendance Records:       ${totalAttendance}`);
  console.log(`   ✔ Leave Balances Seeded:    ${totalLeaveBalances}`);
  console.log(`   ✔ Leave Requests Seeded:    ${totalLeaveRequests}`);
  console.log(`   ✔ Salary Slips Generated:   ${totalSalarySlips}`);
  console.log(`   ✔ Standard Password:        "password123" for all users`);
  console.log("================================================================================\n");

  process.exit(0);
}

if (require.main === module) {
  masterSeed().catch((err) => {
    console.error("FATAL: Master Seeder encountered an error:", err);
    process.exit(1);
  });
}


