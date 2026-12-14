"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { ExternalLink, LayoutGrid, Search } from "lucide-react";
import OperationsNavigation from "./operations/navigation";

type Actor = { name: string; role: string; admin: boolean };
type Venture = { id: string; name: string; plotCount: number };

const items: [string, string][] = [
  ["sales", "Sales & plots"],
  ["customers", "Customers"],
  ["reviews", "Approvals"],
  ["expenses", "Expenses"],
  ["reports", "Day book & reports"],
  ["team", "Team & hierarchy"],
  ["activity", "Activity"],
];

const adminQuickLinks = [
  { label: "Dashboard", href: "/admin" },
  { label: "Projects", href: "/projects" },
  { label: "Create Project", href: "/projects/create" },
  { label: "Plots", href: "/plots" },
  { label: "Create Plot", href: "/plots/create" },
  { label: "Cadres", href: "/cadres/manage" },
  { label: "Branches", href: "/branches/manage" },
  { label: "States", href: "/states/manage" },
  { label: "Agent Offers", href: "/agentOffer" },
  { label: "Agents", href: "/agent/view" },
  { label: "Create Agent", href: "/agent/create" },
  { label: "Customers", href: "/operations?view=customers" },
  { label: "Sales & plots", href: "/operations?view=sales" },
  { label: "Approvals", href: "/operations?view=reviews" },
  { label: "Expenses", href: "/operations?view=expenses" },
  { label: "Day book & reports", href: "/operations?view=reports" },
];

const customerActions: Record<string, string> = {
  create: "new",
  nextPayment: "renewal",
  viewcustomer: "view",
  edit: "update",
  printAgreement: "agreement-print",
  uploadAgreementDocuments: "agreement-upload",
  registrationfeeentry: "registration-fee",
  showUploadReceiptForm: "registration-receipt",
  showUploadForm: "registration-documents",
  releaseOrBlockCustomer: "customer-block",
};

const paymentActions: Record<string, string> = {
  updateReceipt: "update-receipt",
  showinvoiceDetails: "print-receipt",
  viewUploadReceipt: "receipt-upload",
};

function starts(pathname: string, segment: string) {
  return pathname === segment || pathname.startsWith(`${segment}/`);
}

