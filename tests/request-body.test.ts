import { describe, expect, it } from "vitest";
import { readJsonBody } from "@/lib/request-body";

function createRequest(body: string): Request {
  return new Request("http://localhost/api/test", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body,
  });
}

describe("Request body protection", () => {
  it("accepts valid JSON", async () => {
    const request = createRequest(
      JSON.stringify({ name: "TokenPilot" })
    );

    const result = await readJsonBody(request, 1024);

    expect(result).toEqual({
      name: "TokenPilot",
    });
  });

  it("rejects invalid JSON", async () => {
    const request = createRequest("{invalid}");

    await expect(
      readJsonBody(request, 1024)
    ).rejects.toMatchObject({
      status: 400,
    });
  });

  it("rejects an oversized request", async () => {
    const request = createRequest(
      JSON.stringify({ text: "a".repeat(2000) })
    );

    await expect(
      readJsonBody(request, 1024)
    ).rejects.toMatchObject({
      status: 413,
    });
  });

  it("rejects an oversized declared content length", async () => {
    const request = new Request(
      "http://localhost/api/test",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": "5000",
        },
        body: "{}",
      }
    );

    await expect(
      readJsonBody(request, 1024)
    ).rejects.toMatchObject({
      status: 413,
    });
  });

  it("rejects an empty request body", async () => {
    const request = createRequest("");

    await expect(
      readJsonBody(request, 1024)
    ).rejects.toMatchObject({
      status: 400,
    });
  });

  it("rejects unsupported content types", async () => {
    const request = new Request(
      "http://localhost/api/test",
      {
        method: "POST",
        headers: {
          "Content-Type": "text/plain",
        },
        body: "hello",
      }
    );

    await expect(
      readJsonBody(request, 1024)
    ).rejects.toMatchObject({
      status: 415,
    });
  });

  it("measures UTF-8 bytes instead of character count", async () => {
    const body = JSON.stringify({
      text: "😀".repeat(20),
    });

    const request = createRequest(body);

    await expect(
      readJsonBody(request, 60)
    ).rejects.toMatchObject({
      status: 413,
    });
  });

  it("accepts a body exactly at the size limit", async () => {
    const body = JSON.stringify({
      name: "TokenPilot",
    });

    const request = createRequest(body);

    await expect(
      readJsonBody(
        request,
        Buffer.byteLength(body, "utf8")
      )
    ).resolves.toEqual({
      name: "TokenPilot",
    });
  });
});