import mongoose from "mongoose";
import { env } from "../config/env";
import { prisma } from "../config/prisma";
import { COMPANIES_TO_SEED } from "./seed";
import {
  ChatConversationModel,
  ChatMessageModel,
  ExpenseClaimModel,
  TravelAdvanceModel,
  CorporateCardModel,
  DepartmentBudgetModel,
  TaskModel,
  JobOpeningModel,
  CandidateModel,
  InterviewScheduleModel,
  EmployeeReferralModel,
  ExitCaseModel,
  OkrObjectiveModel,
  AppraisalReviewModel,
  HelpdeskTicketModel,
  KnowledgeBaseArticleModel,
  BroadcastMessageModel,
  BroadcastAuditModel,
  AssetItemModel,
  GatePassModel,
  BranchTransferModel,
} from "../models/FeatureModels";

// Helpers
function getSectorKind(sectorName?: string): "it" | "healthcare" | "real_estate" {
  const s = (sectorName || "").toLowerCase();
  if (s.includes("health") || s.includes("hosp") || s.includes("clinic") || s.includes("medic")) {
    return "healthcare";
  }
  if (s.includes("real") || s.includes("estate") || s.includes("build") || s.includes("town") || s.includes("infra")) {
    return "real_estate";
  }
  return "it";
}

