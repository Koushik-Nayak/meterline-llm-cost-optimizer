import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  getReport: vi.fn(),
  sendReportEmail: vi.fn(),
  insert: vi.fn(),
  select: vi.fn(),
  single: vi.fn(),
  eq: vi.fn(),
  update: vi.fn(),
}));

vi.mock("server-only", () => ({}));

vi.mock("@/lib/supabase", () => ({
  getSupabaseClient: () => ({
    from: mocks.from,
  }),
}));

vi.mock("@/lib/report-service", () => ({
  getReport: mocks.getReport,
}));

vi.mock("@/lib/email", () => ({
  sendReportEmail: mocks.sendReportEmail,
}));

import { createLead } from "@/lib/lead-service";

const reportId =
  "507c1d7d-47b7-4f3e-a999-58be5c2ecc90";

const leadId =
  "7e7b204d-9ca7-4e43-90ac-84a52dc88ee7";

const input = {
  reportId,
  email: "test@example.com",
};

describe("Lead submission protection", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    process.env.APP_URL = "http://localhost:3000";

    mocks.getReport.mockResolvedValue({
      id: reportId,
      result: {
        monthlySavings: 100,
        annualSavings: 1200,
      },
    });

    mocks.from.mockReturnValue({
      insert: mocks.insert,
      select: mocks.select,
      update: mocks.update,
    });

    mocks.insert.mockReturnValue({
      select: mocks.select,
    });

    mocks.select.mockReturnValue({
      single: mocks.single,
      eq: mocks.eq,
    });

    mocks.eq.mockReturnValue({
      eq: mocks.eq,
      single: mocks.single,
    });

    mocks.update.mockReturnValue({
      eq: vi.fn().mockResolvedValue({
        error: null,
      }),
    });

    mocks.sendReportEmail.mockResolvedValue(
      undefined
    );
  });

  it("creates a new lead and sends one email", async () => {
    mocks.single.mockResolvedValueOnce({
      data: { id: leadId },
      error: null,
    });

    const result = await createLead(input);

    expect(result).toEqual({
      leadId,
      reportId,
      emailSent: true,
      duplicate: false,
    });

    expect(
      mocks.sendReportEmail
    ).toHaveBeenCalledTimes(1);
  });

  it("returns an existing lead without sending another email", async () => {
    mocks.single
      .mockResolvedValueOnce({
        data: null,
        error: { code: "23505" },
      })
      .mockResolvedValueOnce({
        data: {
          id: leadId,
          email_status: "sent",
        },
        error: null,
      });

    const result = await createLead(input);

    expect(result.duplicate).toBe(true);
    expect(result.emailSent).toBe(true);
    expect(result.leadId).toBe(leadId);

    expect(
      mocks.sendReportEmail
    ).not.toHaveBeenCalled();
  });

  it("normalizes email addresses before insertion", async () => {
    mocks.single.mockResolvedValueOnce({
      data: { id: leadId },
      error: null,
    });

    await createLead({
      ...input,
      email: "TEST@EXAMPLE.COM",
    });

    expect(mocks.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "test@example.com",
      })
    );
  });

  it.each(["pending", "failed"])(
    "does not resend an existing %s email",
    async (status) => {
      mocks.single
        .mockResolvedValueOnce({
          data: null,
          error: { code: "23505" },
        })
        .mockResolvedValueOnce({
          data: {
            id: leadId,
            email_status: status,
          },
          error: null,
        });

      const result = await createLead(input);

      expect(result.duplicate).toBe(true);
      expect(result.emailSent).toBe(false);

      expect(
        mocks.sendReportEmail
      ).not.toHaveBeenCalled();
    }
  );

  it("does not send an email when the database insert fails", async () => {
    mocks.single.mockResolvedValueOnce({
      data: null,
      error: { code: "DATABASE_ERROR" },
    });

    await expect(
      createLead(input)
    ).rejects.toThrow("Unable to save lead.");

    expect(
      mocks.sendReportEmail
    ).not.toHaveBeenCalled();
  });

  it("rejects submissions for missing reports", async () => {
    mocks.getReport.mockResolvedValueOnce(null);

    await expect(
      createLead(input)
    ).rejects.toThrow("REPORT_NOT_FOUND");

    expect(mocks.insert).not.toHaveBeenCalled();

    expect(
      mocks.sendReportEmail
    ).not.toHaveBeenCalled();
  });

  it("preserves the lead when email delivery fails", async () => {
    mocks.single.mockResolvedValueOnce({
      data: { id: leadId },
      error: null,
    });

    mocks.sendReportEmail.mockRejectedValueOnce(
      new Error("SMTP unavailable")
    );

    const result = await createLead(input);

    expect(result.leadId).toBe(leadId);
    expect(result.emailSent).toBe(false);
    expect(result.duplicate).toBe(false);

    expect(mocks.update).toHaveBeenCalledWith({
      email_status: "failed",
      email_sent_at: null,
    });
  });
});

