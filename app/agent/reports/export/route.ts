import { currentAdmin } from "../../../../lib/auth";
import { agentRows, displayDate } from "../../report-data";

export const dynamic = "force-dynamic";

const csv = (value: unknown) => {
  const raw = String(value ?? "");
  const safe = /^[=+@\-\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replaceAll('"', '""')}"`;
};

export async function GET(request: Request) {
  if (!await currentAdmin()) return new Response("Unauthorized", { status: 401 });
  const params = new URL(request.url).searchParams;
  const blocked = params.get("kind") === "blocked" ? true : undefined;
  const { rows } = await agentRows(blocked, { from: params.get("from") || undefined, to: params.get("to") || undefined, branch: params.get("branch") || undefined }, false);
  const header = ["Agent Code", "Name", "Cadre Name", "Join Date", "Branch", "Introduced Code", "Introduced Cadre", "Mobile Number", "Instagram ID", "Photo", "Application", "PAN Card", "Aadhaar Card", "Bank Passbook", "Status"];
  const lines = rows.map(agent => [
    agent.memberCode, agent.name, agent.level?.name || "Agent", displayDate(agent.agentProfile?.joinDate), agent.branch?.name || "", agent.manager?.memberCode || "Admin", agent.manager?.level?.name || "", agent.phone, agent.agentProfile?.instagramId || "",
    ...["PHOTO", "APPLICATION", "PAN", "AADHAAR", "BANK_PASSBOOK"].map(kind => agent.agentDocuments.some(item => item.kind === kind) ? "Available" : "N/A"), agent.blocked ? "Inactive" : "Active",
  ]);
  const body = "\uFEFF" + [header, ...lines].map(row => row.map(csv).join(",")).join("\r\n") + "\r\n";
  return new Response(body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${blocked ? "blocked-agents" : "agents"}.csv"`, "Cache-Control": "private, no-store" } });
}
