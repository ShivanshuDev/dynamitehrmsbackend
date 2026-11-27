import { OfferLetter, IOfferLetter } from "../../models/OfferLetter.model";
import { AuditLog } from "../../models/AuditLog.model";

export class OfferService {
  private fallbackOffers: any[] = [
    {
      _id: "off-seed-1",
      id: "off-seed-1",
      offerNumber: "OFF-2026-WD1082",
      candidateName: "Siddharth Nambiar",
      candidateEmail: "siddharth.n@gmail.com",
      candidatePhone: "+91 98450 11223",
      designation: "Senior Software Engineer 1",
      departmentId: "dept-eng",
      departmentName: "Engineering & Tech",
      employmentType: "full_time",
      ctc: 2400000,
      basicSalary: 1200000,
      hra: 600000,
      allowances: 600000,
      pfDeduction: 144000,
      taxDeduction: 180000,
      joiningDate: "2026-12-01",
      validUntil: "2026-11-28",
      status: "accepted",
      companyId: "comp-001",
      companyName: "Wear Dynamite Technologies",
      reportingManager: "Director of Engineering",
      officeAddress: "Wear Dynamite Technologies Pvt. Ltd., Prestige Tech Park IV, Outer Ring Road, Kadubeesanahalli, Bengaluru, Karnataka 560103, India",
      workLocation: "Bangalore Corporate Campus (Hybrid / Onsite)",
      probationPeriodMonths: 3,
      noticePeriodDays: 60,
      rolesResponsibilities: [
        "Architect, design, and implement mission-critical scalable backend microservices and modern frontend interfaces.",
        "Own end-to-end production features, maintain 99.9% uptime SLA, and enforce enterprise data security.",
        "Conduct rigorous code reviews, enforce unit/integration test coverage (>85%), and reduce technical debt.",
        "Collaborate with Product Managers, UX Designers, and QA teams in fast-paced Agile sprint delivery.",
        "Mentor junior engineers and interns on system design patterns, cloud best practices, and code quality."
      ],
      companyLogo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&auto=format&fit=crop&q=80",
      notes: "Pre-screened candidate. Ready for immediate onboarding.",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      createdAt: Date.now() - 86400000 * 2,
      updatedAt: Date.now() - 86400000,
    },
    {
      _id: "off-seed-2",
      id: "off-seed-2",
      offerNumber: "OFF-2026-WD1094",
      candidateName: "Kavya Seshadri",
      candidateEmail: "kavya.s@yahoo.com",
      candidatePhone: "+91 97400 99887",
      designation: "UI/UX Designer",
      departmentId: "dept-des",
      departmentName: "Experience & Design",
      employmentType: "full_time",
      ctc: 1500000,
      basicSalary: 750000,
      hra: 375000,
      allowances: 375000,
      pfDeduction: 90000,
      taxDeduction: 75000,
      joiningDate: "2026-12-15",
      validUntil: "2026-12-05",
      status: "sent",
      companyId: "comp-001",
      companyName: "Wear Dynamite Technologies",
      reportingManager: "Head of Experience & Design",
      officeAddress: "Wear Dynamite Technologies Pvt. Ltd., Prestige Tech Park IV, Outer Ring Road, Kadubeesanahalli, Bengaluru, Karnataka 560103, India",
      workLocation: "Bangalore Corporate Campus (Hybrid / Onsite)",
      probationPeriodMonths: 3,
      noticePeriodDays: 60,
      rolesResponsibilities: [
        "Design intuitive user journeys, wireframes, high-fidelity prototypes, and design systems for enterprise software.",
        "Conduct user research, usability studies, and translate complex workflows into elegant interfaces.",
        "Maintain brand consistency across digital touchpoints and collaborate closely with engineering teams.",
        "Champion modern UX accessibility standards (WCAG 2.1 AA) and responsive web design paradigms."
      ],
      companyLogo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&auto=format&fit=crop&q=80",
      notes: "Offer sent via email portal.",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150",
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now() - 86400000,
    },
  ];