describe("Lead purpose eligibility", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    process.env.APP_URL = "http://localhost:3000";

    mocks.from.mockReturnValue({
      insert: mocks.insert,
      select: mocks.select,
      update: mocks.update,
    });

    mocks.insert.mockReturnValue({
      select: mocks.select,
    });

    mocks.select.mockReturnValue({
      single: mocks.single,
      eq: mocks.eq,
    });

    mocks.eq.mockReturnValue({
      eq: mocks.eq,
      single: mocks.single,
    });

    mocks.update.mockReturnValue({
      eq: vi.fn().mockResolvedValue({
        error: null,
      }),
    });

    mocks.single.mockResolvedValue({
      data: { id: leadId },
      error: null,
    });

    mocks.sendReportEmail.mockResolvedValue(undefined);
  });

  function setSavings(
    monthlySavings: number,
    savingsPercentage = 20
  ) {
    mocks.getReport.mockResolvedValue({
      id: reportId,
      result: {
        monthlySavings,
        annualSavings: monthlySavings * 12,
        savingsPercentage,
      },
    });
  }

  it("accepts consultation requests above $1000", async () => {
    setSavings(1500);

    await createLead({
      ...input,
      purpose: "meterline-call",
    });

    expect(mocks.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        purpose: "meterline-call",
      })
    );
  });

  it.each([0, 999, 1000])(
    "rejects consultation requests at $%s savings",
    async (savings) => {
      setSavings(savings);

      await expect(
        createLead({
          ...input,
          purpose: "meterline-call",
        })
      ).rejects.toThrow("LEAD_PURPOSE_NOT_ELIGIBLE");

      expect(mocks.insert).not.toHaveBeenCalled();
      expect(mocks.sendReportEmail).not.toHaveBeenCalled();
    }
  );

  it.each([0, 49.99])(
    "accepts price-drop signups at $%s savings",
    async (savings) => {
      setSavings(savings);

      await createLead({
        ...input,
        purpose: "price-drop",
      });

      expect(mocks.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          purpose: "price-drop",
        })
      );
    }
  );

  it.each([50, 1000])(
    "rejects price-drop signups at $%s savings",
    async (savings) => {
      setSavings(savings);

      await expect(
        createLead({
          ...input,
          purpose: "price-drop",
        })
      ).rejects.toThrow("LEAD_PURPOSE_NOT_ELIGIBLE");

      expect(mocks.insert).not.toHaveBeenCalled();
      expect(mocks.sendReportEmail).not.toHaveBeenCalled();
    }
  );

  it("defaults existing submissions to report purpose", async () => {
    setSavings(100);

    await createLead(input);

    expect(mocks.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        purpose: "report",
      })
    );
  });

  it("checks duplicates using the requested purpose", async () => {
    setSavings(1500);

    mocks.single
      .mockResolvedValueOnce({
        data: null,
        error: { code: "23505" },
      })
      .mockResolvedValueOnce({
        data: {
          id: leadId,
          email_status: "sent",
        },
        error: null,
      });

    const result = await createLead({
      ...input,
      purpose: "meterline-call",
    });

    expect(result.duplicate).toBe(true);

    expect(mocks.eq).toHaveBeenCalledWith(
      "purpose",
      "meterline-call"
    );

    expect(mocks.sendReportEmail).not.toHaveBeenCalled();
  });

  it("accepts price-drop signup for efficient workloads", async () => {
    setSavings(100, 4);

    await createLead({
      ...input,
      purpose: "price-drop",
    });

    expect(mocks.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        purpose: "price-drop",
      })
    );
  });

  it("prioritizes consultation over price-drop signup", async () => {
    setSavings(1500, 3);

    await expect(
      createLead({
        ...input,
        purpose: "price-drop",
      })
    ).rejects.toThrow("LEAD_PURPOSE_NOT_ELIGIBLE");

    expect(mocks.insert).not.toHaveBeenCalled();
  });

});