async function runMigration() {
  console.log("=========================================================================");
  console.log("🚀 STARTING FULL FEATURE DATA MIGRATION TO MONGODB ATLAS");
  console.log("=========================================================================");

  // 1. Connect MongoDB
  mongoose.set("strictQuery", true);
  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 15000,
  });
  console.log("✔ Connected to MongoDB Atlas cluster: dynamite_hrms");

  // 2. Fetch all PostgreSQL employees and departments to link relational IDs
  let pgEmployees: any[] = [];
  let pgDepartments: any[] = [];
  try {
    pgEmployees = await prisma.employee.findMany();
    pgDepartments = await prisma.department.findMany();
    console.log(`✔ Read PostgreSQL reference data: ${pgEmployees.length} employees, ${pgDepartments.length} departments`);
  } catch (err: any) {
    console.warn("⚠ Warning: Could not read PostgreSQL data directly, will use seed definitions:", err.message);
  }

  const collectionsCleared = [
    ChatConversationModel,
    ChatMessageModel,
    ExpenseClaimModel,
    TravelAdvanceModel,
    CorporateCardModel,
    DepartmentBudgetModel,
    TaskModel,
    JobOpeningModel,
    CandidateModel,
    InterviewScheduleModel,
    EmployeeReferralModel,
    ExitCaseModel,
    OkrObjectiveModel,
    AppraisalReviewModel,
    HelpdeskTicketModel,
    KnowledgeBaseArticleModel,
    BroadcastMessageModel,
    BroadcastAuditModel,
    AssetItemModel,
    GatePassModel,
    BranchTransferModel,
  ];

  console.log("🧹 Clearing old feature documents across all feature collections...");
  for (const model of collectionsCleared) {
    await model.deleteMany({});
  }
  console.log("✔ Clean slate verified across 21 feature collections.");

  let totalChatConvs = 0;
  let totalChatMsgs = 0;
  let totalExpenses = 0;
  let totalAdvances = 0;
  let totalCards = 0;
  let totalBudgets = 0;
  let totalTasks = 0;
  let totalJobs = 0;
  let totalCandidates = 0;
  let totalInterviews = 0;
  let totalReferrals = 0;
  let totalExits = 0;
  let totalOkrs = 0;
  let totalAppraisals = 0;
  let totalTickets = 0;
  let totalArticles = 0;
  let totalBroadcasts = 0;
  let totalAudits = 0;
  let totalAssets = 0;
  let totalGatePasses = 0;
  let totalTransfers = 0;

  for (const company of COMPANIES_TO_SEED) {
    const compId = company.id;
    const kind = getSectorKind(company.sector);
    const domain = company.domain;
    console.log(`\n🏢 Seeding [${kind.toUpperCase()}] Company: ${company.name} (${compId})...`);

    // Match or fallback employees
    let companyEmployees = pgEmployees.filter((e) => e.companyId === compId);
    if (companyEmployees.length === 0) {
      companyEmployees = company.employees.map((e, idx) => ({
        id: `emp-${compId}-${idx + 1}`,
        employeeId: `EMP-${e.codeSuffix}`,
        name: `${e.firstName} ${e.lastName}`,
        email: `${e.firstName.toLowerCase()}.${e.lastName.toLowerCase()}@${domain}`,
        designation: e.designation,
        role: e.role,
        department: e.deptCode,
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        phone: "+91 98451 22391",
        companyId: compId,
      }));
    }

    // Match or fallback departments
    let companyDepts = pgDepartments.filter((d) => d.companyId === compId);
    if (companyDepts.length === 0) {
      companyDepts = company.departments.map((d, idx) => ({
        id: `dept-${compId}-${idx + 1}`,
        code: d.code,
        name: d.name,
        headName: d.headName,
        headEmail: d.headEmail,
        annualBudget: d.budget,
        color: d.color,
        companyId: compId,
      }));
    }

    const branches = company.branches;
    const b1 = branches[0] || { id: `branch-${compId}-01`, name: "Main Headquarters", city: "Bangalore" };
    const b2 = branches[1] || branches[0] || { id: `branch-${compId}-02`, name: "Regional Wing", city: "Mumbai" };

    const emp0 = companyEmployees[0] || { id: `emp-${compId}-01`, name: company.directorName, email: company.domain, designation: "Chief Executive Officer", role: "super_admin", avatar: "" };
    const emp1 = companyEmployees[1] || emp0;
    const emp2 = companyEmployees[2] || emp0;
    const emp3 = companyEmployees[3] || emp0;

    // -----------------------------------------------------------------------
    // 1. CHAT
    // -----------------------------------------------------------------------
    const conv1Id = `conv-${compId}-gen`;
    const conv2Id = `conv-${compId}-dept`;
    const conv3Id = `conv-${compId}-dm`;

    const chatConvs = [
      {
        id: conv1Id,
        companyId: compId,
        type: "group",
        name: `${b1.name} — General Announcements`,
        avatar: "",
        description: `Official branch announcements, townhalls, and central coordination for ${company.name}.`,
        branchId: b1.id,
        branchName: b1.name,
        createdBy: emp0.id,
        createdAt: "2026-11-20T09:00:00Z",
        unreadCount: 0,
        isPinned: true,
        pinnedMessageId: `msg-${conv1Id}-1`,
        participants: companyEmployees.slice(0, 5).map((e) => ({
          id: e.id,
          employeeId: e.employeeId || "EMP-001",
          name: e.name,
          email: e.email,
          avatar: e.avatar,
          role: e.role || "employee",
          designation: e.designation,
          branchId: b1.id,
          branchName: b1.name,
          isOnline: true,
        })),
        lastMessage: {
          id: `msg-${conv1Id}-2`,
          conversationId: conv1Id,
          companyId: compId,
          senderId: emp1.id,
          senderName: emp1.name,
          content: kind === "it"
            ? "Sprint review completed. All microservice deployment pipelines are green."
            : kind === "healthcare"
            ? "ICU shift handover concluded. Bed occupancy and emergency triage rosters updated."
            : "Structural audit for Phase-2 casting approved by Chief Civil Engineer.",
          timestamp: "Today at 10:15 AM",
          isRead: true,
        },
      },
      {
        id: conv2Id,
        companyId: compId,
        type: "group",
        name: `${companyDepts[0]?.name || "Core"} Operations Channel`,
        avatar: "",
        description: `Dedicated department channel for active execution and sprint synchronization.`,
        branchId: b1.id,
        branchName: b1.name,
        createdBy: emp1.id,
        createdAt: "2026-11-21T10:00:00Z",
        unreadCount: 1,
        isPinned: false,
        participants: companyEmployees.slice(0, 4).map((e) => ({
          id: e.id,
          name: e.name,
          email: e.email,
          role: e.role,
          designation: e.designation,
          branchId: b1.id,
          branchName: b1.name,
          isOnline: true,
        })),
        lastMessage: {
          id: `msg-${conv2Id}-1`,
          conversationId: conv2Id,
          companyId: compId,
          senderId: emp2.id,
          senderName: emp2.name,
          content: "Updated SOP guidelines and technical documentation have been synced to the vault.",
          timestamp: "Yesterday at 04:30 PM",
          isRead: false,
        },
      },
      {
        id: conv3Id,
        companyId: compId,
        type: "direct",
        name: emp1.name,
        avatar: emp1.avatar,
        description: `Direct conversation with ${emp1.name}`,
        branchId: b1.id,
        branchName: b1.name,
        createdBy: emp0.id,
        createdAt: "2026-11-22T08:30:00Z",
        unreadCount: 0,
        isPinned: false,
        participants: [
          { id: emp0.id, name: emp0.name, email: emp0.email, role: emp0.role, designation: emp0.designation, branchId: b1.id, branchName: b1.name, isOnline: true },
          { id: emp1.id, name: emp1.name, email: emp1.email, role: emp1.role, designation: emp1.designation, branchId: b1.id, branchName: b1.name, isOnline: true },
        ],
        lastMessage: {
          id: `msg-${conv3Id}-1`,
          conversationId: conv3Id,
          companyId: compId,
          senderId: emp0.id,
          senderName: emp0.name,
          content: "Please review the quarterly budget allocation numbers for approval.",
          timestamp: "2 days ago",
          isRead: true,
        },
      },
    ];

    const chatMsgs = [
      {
        id: `msg-${conv1Id}-1`,
        conversationId: conv1Id,
        companyId: compId,
        senderId: emp0.id,
        senderName: emp0.name,
        senderAvatar: emp0.avatar,
        senderRole: emp0.role,
        senderDesignation: emp0.designation,
        content: `Welcome team to ${company.name} official communication portal. All departmental updates and protocols will be routed here.`,
        timestamp: "Nov 20, 09:00 AM",
        isRead: true,
        isPinned: true,
        isStarred: true,
        branchId: b1.id,
        branchName: b1.name,
      },
      {
        id: `msg-${conv1Id}-2`,
        conversationId: conv1Id,
        companyId: compId,
        senderId: emp1.id,
        senderName: emp1.name,
        senderAvatar: emp1.avatar,
        senderRole: emp1.role,
        senderDesignation: emp1.designation,
        content: kind === "it"
          ? "Sprint review completed. All microservice deployment pipelines are green."
          : kind === "healthcare"
          ? "ICU shift handover concluded. Bed occupancy and emergency triage rosters updated."
          : "Structural audit for Phase-2 casting approved by Chief Civil Engineer.",
        timestamp: "Today at 10:15 AM",
        isRead: true,
        attachments: [
          {
            id: `att-${compId}-1`,
            name: `${company.name.replace(/\\s+/g, "_")}_Operational_Report.pdf`,
            url: "#",
            type: "pdf",
            size: "1.4 MB",
          },
        ],
      },
      {
        id: `msg-${conv2Id}-1`,
        conversationId: conv2Id,
        companyId: compId,
        senderId: emp2.id,
        senderName: emp2.name,
        senderAvatar: emp2.avatar,
        senderRole: emp2.role,
        senderDesignation: emp2.designation,
        content: "Updated SOP guidelines and technical documentation have been synced to the vault.",
        timestamp: "Yesterday at 04:30 PM",
        isRead: false,
      },
      {
        id: `msg-${conv3Id}-1`,
        conversationId: conv3Id,
        companyId: compId,
        senderId: emp0.id,
        senderName: emp0.name,
        senderAvatar: emp0.avatar,
        senderRole: emp0.role,
        senderDesignation: emp0.designation,
        content: "Please review the quarterly budget allocation numbers for approval.",
        timestamp: "2 days ago",
        isRead: true,
      },
    ];

    await ChatConversationModel.insertMany(chatConvs);
    await ChatMessageModel.insertMany(chatMsgs);
    totalChatConvs += chatConvs.length;
    totalChatMsgs += chatMsgs.length;

    // -----------------------------------------------------------------------
    // 2. EXPENSES
    // -----------------------------------------------------------------------
    const expenseClaims = [
      {
        id: `exp-${compId}-01`,
        companyId: compId,
        claimNumber: `EXP-${compId.toUpperCase().slice(-5)}-01`,
        employeeId: emp1.id,
        employeeName: emp1.name,
        employeeAvatar: emp1.avatar,
        employeeRole: emp1.role,
        department: companyDepts[0]?.name || "Operations",
        category: kind === "it" ? "Software Subscription" : kind === "healthcare" ? "Medical Consumables" : "Site Raw Material",
        customCategory: "",
        amount: kind === "it" ? 45000 : kind === "healthcare" ? 82000 : 125000,
        currency: "INR",
        expenseDate: "2026-11-18",
        merchantName: kind === "it" ? "Amazon Web Services India" : kind === "healthcare" ? "Medtronic Healthcare Supplies" : "UltraTech Cement Corp",
        description: kind === "it" ? "Production Kubernetes cluster compute reserve" : kind === "healthcare" ? "Sterilized surgical instrument kits and ICU consumables" : "Grade 53 OPC cement batch testing procurement",
        receiptUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=80",
        status: "approved",
        approvalLevel: 2,
        currentApproverName: emp0.name,
        submittedAt: "2026-11-18T11:00:00Z",
        approvalHistory: [
          { approverId: emp0.id, approverName: emp0.name, role: "super_admin", action: "approved", timestamp: "2026-11-19T09:30:00Z", remarks: "Verified and budget allocated." },
        ],
      },
      {
        id: `exp-${compId}-02`,
        companyId: compId,
        claimNumber: `EXP-${compId.toUpperCase().slice(-5)}-02`,
        employeeId: emp2.id,
        employeeName: emp2.name,
        employeeAvatar: emp2.avatar,
        employeeRole: emp2.role,
        department: companyDepts[1]?.name || companyDepts[0]?.name || "Operations",
        category: "Travel & Lodging",
        customCategory: "",
        amount: 28500,
        currency: "INR",
        expenseDate: "2026-11-20",
        merchantName: "IndiGo Airlines & Taj Hotels",
        description: `Executive client audit visit to ${b2.city} branch facility.`,
        receiptUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=80",
        status: "pending",
        approvalLevel: 1,
        currentApproverName: emp1.name,
        submittedAt: "2026-11-20T14:00:00Z",
        approvalHistory: [],
      },
      {
        id: `exp-${compId}-03`,
        companyId: compId,
        claimNumber: `EXP-${compId.toUpperCase().slice(-5)}-03`,
        employeeId: emp3.id,
        employeeName: emp3.name,
        employeeAvatar: emp3.avatar,
        employeeRole: emp3.role,
        department: companyDepts[2]?.name || companyDepts[0]?.name || "Operations",
        category: "Team Offsite & Lunch",
        customCategory: "",
        amount: 14200,
        currency: "INR",
        expenseDate: "2026-11-15",
        merchantName: "The Leela Palace Dining",
        description: "Quarterly milestone celebration and high-performance team dinner.",
        receiptUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=80",
        status: "reimbursed",
        approvalLevel: 2,
        currentApproverName: "Finance Department",
        submittedAt: "2026-11-15T19:00:00Z",
        approvalHistory: [
          { approverId: emp1.id, approverName: emp1.name, role: "admin", action: "approved", timestamp: "2026-11-16T10:00:00Z", remarks: "Approved within policy limit." },
          { approverId: "fin-01", approverName: "Finance Desk", role: "hr_manager", action: "approved", timestamp: "2026-11-17T11:00:00Z", remarks: "Reimbursed via direct bank transfer." },
        ],
      },
    ];

    const travelAdvances = [
      {
        id: `adv-${compId}-01`,
        companyId: compId,
        advanceNumber: `ADV-${compId.toUpperCase().slice(-5)}-01`,
        employeeId: emp1.id,
        employeeName: emp1.name,
        department: companyDepts[0]?.name || "Operations",
        destination: `${b2.city}, India`,
        departureDate: "2026-12-05",
        returnDate: "2026-12-10",
        estimatedExpense: 50000,
        requestedAmount: 40000,
        approvedAmount: 40000,
        purpose: `Supervise launch of secondary branch wing in ${b2.city}.`,
        status: "approved",
        requestedAt: "2026-11-21T10:00:00Z",
      },
    ];

    const corporateCards = [
      {
        id: `card-${compId}-01`,
        companyId: compId,
        cardNumberMasked: "XXXX-XXXX-XXXX-8821",
        cardHolderEmployeeId: emp0.id,
        cardHolderName: emp0.name,
        department: "Executive Management",
        transactionDate: "2026-11-22",
        merchantName: kind === "it" ? "GitHub Enterprise" : kind === "healthcare" ? "Siemens Healthineers" : "Autodesk BIM 360",
        category: "Software & Technology",
        amount: 65000,
        status: "matched",
        hasReceipt: true,
        receiptUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=80",
      },
    ];

    const deptBudgets = companyDepts.map((d) => ({
      id: `bg-${compId}-${d.code || d.id}`,
      companyId: compId,
      department: d.name,
      allocatedBudget: Number(d.annualBudget) || 25000000,
      spentBudget: Math.round((Number(d.annualBudget) || 25000000) * 0.45),
      pendingBudget: Math.round((Number(d.annualBudget) || 25000000) * 0.08),
      fiscalQuarter: "Q4",
      fiscalYear: "2026",
      color: d.color || "indigo",
    }));

    await ExpenseClaimModel.insertMany(expenseClaims);
    await TravelAdvanceModel.insertMany(travelAdvances);
    await CorporateCardModel.insertMany(corporateCards);
    await DepartmentBudgetModel.insertMany(deptBudgets);
    totalExpenses += expenseClaims.length;
    totalAdvances += travelAdvances.length;
    totalCards += corporateCards.length;
    totalBudgets += deptBudgets.length;

    // -----------------------------------------------------------------------
    // 3. TASKS
    // -----------------------------------------------------------------------
    const taskTitles =
      kind === "it"
        ? [
            { title: "Implement Zero-Trust Bastion Architecture", prio: "urgent", status: "in_progress", desc: "Enforce mTLS, SAML SSO, and ephemeral SSH keys across all production Kubernetes clusters." },
            { title: "Migrate Microservice Telemetry to OpenTelemetry", prio: "high", status: "todo", desc: "Standardize distributed traces, spans, and Prometheus metric exporters across services." },
            { title: "Annual Disaster Recovery & Failover Drill", prio: "medium", status: "backlog", desc: "Execute multi-region automated database failover test with zero data loss RPO validation." },
          ]
        : kind === "healthcare"
        ? [
            { title: "NABH 5th Edition Accreditation Readiness Audit", prio: "urgent", status: "in_progress", desc: "Review infection control logs, biomedical waste disposal, and patient triage compliance." },
            { title: "Calibrate ICU Ventilators & Defibrillators", prio: "high", status: "todo", desc: "Annual biomedical safety testing and calibration sticker renewals for all emergency bays." },
            { title: "Automate EHR & Inpatient Prescription Handover", prio: "medium", status: "backlog", desc: "Digitize pharmacy order verification with biometric doctor digital signature verification." },
          ]
        : [
            { title: "Tower Structural Load & Soil Bearing Capacity Test", prio: "urgent", status: "in_progress", desc: "Verify geo-technical core bore samples and structural reinforcement bar spacing integrity." },
            { title: "RERA Q4 Compliance & Milestone Progress Submission", prio: "high", status: "todo", desc: "Prepare verified architect certificates, CA escrow accounts, and progress drone footage." },
            { title: "Contractor Safety Protocol & PPE Enforcement Audit", prio: "medium", status: "backlog", desc: "Conduct unannounced site inspection for harness lines, safety nets, and crane operations." },
          ];

    const tasks = taskTitles.map((t, idx) => ({
      id: `task-${compId}-0${idx + 1}`,
      companyId: compId,
      code: `TSK-${compId.toUpperCase().slice(-4)}-${idx + 101}`,
      title: t.title,
      description: t.desc,
      status: t.status,
      priority: t.prio,
      severity: idx === 0 ? "critical" : "major",
      assigneeId: emp1.id,
      assigneeName: emp1.name,
      assigneeAvatar: emp1.avatar,
      creatorId: emp0.id,
      creatorName: emp0.name,
      dueDate: "2026-12-15",
      tags: [kind, "compliance", "priority"],
      subtasks: [
        { id: `sub-01`, title: "Phase 1: Scope & Stakeholder Alignment", completed: true },
        { id: `sub-02`, title: "Phase 2: Execution & Field Verification", completed: false },
      ],
      timeLogs: [
        { id: `log-01`, employeeId: emp1.id, employeeName: emp1.name, hours: 4.5, date: "2026-11-23", note: "Initial technical audit & baseline assessment", isBillable: true },
      ],
      attachments: [],
      commentsCount: 2,
    }));

    await TaskModel.insertMany(tasks);
    totalTasks += tasks.length;

    // -----------------------------------------------------------------------
    // 4. RECRUITMENT & ONBOARDING
    // -----------------------------------------------------------------------
    const jobList =
      kind === "it"
        ? [
            { title: "Lead Cloud Infrastructure Architect", dept: "Cloud Infrastructure & SRE", exp: "8-12 Years", sal: "₹35,00,000 - ₹50,00,000" },
            { title: "Senior Full Stack Distributed Engineer", dept: "Software Engineering", exp: "5-8 Years", sal: "₹24,00,000 - ₹34,00,000" },
            { title: "Principal DevSecOps & Security Specialist", dept: "Cybersecurity & Governance", exp: "6-10 Years", sal: "₹28,00,000 - ₹42,00,000" },
          ]
        : kind === "healthcare"
        ? [
            { title: "Consultant Critical Care & ICU Intensivist", dept: "Critical Care & ICU", exp: "5-10 Years Post-MD/DNB", sal: "₹36,00,000 - ₹55,00,000" },
            { title: "Lead Inpatient Nursing Supervisor", dept: "Nursing & Patient Services", exp: "7-12 Years", sal: "₹10,00,000 - ₹16,00,000" },
            { title: "Biomedical Equipment Senior Engineer", dept: "Biomedical Engineering", exp: "4-8 Years", sal: "₹12,00,000 - ₹18,00,000" },
          ]
        : [
            { title: "Chief Structural & Civil Site Engineer", dept: "Civil Engineering & Structural Design", exp: "10-15 Years", sal: "₹28,00,000 - ₹45,00,000" },
            { title: "Senior MEP (Mechanical, Electrical, Plumbing) Lead", dept: "MEP & Building Services", exp: "7-11 Years", sal: "₹18,00,000 - ₹28,00,000" },
            { title: "Real Estate Legal Counsel & RERA Specialist", dept: "Legal, Liaison & RERA Compliance", exp: "6-10 Years", sal: "₹20,00,000 - ₹32,00,000" },
          ];

    const jobs = jobList.map((j, idx) => ({
      id: `job-${compId}-0${idx + 1}`,
      companyId: compId,
      title: j.title,
      department: j.dept,
      location: b1.name,
      type: "Full-Time",
      experience: j.exp,
      salaryRange: j.sal,
      openingsCount: 2,
      applicantsCount: 14 + idx * 6,
      status: "active",
      description: `Seeking an outstanding ${j.title} to drive mission-critical excellence at ${company.name}.`,
      requirements: [
        "Proven background in enterprise projects with end-to-end lifecycle ownership.",
        "Demonstrated leadership, clear communication, and high-standard compliance adherence.",
      ],
      createdAt: "2026-11-01",
    }));

    const candidates = [
      {
        id: `cand-${compId}-01`,
        companyId: compId,
        name: "Abhinav Ramanathan",
        email: `abhinav.r@talentpool.io`,
        phone: "+91 98450 11234",
        appliedJobId: jobs[0].id,
        appliedJobTitle: jobs[0].title,
        department: jobs[0].department,
        stage: "tech_interview",
        rating: 4.8,
        experienceYears: 9,
        currentCompany: "Global Enterprise Solutions",
        appliedDate: "2026-11-12",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        notes: "Excellent technical depth and systems design clarity during Stage 1 screen.",
      },
      {
        id: `cand-${compId}-02`,
        companyId: compId,
        name: "Meenakshi Sundaram",
        email: `meenakshi.s@talentpool.io`,
        phone: "+91 98450 55678",
        appliedJobId: jobs[1].id,
        appliedJobTitle: jobs[1].title,
        department: jobs[1].department,
        stage: "offered",
        rating: 5.0,
        experienceYears: 7,
        currentCompany: "Premier Industry Corp",
        appliedDate: "2026-11-08",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
        notes: "Offer letter generated. Candidate review in progress.",
      },
      {
        id: `cand-${compId}-03`,
        companyId: compId,
        name: "Rohan Chandrasekhar",
        email: `rohan.c@talentpool.io`,
        phone: "+91 98450 99876",
        appliedJobId: jobs[0].id,
        appliedJobTitle: jobs[0].title,
        department: jobs[0].department,
        stage: "applied",
        rating: 4.2,
        experienceYears: 6,
        currentCompany: "NextGen Technologies",
        appliedDate: "2026-11-22",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
        notes: "Resume shortlisted by recruiter.",
      },
    ];

    const interviews = [
      {
        id: `int-${compId}-01`,
        companyId: compId,
        candidateId: candidates[0].id,
        candidateName: candidates[0].name,
        jobId: jobs[0].id,
        jobTitle: jobs[0].title,
        interviewerId: emp1.id,
        interviewerName: emp1.name,
        roundName: "Technical Deep-Dive & Architecture Defense",
        scheduledAt: "2026-11-28T14:30:00Z",
        durationMinutes: 60,
        meetingLink: "https://meet.google.com/xyz-wear-dynamite",
        status: "scheduled",
        feedback: "Pending completion",
      },
    ];

    const referrals = [
      {
        id: `ref-${compId}-01`,
        companyId: compId,
        referrerId: emp2.id,
        referrerName: emp2.name,
        candidateName: "Karthik Venkat",
        candidateEmail: "karthik.v@external.com",
        jobTitle: jobs[0].title,
        status: "in_progress",
        bonusAmount: 50000,
        submittedDate: "2026-11-10",
      },
    ];

    await JobOpeningModel.insertMany(jobs);
    await CandidateModel.insertMany(candidates);
    await InterviewScheduleModel.insertMany(interviews);
    await EmployeeReferralModel.insertMany(referrals);
    totalJobs += jobs.length;
    totalCandidates += candidates.length;
    totalInterviews += interviews.length;
    totalReferrals += referrals.length;

    // -----------------------------------------------------------------------
    // 5. OFFBOARDING
    // -----------------------------------------------------------------------
    const exitCases = [
      {
        id: `exit-${compId}-01`,
        companyId: compId,
        employeeId: emp3.id,
        employeeName: emp3.name,
        employeeCode: emp3.employeeId || "EMP-1004",
        designation: emp3.designation,
        department: emp3.department || "Operations",
        branchName: b1.name,
        resignationDate: "2026-11-01",
        noticePeriodDays: 60,
        lastWorkingDate: "2026-12-31",
        reasonCategory: "Higher Education / Relocation",
        detailedReason: "Admitted to international executive masters program.",
        status: "under_review",
        clearances: [
          { department: "IT & Hardware", status: "pending", approver: "IT Asset Manager", remarks: "MacBook Pro and YubiKey pending return." },
          { department: "Finance & Accounts", status: "pending", approver: "Finance Controller", remarks: "Pending final month travel advance reconciliation." },
          { department: "Department Head", status: "cleared", approver: emp1.name, remarks: "Knowledge transfer sessions scheduled with replacement engineer." },
        ],
        fnfBreakdown: {
          basicPay: 180000,
          gratuity: 45000,
          leaveEncashment: 38000,
          deductions: 12000,
          netSettlement: 251000,
        },
        exitInterview: {
          conducted: true,
          rating: 4.6,
          feedback: "Great culture, high-performing peers, and exceptional leadership vision.",
        },
      },
    ];

    await ExitCaseModel.insertMany(exitCases);
    totalExits += exitCases.length;

    // -----------------------------------------------------------------------
    // 6. PERFORMANCE (OKRs & Appraisals)
    // -----------------------------------------------------------------------
    const okrs = [
      {
        id: `okr-${compId}-01`,
        companyId: compId,
        title: kind === "it"
          ? "Achieve 99.999% High Availability across all Multi-Cloud Microservices"
          : kind === "healthcare"
          ? "Maintain Zero Hospital-Acquired Infection Rate & 98% Patient Satisfaction Score"
          : "Deliver Phase-1 Real Estate Structures 30 Days Ahead of Schedule",
        description: `Company-level annual strategic objective for ${company.name}.`,
        level: "company",
        department: "All Departments",
        ownerId: emp0.id,
        ownerName: emp0.name,
        ownerAvatar: emp0.avatar,
        timeframe: "FY 2026-27",
        progress: 74,
        status: "on_track",
        keyResults: [
          { id: `kr-01`, title: "SLA compliance maintained above 99.99%", current: 99.994, target: 99.999, unit: "%", progress: 85 },
          { id: `kr-02`, title: "Complete full ISO & SOC-2 compliance external audit", current: 90, target: 100, unit: "%", progress: 90 },
          { id: `kr-03`, title: "Reduce mean-time-to-resolution (MTTR) by 40%", current: 28, target: 40, unit: "%", progress: 70 },
        ],
      },
    ];

    const appraisals = [
      {
        id: `appr-${compId}-01`,
        companyId: compId,
        employeeId: emp1.id,
        employeeName: emp1.name,
        designation: emp1.designation,
        department: companyDepts[0]?.name || "Operations",
        cycleName: "Annual Strategic Appraisal 2026",
        year: 2026,
        selfScore: 4.7,
        managerScore: 4.8,
        hrScore: 4.8,
        finalScore: 4.77,
        rating: "Exceeds Expectations",
        status: "completed",
        submittedAt: "2026-11-15T10:00:00Z",
      },
      {
        id: `appr-${compId}-02`,
        companyId: compId,
        employeeId: emp2.id,
        employeeName: emp2.name,
        designation: emp2.designation,
        department: companyDepts[1]?.name || companyDepts[0]?.name || "Operations",
        cycleName: "Annual Strategic Appraisal 2026",
        year: 2026,
        selfScore: 4.5,
        managerScore: 4.6,
        hrScore: 4.5,
        finalScore: 4.53,
        rating: "Strong Performer",
        status: "under_review",
        submittedAt: "2026-11-20T11:00:00Z",
      },
    ];

    await OkrObjectiveModel.insertMany(okrs);
    await AppraisalReviewModel.insertMany(appraisals);
    totalOkrs += okrs.length;
    totalAppraisals += appraisals.length;

    // -----------------------------------------------------------------------
    // 7. HELPDESK
    // -----------------------------------------------------------------------
    const tickets = [
      {
        id: `tkt-${compId}-01`,
        companyId: compId,
        ticketNumber: `TKT-${compId.toUpperCase().slice(-4)}-101`,
        employeeId: emp2.id,
        employeeName: emp2.name,
        employeeEmail: emp2.email,
        employeeAvatar: emp2.avatar,
        department: companyDepts[0]?.name || "Operations",
        designation: emp2.designation,
        branchName: b1.name,
        subject: kind === "it"
          ? "Request Production VPN Bastion Gateway Access Certificate"
          : kind === "healthcare"
          ? "Biohazard Waste Bin Replacement for Ward 4 ICU"
          : "Calibration Certificate for Site Survey Total Station Instrument",
        category: "IT & Hardware Assets",
        priority: "high",
        status: "open",
        description: `Urgent requirement for operational workflow compliance in ${b1.name}.`,
        slaDueHours: 4,
        slaDeadline: new Date(Date.now() + 4 * 3600000).toISOString(),
        assignedToAgent: "System Helpdesk Admin",
        createdAt: "2026-11-24T09:00:00Z",
        messages: [
          {
            id: `tm-01`,
            senderId: emp2.id,
            senderName: emp2.name,
            senderRole: "employee",
            message: "Submitted requirement with attached authorization sign-off.",
            isInternalNote: false,
            createdAt: "2026-11-24T09:00:00Z",
          },
        ],
      },
      {
        id: `tkt-${compId}-02`,
        companyId: compId,
        ticketNumber: `TKT-${compId.toUpperCase().slice(-4)}-102`,
        employeeId: emp1.id,
        employeeName: emp1.name,
        employeeEmail: emp1.email,
        department: companyDepts[0]?.name || "Operations",
        subject: "Quarterly Tax Deduction TDS Statement Request",
        category: "Payroll & Compensation",
        priority: "medium",
        status: "resolved",
        description: "Form 16 Part A and Part B verification for H1 tax filing.",
        slaDueHours: 24,
        assignedToAgent: "HR Payroll Partner",
        createdAt: "2026-11-19T10:00:00Z",
        resolvedAt: "2026-11-20T12:00:00Z",
        csatRating: 5,
        csatComment: "Prompt resolution, document received on email within 2 hours.",
      },
    ];

    const kbArticles = [
      {
        id: `kb-${compId}-01`,
        companyId: compId,
        title: `${company.name} IT Security & Device Usage Standard`,
        category: "IT & Hardware Assets",
        content: "Detailed corporate policy governing device encryption, two-factor authentication, and permitted software tools.",
        authorName: emp0.name,
        viewsCount: 142,
        helpfulCount: 68,
        lastUpdated: "2026-11-15",
        tags: ["security", "policy", "device"],
      },
      {
        id: `kb-${compId}-02`,
        companyId: compId,
        title: "Statutory Leave & Medical Emergency Guidelines",
        category: "HR Policies & Benefits",
        content: "Comprehensive overview of Casual, Earned, Medical, and Maternity/Paternity leave entitlements.",
        authorName: "People Operations Team",
        viewsCount: 289,
        helpfulCount: 114,
        lastUpdated: "2026-11-10",
        tags: ["hr", "leave", "benefits"],
      },
    ];

    await HelpdeskTicketModel.insertMany(tickets);
    await KnowledgeBaseArticleModel.insertMany(kbArticles);
    totalTickets += tickets.length;
    totalArticles += kbArticles.length;

    // -----------------------------------------------------------------------
    // 8. BROADCAST
    // -----------------------------------------------------------------------
    const broadcasts = [
      {
        id: `bc-${compId}-01`,
        companyId: compId,
        title: `All-Hands Strategic Direction & Year-End Townhall: ${company.name}`,
        content: `Dear Team, Executive leadership will be hosting our quarterly Townhall this Friday at 4:00 PM IST. Join via the primary conference bridge.`,
        category: "All-Hands Townhall",
        priority: "high",
        scope: "organization",
        targetBranches: [b1.name, b2.name],
        targetDepartments: ["All Departments"],
        senderName: emp0.name,
        senderRole: "super_admin",
        createdAt: "2026-11-20T10:00:00Z",
        expiresAt: "2026-12-01T23:59:59Z",
        requireAck: true,
        pinned: true,
      },
    ];

    const audits = [
      {
        id: `bca-${compId}-01`,
        companyId: compId,
        broadcastId: broadcasts[0].id,
        recipientId: emp1.id,
        recipientName: emp1.name,
        recipientEmail: emp1.email,
        readAt: "2026-11-20T11:00:00Z",
        acknowledgedAt: "2026-11-20T11:05:00Z",
        status: "acknowledged",
      },
    ];

    await BroadcastMessageModel.insertMany(broadcasts);
    await BroadcastAuditModel.insertMany(audits);
    totalBroadcasts += broadcasts.length;
    totalAudits += audits.length;

    // -----------------------------------------------------------------------
    // 9. ASSETS
    // -----------------------------------------------------------------------
    const assetItems =
      kind === "it"
        ? [
            { name: "Apple MacBook Pro 16\" M3 Max", cat: "Developer Machine", cost: 345000, serial: "C02G8829MD6R" },
            { name: "Dell UltraSharp 32\" 4K USB-C Hub Monitor", cat: "Peripherals & Displays", cost: 68000, serial: "CN-0V281-744" },
            { name: "YubiKey 5C NFC Security Hardware Key", cat: "Hardware Security Token", cost: 6500, serial: "YK5-9921820" },
          ]
        : kind === "healthcare"
        ? [
            { name: "GE Healthcare CARESCAPE ICU Patient Monitor", cat: "Critical Care Monitoring", cost: 850000, serial: "GE-CS-88912" },
            { name: "Philips Lumify Portable Ultrasound System", cat: "Diagnostic Imaging", cost: 620000, serial: "PH-LUM-4412" },
            { name: "Hamilton-C6 High-End ICU Ventilator", cat: "Life Support & Critical Care", cost: 1850000, serial: "HAM-C6-99120" },
          ]
        : [
            { name: "Leica Geosystems TS16 Robotic Total Station", cat: "Surveying & Geotechnical Tools", cost: 1250000, serial: "LEI-TS16-8812" },
            { name: "DJI Matrice 350 RTK Site Aerial Survey Drone", cat: "Drone & Aerial Mapping", cost: 850000, serial: "DJI-M350-5591" },
            { name: "Schmidt Concrete Digital Test Rebound Hammer", cat: "Material Testing Instruments", cost: 240000, serial: "PRO-HAM-3312" },
          ];

    const assets = assetItems.map((a, idx) => ({
      id: `ast-${compId}-0${idx + 1}`,
      companyId: compId,
      assetTag: `${company.domain.slice(0, 3).toUpperCase()}-AST-${idx + 101}`,
      name: a.name,
      category: a.cat,
      model: a.name.split(" ")[0] + " " + a.name.split(" ")[1],
      serialNumber: a.serial,
      purchaseDate: "2026-01-15",
      purchaseCost: a.cost,
      status: "allocated",
      condition: "Good",
      companyName: company.name,
      branchId: b1.id,
      branchName: b1.name,
      assignedToEmployeeId: emp1.id,
      assignedToEmployeeName: emp1.name,
      assignedToDepartment: companyDepts[0]?.name || "Operations",
      assignedToEmail: emp1.email,
      assignedDate: "2026-01-20",
      warrantyExpiry: "2029-01-15",
    }));

    await AssetItemModel.insertMany(assets);
    totalAssets += assets.length;

    // -----------------------------------------------------------------------
    // 10. GATE PASS
    // -----------------------------------------------------------------------
    const gatePasses = [
      {
        id: `gp-${compId}-01`,
        companyId: compId,
        passNumber: `GP-${compId.toUpperCase().slice(-4)}-101`,
        type: "material_returnable",
        requesterId: emp1.id,
        requesterName: emp1.name,
        requesterDept: companyDepts[0]?.name || "Operations",
        requesterEmail: emp1.email,
        destination: "Enterprise Authorized Hardware Calibration Laboratory",
        carrierType: "company_vehicle",
        vehicleNumber: "KA-01-MJ-4412",
        driverName: "Rameshwar Rao",
        driverPhone: "+91 98451 22391",
        items: [
          {
            id: "item-1",
            itemName: assets[0]?.name || "Primary Diagnostic Equipment",
            quantity: 1,
            unit: "unit",
            serialNumber: assets[0]?.serialNumber || "SN-882194",
            remarks: "Annual preventive calibration and warranty certification",
          },
        ],
        purpose: "Calibration and firmware recalibration",
        expectedReturnDate: new Date(Date.now() + 3 * 86400000).toISOString(),
        approverName: emp0.name,
        status: "approved",
        approvedAt: new Date(Date.now() - 3600000).toISOString(),
        securityGuardName: "Subhash Yadav (Main Gate Control)",
        qrPayload: `GATEPASS-V2:${compId}:RETURNABLE:101`,
        createdAt: new Date().toISOString(),
      },
    ];

    await GatePassModel.insertMany(gatePasses);
    totalGatePasses += gatePasses.length;

    // -----------------------------------------------------------------------
    // 11. TRANSFERS
    // -----------------------------------------------------------------------
    const transfers = [
      {
        id: `tr-${compId}-01`,
        companyId: compId,
        employeeId: emp2.id,
        employeeName: emp2.name,
        employeeCode: emp2.employeeId || "EMP-1002",
        employeeAvatar: emp2.avatar,
        employeeDesignation: emp2.designation,
        currentDepartment: emp2.department || companyDepts[0]?.name || "Operations",
        fromBranchId: b1.id,
        fromBranchCompanyId: "CMP-01",
        fromBranchName: b1.name,
        requestedByUserId: emp0.id,
        requestedByName: emp0.name,
        requestedByRole: "super_admin",
        requestedAt: "2026-11-20T10:00:00Z",
        toBranchId: b2.id,
        toBranchCompanyId: "CMP-02",
        toBranchName: b2.name,
        proposedDepartment: emp2.department || companyDepts[0]?.name || "Operations",
        proposedManagerName: "Regional Branch Director",
        effectiveDate: "2026-12-01",
        reason: "Strategic Facility Expansion & Leadership Assignment",
        notes: `Relocating to oversee secondary branch facility operations in ${b2.city}.`,
        status: "pending",
        createdAt: "2026-11-20T10:00:00Z",
        updatedAt: "2026-11-20T10:00:00Z",
      },
    ];

    await BranchTransferModel.insertMany(transfers);
    totalTransfers += transfers.length;

    console.log(`  ✔ Seeded features for ${company.name}`);
  }

  console.log("\n=========================================================================");
  console.log("🎉 ALL FEATURES SUCCESSFULLY MIGRATED TO MONGODB ATLAS DATABASE");
  console.log("=========================================================================");
  console.log(`Total Chat Conversations : ${totalChatConvs}`);
  console.log(`Total Chat Messages      : ${totalChatMsgs}`);
  console.log(`Total Expense Claims     : ${totalExpenses}`);
  console.log(`Total Travel Advances    : ${totalAdvances}`);
  console.log(`Total Corporate Cards    : ${totalCards}`);
  console.log(`Total Dept Budgets       : ${totalBudgets}`);
  console.log(`Total Tasks              : ${totalTasks}`);
  console.log(`Total Job Openings       : ${totalJobs}`);
  console.log(`Total Candidates         : ${totalCandidates}`);
  console.log(`Total Interviews         : ${totalInterviews}`);
  console.log(`Total Referrals          : ${totalReferrals}`);
  console.log(`Total Exit Cases         : ${totalExits}`);
  console.log(`Total OKR Objectives     : ${totalOkrs}`);
  console.log(`Total Appraisal Reviews  : ${totalAppraisals}`);
  console.log(`Total Helpdesk Tickets   : ${totalTickets}`);
  console.log(`Total KB Articles        : ${totalArticles}`);
  console.log(`Total Broadcast Messages : ${totalBroadcasts}`);
  console.log(`Total Broadcast Audits   : ${totalAudits}`);
  console.log(`Total Asset Items        : ${totalAssets}`);
  console.log(`Total Gate Passes        : ${totalGatePasses}`);
  console.log(`Total Branch Transfers   : ${totalTransfers}`);
  console.log("=========================================================================");

  await mongoose.disconnect();
  await prisma.$disconnect();
  console.log("✔ Disconnected safely from databases. Migration complete!");
}

runMigration().catch((err) => {
  console.error("❌ Fatal error during migration:", err);
  process.exit(1);
});
