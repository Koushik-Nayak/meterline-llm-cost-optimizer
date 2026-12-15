export class RequestBodyError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "RequestBodyError";
  }
}

export async function readJsonBody(
  request: Request,
  maxBytes: number
): Promise<unknown> {
  if (!Number.isSafeInteger(maxBytes) || maxBytes <= 0) {
    throw new Error("Invalid request size limit.");
  }

  const contentType =
    request.headers.get("content-type") ?? "";

  if (
    contentType.split(";")[0].trim().toLowerCase() !==
    "application/json"
  ) {
    throw new RequestBodyError(
      "Content-Type must be application/json.",
      415
    );
  }

  const contentLength =
    request.headers.get("content-length");

  if (
    contentLength !== null &&
    Number(contentLength) > maxBytes
  ) {
    throw new RequestBodyError(
      "Request is too large.",
      413
    );
  }

  const reader = request.body?.getReader();

  if (!reader) {
    throw new RequestBodyError(
      "Request body is required.",
      400
    );
  }

  const decoder = new TextDecoder("utf-8", {
    fatal: true,
  });

  let rawBody = "";
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => undefined);

        throw new RequestBodyError(
          "Request is too large.",
          413
        );
      }

      rawBody += decoder.decode(value, {
        stream: true,
      });
    }

    rawBody += decoder.decode();
  } catch (error) {
    if (error instanceof RequestBodyError) {
      throw error;
    }

    await reader.cancel().catch(() => undefined);

    throw new RequestBodyError(
      "Unable to read request body.",
      400
    );
  } finally {
    reader.releaseLock();
  }

  if (!rawBody.trim()) {
    throw new RequestBodyError(
      "Request body is required.",
      400
    );
  }

  try {
    return JSON.parse(rawBody);
  } catch {
    throw new RequestBodyError(
      "Invalid JSON request.",
      400
    );
  }
}