export default function PersistentShell({
  children,
  actor,
  ventures,
  branchCount,
  notifications,
}: {
  children: ReactNode;
  actor: Actor | null;
  ventures: Venture[];
  branchCount: number;
  notifications: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const operations = starts(pathname, "/operations");
  const adminRoute =
    actor?.admin &&
    (pathname === "/admin" ||
      [
        "/projects",
        "/plots",
        "/cadres",
        "/branches",
        "/states",
        "/agentOffer",
        "/agent",
        "/sales",
        "/paymenthistory",
        "/customers",
      ].some((segment) => starts(pathname, segment)));

  const quickMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const ventureMatches = ventures
      .filter((v) => v.name.toLowerCase().includes(q))
      .map((v) => ({
        label: `${v.name} (${v.plotCount} plots)`,
        href: `/plots?venture=${v.id}`,
        group: "Venture",
      }));
    const pageMatches = (actor?.admin ? adminQuickLinks : [])
      .filter((item) => item.label.toLowerCase().includes(q))
      .map((item) => ({ ...item, group: "Page" }));
    return [...ventureMatches, ...pageMatches].slice(0, 7);
  }, [searchQuery, ventures, actor?.admin]);

  if (!actor || (!operations && !adminRoute)) return children;

  let masterView:
    | "projects"
    | "plots"
    | "cadres"
    | "branches"
    | "states"
    | "offers"
    | undefined;
  if (starts(pathname, "/projects")) masterView = "projects";
  else if (starts(pathname, "/plots") && pathname !== "/plots/searchPlot")
    masterView = "plots";
  else if (starts(pathname, "/cadres")) masterView = "cadres";
  else if (starts(pathname, "/branches")) masterView = "branches";
  else if (starts(pathname, "/states")) masterView = "states";
  else if (starts(pathname, "/agentOffer")) masterView = "offers";

  let agentView: string | undefined;
  if (starts(pathname, "/agent/create")) agentView = "add";
  else if (starts(pathname, "/agent/view")) agentView = "view";
  else if (starts(pathname, "/agent/edit")) agentView = "edit";
  else if (starts(pathname, "/agent/agentreports")) agentView = "reports";
  else if (starts(pathname, "/agent/agentgenealogy")) agentView = "spot";
  else if (starts(pathname, "/agent/advanceCommissionPayments"))
    agentView = "advance";
  else if (starts(pathname, "/agent/manageCommissionPayments"))
    agentView = "settlement";
  else if (starts(pathname, "/agent/blockedagentreports"))
    agentView = "blocked";

  let customerView: string | undefined;
  if (starts(pathname, "/sales/"))
    customerView = customerActions[pathname.split("/")[2]];
  else if (starts(pathname, "/paymenthistory/"))
    customerView = paymentActions[pathname.split("/")[2]];
  else if (pathname === "/plots/searchPlot") customerView = "plot-block";

  let view = operations ? searchParams.get("view") || "sales" : "";
  if (operations) {
    customerView = searchParams.get("customerAction") || customerView;
    agentView =
      searchParams.get("agent") ||
      (
        {
          agents: "reports",
          "spot-commission": "spot",
          "advance-commission": "advance",
          "settlement-commission": "settlement",
        } as Record<string, string>
      )[searchParams.get("report") || ""] ||
      agentView;
  }

  return (
    <div className={`portal operations operations-shell${sidebarCollapsed ? " sidebar-collapsed" : ""}`}>
      <OperationsNavigation
        collapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed(value => !value)}
        items={items}
        view={view}
        workspaceView={pathname === "/admin" ? "dashboard" : undefined}
        masterView={masterView}
        agentView={agentView}
        customerView={customerView}
        actor={actor}
        portfolioCount={ventures.reduce(
          (sum, venture) => sum + venture.plotCount,
          0,
        )}
        branchCount={branchCount}
        ventures={ventures}
      />
      <div className="operations-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <div className="operations-mobile-title">MS Properties HUB</div>
            <div className="admin-search-box">
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                aria-label="Quick search ventures and admin pages"
                placeholder="Search ventures, plots, menus..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && quickMatches.length > 0) {
                    e.preventDefault();
                    router.push(quickMatches[0].href);
                    setSearchQuery("");
                    setSearchFocused(false);
                  }
                }}
              />
              {searchFocused && quickMatches.length > 0 && (
                <div className="admin-search-results" role="listbox">
                  {quickMatches.map((match) => (
                    <Link
                      key={match.href}
                      href={match.href}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        router.push(match.href);
                        setSearchQuery("");
                        setSearchFocused(false);
                      }}
                    >
                      <span>{match.label}</span>
                      <small>{match.group}</small>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            {actor.admin && (
              <nav className="admin-topbar-links" aria-label="Quick shortcuts">
                <Link href="/projects">Projects</Link>
                <Link href="/plots">Plots</Link>
                <Link href="/operations?view=reviews">Approvals</Link>
                <Link href="/operations?view=reports">Reports</Link>
              </nav>
            )}
          </div>
          <div className="header-actions">
            <Link
              href="/"
              className="admin-topbar-icon-link"
              title="View public site"
              aria-label="View public site"
            >
              <ExternalLink size={16} />
            </Link>
            {actor.admin && (
              <Link
                href="/operations?view=sales"
                className="admin-topbar-icon-link"
                title="Sales workspace"
                aria-label="Sales workspace"
              >
                <LayoutGrid size={16} />
              </Link>
            )}
            {notifications}
            <div className="admin-topbar-user">
              <span className="admin-topbar-avatar" aria-hidden="true">
                {actor.name.slice(0, 2).toUpperCase()}
              </span>
              <div>
                <strong>{actor.name}</strong>
                <small>{actor.role}</small>
              </div>
            </div>
          </div>
        </header>
        <main className={pathname === "/admin" ? "dashboard-content" : undefined}>
          {children}
        </main>
      </div>
    </div>
  );
}
