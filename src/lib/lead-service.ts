import "server-only";

import { getSupabaseClient } from "@/lib/supabase";
import { getReport } from "@/lib/report-service";
import { sendReportEmail } from "@/lib/email";
import { leadSchema } from "@/schemas/lead";
import type { LeadInput } from "@/schemas/lead";

export interface LeadResult {
  leadId: string;
  reportId: string;
  emailSent: boolean;
  duplicate: boolean;
}

export async function createLead(
  input: LeadInput
): Promise<LeadResult> {
  const lead = leadSchema.parse(input);

  const email = lead.email.trim().toLowerCase();

  const report = await getReport(lead.reportId);

  if (!report) {
    throw new Error("REPORT_NOT_FOUND");
  }

  const appUrl = process.env.APP_URL;

  if (!appUrl) {
    throw new Error("Application URL is not configured.");
  }

  const reportUrl = new URL(
    `/reports/${report.id}`,
    appUrl
  ).toString();

  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from("leads")
    .insert({
      report_id: report.id,
      email,
      company: lead.company || null,
      role: lead.role || null,
      monthly_spend_band: lead.monthlySpendBand || null,
      email_status: "pending",
    })
    .select("id")
    .single();

  if (error?.code === "23505") {
    const {
      data: existingLead,
      error: lookupError,
    } = await supabase
      .from("leads")
      .select("id, email_status")
      .eq("report_id", report.id)
      .eq("email", email)
      .single();

    if (lookupError || !existingLead) {
      console.error("Failed to retrieve existing lead.");

      throw new Error("Unable to retrieve existing lead.");
    }

    return {
      leadId: existingLead.id,
      reportId: report.id,
      emailSent: existingLead.email_status === "sent",
      duplicate: true,
    };
  }

  if (error || !data) {
    console.error("Failed to save lead.");

    throw new Error("Unable to save lead.");
  }

  let emailSent = false;

  try {
    await sendReportEmail({
      to: email,
      reportUrl,
      monthlySavings: report.result.monthlySavings,
      annualSavings: report.result.annualSavings,
    });

    emailSent = true;
  } catch {
    console.error("Report email delivery failed.");
  }

  const { error: updateError } = await supabase
    .from("leads")
    .update({
      email_status: emailSent ? "sent" : "failed",
      email_sent_at: emailSent
        ? new Date().toISOString()
        : null,
    })
    .eq("id", data.id);

  if (updateError) {
    console.error("Failed to update email status.");
  }

  return {
    leadId: data.id,
    reportId: report.id,
    emailSent,
    duplicate: false,
  };
}