import "server-only";

export function arePublicApisEnabled(): boolean {
  if (process.env.NODE_ENV === "development") {
    return true;
  }

  return (
    process.env.ENABLE_PUBLIC_APIS === "true" &&
    process.env.VERCEL === "1"
  );
}