  async getOffers(query: {
    companyId?: string;
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const companyId = query.companyId || "comp-001";
    const effectiveCompanyId =
      companyId === "comp-001" || companyId === "REG-2026-WD8891"
        ? { $in: ["comp-001", "REG-2026-WD8891", null] }
        : companyId;

    try {
      const filter: any = { companyId: effectiveCompanyId };
      if (query.status && query.status !== "all") {
        if (query.status === "pending" || query.status === "pending_onboarding") {
          filter.status = { $ne: "onboarded" };
        } else {
          filter.status = query.status;
        }
      }
      if (query.search) {
        filter.$or = [
          { candidateName: { $regex: query.search, $options: "i" } },
          { candidateEmail: { $regex: query.search, $options: "i" } },
          { offerNumber: { $regex: query.search, $options: "i" } },
          { designation: { $regex: query.search, $options: "i" } },
        ];
      }

      const [total, pendingCount, onboardedCount] = await Promise.all([
        OfferLetter.countDocuments(filter),
        OfferLetter.countDocuments({ companyId: effectiveCompanyId, status: { $ne: "onboarded" } }),
        OfferLetter.countDocuments({ companyId: effectiveCompanyId, status: "onboarded" }),
      ]);
      const items = await OfferLetter.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();

      if (items.length > 0 || total > 0) {
        return {
          items: items.map((it: any) => ({ ...it, id: it._id?.toString() || it.id })),
          total,
          pendingCount,
          onboardedCount,
          page,
          limit,
          totalPages: Math.ceil(total / limit) || 1,
        };
      }
    } catch {
      // Fall through to in-memory fallback
    }

    let baseList = [...this.fallbackOffers];
    if (companyId && companyId !== "comp-001" && companyId !== "REG-2026-WD8891") {
      baseList = baseList.filter((it) => it.companyId === companyId);
    }
    const fallbackPending = baseList.filter((it) => it.status !== "onboarded").length;
    const fallbackOnboarded = baseList.filter((it) => it.status === "onboarded").length;

    let list = [...baseList];
    if (query.status && query.status !== "all") {
      if (query.status === "pending" || query.status === "pending_onboarding") {
        list = list.filter((it) => it.status !== "onboarded");
      } else {
        list = list.filter((it) => it.status === query.status);
      }
    }
    if (query.search) {
      const q = query.search.toLowerCase();
      list = list.filter(
        (it) =>
          it.candidateName.toLowerCase().includes(q) ||
          it.candidateEmail.toLowerCase().includes(q) ||
          it.offerNumber.toLowerCase().includes(q) ||
          it.designation.toLowerCase().includes(q)
      );
    }

    const total = list.length;
    const paginated = list.slice((page - 1) * limit, page * limit);

    return {
      items: paginated,
      total,
      pendingCount: fallbackPending,
      onboardedCount: fallbackOnboarded,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async getOfferById(id: string) {
    try {
      const found: any = await OfferLetter.findById(id).lean();
      if (found) {
        return { ...found, id: found._id?.toString() || found.id };
      }
    } catch {}

    const foundFallback = this.fallbackOffers.find((o) => o.id === id || o._id === id || o.offerNumber === id);
    return foundFallback || null;
  }

  async createOffer(data: any, operatorEmail = "admin@weardynamite.com") {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const offerNumber = `OFF-2026-WD${randomSuffix}`;

    const ctc = Number(data.ctc || 1400000);
    const basicSalary = Number(data.basicSalary || Math.round(ctc * 0.5));
    const hra = Number(data.hra || Math.round(basicSalary * 0.5));
    const allowances = Number(data.allowances || ctc - basicSalary - hra);
    const pfDeduction = Number(data.pfDeduction || Math.round(basicSalary * 0.12));
    const taxDeduction = Number(data.taxDeduction || Math.round(ctc * 0.05));

    const designation = data.designation || "Software Development Engineer 1";
    const reportingManager =
      data.reportingManager ||
      (designation.toLowerCase().includes("manager")
        ? "Chief Technology Officer (CTO)"
        : designation.toLowerCase().includes("hr")
        ? "Head of People & Culture"
        : designation.toLowerCase().includes("intern")
        ? "Staff Software Engineer / Lead Mentor"
        : "Director of Engineering");

    const defaultResponsibilities = [
      `Execute and deliver mission-critical software initiatives aligned with ${designation} benchmarks.`,
      "Architect, build, and optimize scalable, highly reliable production systems and microservices.",
      "Collaborate cross-functionally with Product, Design, QA, and DevOps in Agile sprint cycles.",
      "Champion enterprise code quality, enforce rigorous automated test suites, and perform peer reviews.",
      "Comply with enterprise security standards, data privacy protocols, and ISO 27001 best practices.",
    ];

    const offerPayload = {
      offerNumber,
      candidateName: data.candidateName,
      candidateEmail: data.candidateEmail,
      candidatePhone: data.candidatePhone,
      designation,
      departmentId: data.departmentId || "dept-eng",
      departmentName: data.departmentName || "Engineering & Tech",
      employmentType: data.employmentType || "full_time",
      ctc,
      basicSalary,
      hra,
      allowances,
      pfDeduction,
      taxDeduction,
      joiningDate: data.joiningDate || "2026-12-01",
      validUntil: data.validUntil || "2026-11-30",
      status: data.status || "draft",
      companyId: data.companyId || "comp-001",
      companyName: data.companyName || "Wear Dynamite Technologies",
      reportingManager,
      officeAddress:
        data.officeAddress ||
        "Wear Dynamite Technologies Pvt. Ltd., Prestige Tech Park IV, Outer Ring Road, Kadubeesanahalli, Bengaluru, Karnataka 560103, India",
      workLocation: data.workLocation || "Bangalore Corporate Campus (Hybrid / Onsite)",
      probationPeriodMonths: Number(data.probationPeriodMonths || 3),
      noticePeriodDays: Number(data.noticePeriodDays || 60),
      rolesResponsibilities:
        data.rolesResponsibilities && data.rolesResponsibilities.length > 0
          ? data.rolesResponsibilities
          : defaultResponsibilities,
      companyLogo:
        data.companyLogo ||
        "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&auto=format&fit=crop&q=80",
      notes: data.notes || "Official corporate offer letter issued.",
      avatar: data.avatar || "",
      address: data.address || {
        street: data.street || "12 Residency Road",
        city: data.city || "Bangalore",
        state: data.state || "Karnataka",
        postalCode: data.postalCode || "560001",
        country: "India",
      },
      emergencyContact: data.emergencyContact || {
        name: data.emergencyName || "Primary Contact",
        relationship: data.emergencyRelationship || "Family",
        phone: data.emergencyPhone || data.candidatePhone,
      },
    };

    let created: any = null;
    try {
      const doc = await OfferLetter.create(offerPayload);
      created = doc.toObject();
      created.id = doc._id.toString();
    } catch {
      created = {
        _id: `off-${Date.now()}`,
        id: `off-${Date.now()}`,
        ...offerPayload,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      this.fallbackOffers.unshift(created);
    }

    // Write audit record
    try {
      await AuditLog.create({
        userName: "HR Operations",
        userEmail: operatorEmail,
        action: `Generated Offer Letter ${offerNumber} for ${data.candidateName}`,
        module: "Offer Letter",
        timestamp: Date.now(),
        details: `Issued offer for ${data.designation} (${data.departmentName}) with CTC ₹${ctc.toLocaleString("en-IN")}`,
      });
    } catch {}

    return created;
  }

  async updateOfferStatus(id: string, status: string, operatorEmail = "admin@weardynamite.com") {
    let updated: any = null;
    try {
      const doc: any = await OfferLetter.findByIdAndUpdate(
        id,
        { status, updatedAt: Date.now() },
        { new: true }
      ).lean();
      if (doc) {
        updated = { ...doc, id: doc._id?.toString() || doc.id };
      }
    } catch {}

    if (!updated) {
      const idx = this.fallbackOffers.findIndex((o) => o.id === id || o._id === id);
      if (idx !== -1) {
        this.fallbackOffers[idx] = {
          ...this.fallbackOffers[idx],
          status,
          updatedAt: Date.now(),
        };
        updated = this.fallbackOffers[idx];
      }
    }

    try {
      await AuditLog.create({
        userName: "HR Operations",
        userEmail: operatorEmail,
        action: `Updated Offer Letter status to ${status}`,
        module: "Offer Letter",
        timestamp: Date.now(),
        details: `Offer ID: ${id}`,
      });
    } catch {}

    return updated;
  }

  async deleteOffer(id: string) {
    try {
      await OfferLetter.findByIdAndDelete(id);
    } catch {}

    this.fallbackOffers = this.fallbackOffers.filter((o) => o.id !== id && o._id !== id);
    return true;
  }
}

export const offerService = new OfferService();
