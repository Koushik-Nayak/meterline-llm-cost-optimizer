import "server-only";
import nodemailer from "nodemailer";

interface ReportEmail {
  to: string;
  reportUrl: string;
  monthlySavings: number;
  annualSavings: number;
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_APP_PASSWORD;

  if (!host || !user || !pass) {
    throw new Error("Email configuration is missing.");
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user, pass },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  });
}

export async function sendReportEmail({
  to,
  reportUrl,
  monthlySavings,
  annualSavings,
}: ReportEmail): Promise<void> {
  const from = process.env.EMAIL_FROM;

  if (!from) {
    throw new Error("Email sender is not configured.");
  }

  const url = new URL(reportUrl);

  if (
    url.protocol !== "https:" &&
    url.protocol !== "http:"
  ) {
    throw new Error("Invalid report URL.");
  }

  const safeUrl = url.href
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

  const monthly = currency.format(monthlySavings);
  const annual = currency.format(annualSavings);
  const transporter = createTransporter();

  try {
    const info = await transporter.sendMail({
      from,
      to,
      subject: "Your TokenPilot savings report",

      text: [
        "Your LLM cost optimization report is ready.",
        "",
        `Estimated monthly savings: ${monthly}`,
        `Estimated annual savings: ${annual}`,
        "",
        `View your report: ${url.href}`,
        "",
        "These estimates depend on your workload and model pricing.",
        "",
        "TokenPilot by Meterline",
      ].join("\n"),

      html: `
        <div style="font-family:Arial,sans-serif;
                    max-width:600px;margin:auto;
                    color:#0f172a;padding:24px;">

          <h2 style="color:#2563eb;">TokenPilot</h2>

          <h1>Your savings report is ready</h1>

          <p>Here is your estimated LLM cost reduction.</p>

          <div style="background:#f1f5f9;
                      padding:24px;border-radius:12px;">

            <p>Estimated monthly savings</p>
            <h2 style="color:#047857;">${monthly}</h2>

            <p>Estimated annual savings</p>
            <h2 style="color:#047857;">${annual}</h2>

          </div>

          <p style="margin:32px 0;">
            <a href="${safeUrl}"
               style="background:#2563eb;color:white;
                      padding:14px 24px;border-radius:8px;
                      text-decoration:none;">
              View your report
            </a>
          </p>

          <p style="font-size:13px;color:#64748b;">
            Savings are estimates based on your workload,
            model pricing and optimization assumptions.
          </p>

          <hr style="border:0;border-top:1px solid #e2e8f0;">

          <p style="font-size:12px;color:#64748b;">
            TokenPilot by Meterline<br>
            You received this email because you requested
            a savings report.
          </p>

        </div>
      `,
    });

    if (info.accepted.length === 0) {
      throw new Error("Email was not accepted.");
    }
  } finally {
    transporter.close();
  }
}