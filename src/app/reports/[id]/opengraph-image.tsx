
import { ImageResponse } from "next/og";
import { getReport } from "@/lib/report-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const alt = "TokenPilot LLM cost savings report";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

interface ImageProps {
  params: Promise<{
    id: string;
  }>;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function OpenGraphImage({
  params,
}: ImageProps) {
  const { id } = await params;
  const report = await getReport(id);

  if (!report) {
    return new ImageResponse(
      (
        <div
          style={{
            display: "flex",
            width: "100%",
            height: "100%",
            alignItems: "center",
            justifyContent: "center",
            background: "#0f172a",
            color: "#ffffff",
            fontSize: 48,
          }}
        >
          TokenPilot — Report not found
        </div>
      ),
      size
    );
  }

  const { result } = report;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          background: "#0f172a",
          color: "#ffffff",
          padding: 55,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: 34,
              fontWeight: 700,
            }}
          >
            Token
            <span style={{ color: "#60a5fa" }}>
              Pilot
            </span>
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 22,
              color: "#94a3b8",
            }}
          >
            by Meterline
          </div>
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 42,
            fontSize: 25,
            color: "#cbd5e1",
          }}
        >
          LLM cost optimization report
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 12,
            fontSize: 82,
            fontWeight: 700,
            color: "#6ee7b7",
            letterSpacing: -3,
          }}
        >
          {formatCurrency(result.annualSavings)}
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 30,
            color: "#e2e8f0",
          }}
        >
          Potential annual savings
        </div>

        <div
          style={{
            display: "flex",
            gap: 20,
            marginTop: 35,
          }}
        >
          {[
            {
              label: "Current monthly",
              value: formatCurrency(
                result.currentMonthlyCost
              ),
            },
            {
              label: "Optimized monthly",
              value: formatCurrency(
                result.optimizedMonthlyCost
              ),
            },
            {
              label: "Potential reduction",
              value:
                result.savingsPercentage.toFixed(1) + "%",
            },
          ].map((metric) => (
            <div
              key={metric.label}
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                padding: 22,
                background: "#1e293b",
                borderRadius: 16,
                border: "1px solid #334155",
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: 20,
                  color: "#94a3b8",
                }}
              >
                {metric.label}
              </div>

              <div
                style={{
                  display: "flex",
                  marginTop: 10,
                  fontSize: 34,
                  fontWeight: 700,
                }}
              >
                {metric.value}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: "auto",
            fontSize: 19,
            color: "#94a3b8",
          }}
        >
          Spend less on LLMs. Build more.
          {"  |  "}
          Estimated savings
        </div>
      </div>
    ),
    size
  );
}
