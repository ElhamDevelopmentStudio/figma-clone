import dns from "dns/promises";
import { NextResponse } from "next/server";
import { AuthError, requireFunnelAccess } from "@/lib/auth-guards";

export async function POST(req: Request) {
  let body: { funnelId?: string; domain?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const funnelId = body.funnelId?.trim();
  const domain = body.domain?.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");

  if (!funnelId || !domain || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain)) {
    return NextResponse.json(
      { error: "Valid funnelId and custom domain are required" },
      { status: 400 }
    );
  }

  try {
    await requireFunnelAccess(funnelId);
  } catch (err) {
    const status = err instanceof AuthError ? err.status : 403;
    return NextResponse.json({ error: "Forbidden" }, { status });
  }

  const cnameTarget = (process.env.NEXT_PUBLIC_DOMAIN || "localhost:3000").split(":")[0];
  let records: string[] = [];
  let verified = false;

  try {
    records = await dns.resolveCname(domain);
    verified = records.some(
      (r) => r.toLowerCase().replace(/\.$/, "") === cnameTarget
    );
  } catch {
    records = [];
    verified = false;
  }

  return NextResponse.json({
    domain,
    cnameTarget,
    records,
    verified,
    sslStatus: verified ? "active" : "pending_dns",
  });
}
