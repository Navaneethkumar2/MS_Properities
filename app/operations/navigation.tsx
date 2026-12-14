"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { logout as adminLogout } from "../actions";
import { teamLogout } from "./actions";

type NavigationItem = [key: string, label: string];
type VentureItem = { id: string; name: string; plotCount: number };

const icons: Record<string, string> = {
  sales: "fa-chart-line",
  customers: "fa-users",
  reviews: "fa-circle-check",
  expenses: "fa-coins",
  reports: "fa-file-lines",
  team: "fa-sitemap",
  profile: "fa-user",
  activity: "fa-clock-rotate-left",
};

const agentItems = [
  ["add", "Add Agent", "/agent/create"],
  ["view", "View Agent", "/agent/view"],
  ["edit", "Edit Agent", "/agent/edit"],
  ["reports", "Agents Report", "/agent/agentreports"],
  ["spot", "Spot Commission", "/agent/agentgenealogy"],
  ["advance", "Advance Comm. Reports", "/agent/advanceCommissionPayments"],
  ["settlement", "Settlement Comm. Reports", "/agent/manageCommissionPayments"],
  ["blocked", "Blocked Agents Report", "/agent/blockedagentreports"],
] as const;

const customerItems = [
  { key: "new", label: "New Customer", icon: "fa-user-plus", href: "/sales/create" },
  { key: "renewal", label: "Renewal", icon: "fa-rotate", href: "/sales/nextPayment" },
  { key: "view", label: "View Customer", icon: "fa-eye", href: "/sales/viewcustomer" },
  { key: "update", label: "Update Customer", icon: "fa-pen-to-square", href: "/sales/edit" },
  { key: "update-receipt", label: "Update Receipt", icon: "fa-receipt", href: "/paymenthistory/updateReceipt" },
  { key: "print-receipt", label: "Print Receipt", icon: "fa-print", href: "/paymenthistory/showinvoiceDetails" },
  { key: "receipt-upload", label: "Receipt Upload", icon: "fa-upload", href: "/paymenthistory/viewUploadReceipt" },
  { key: "agreement-print", label: "Agreement Print", icon: "fa-file-contract", href: "/sales/printAgreement" },
  { key: "agreement-upload", label: "Agreement Copy Upload", icon: "fa-copy", href: "/sales/uploadAgreementDocuments" },
  { key: "registration-fee", label: "Registration Fee Entry", icon: "fa-copy", href: "/sales/registrationfeeentry" },
  { key: "registration-receipt", label: "Registration Fee Receipt upload", icon: "fa-copy", href: "/sales/showUploadReceiptForm" },
  { key: "registration-documents", label: "Registration Documents Upload", icon: "fa-file-invoice", href: "/sales/showUploadForm" },
  { key: "plot-block", label: "Plot Release Or Block", icon: "fa-unlock", href: "/plots/searchPlot" },
  { key: "customer-block", label: "Customer ID Release Or Block", icon: "fa-ban", href: "/sales/releaseOrBlockCustomer" },
];

export default function OperationsNavigation({
  collapsed,
  onToggleCollapsed,
  items,
  view,
  actor,
  workspaceView,
  masterView,
  agentView,
  customerView,
  portfolioCount,
  branchCount,
  ventures,
}: {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  items: NavigationItem[];
  view: string;
  actor: { name: string; role: string; admin: boolean };
  workspaceView?: "dashboard";
  masterView?: "projects" | "plots" | "cadres" | "branches" | "states" | "offers";
  agentView?: string;
  customerView?: string;
  portfolioCount: number;
  branchCount: number;
  ventures: VentureItem[];
}) {
  const [open, setOpen] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<"master" | "agents" | "customers" | null>(
    masterView ? "master" : agentView ? "agents" : customerView || view === "customers" ? "customers" : null,
  );

  useEffect(() => {
    setExpandedGroup(masterView ? "master" : agentView ? "agents" : customerView || view === "customers" ? "customers" : null);
  }, [masterView, agentView, customerView, view]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="operations-menu-button"
        aria-expanded={open}
        aria-controls="operations-sidebar"
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden="true">☰</span>
        Menu
      </button>
      {open && (
        <button
          className="operations-sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        id="operations-sidebar"
        className={`operations-sidebar ${open ? "open" : ""}`}
      >
        <div className="operations-sidebar-brand brand">
          <img className="brand-logo" src="/marketing/nav-logo.webp" alt="MS Properties" />
          <div>
            MS Properties<span>ADMIN HUB</span>
          </div>
          <button
            type="button"
            className="operations-sidebar-close"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
          >
            ×
          </button>
        </div>
        <div className="operations-sidebar-scroll">
          <div className="workspace-label sidebar-menu-heading"><span>MENU</span><button type="button" className="sidebar-menu-toggle" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!collapsed} aria-controls="operations-sidebar" onClick={onToggleCollapsed}><Menu size={19} aria-hidden="true" /></button></div>
        {actor.admin && (
          <nav aria-label="Dashboard">
              <Link
                className={workspaceView === "dashboard" ? "nav active" : "nav"}
                aria-current={workspaceView === "dashboard" ? "page" : undefined}
                href="/admin"
                title="Dashboard"
                onClick={() => setOpen(false)}
              >
                <i className="fa-solid fa-chart-pie" aria-hidden="true" />
                <span>Dashboard</span>
              </Link>
          </nav>
        )}
        {actor.admin && (
          <details
            className="sidebar-accordion"
            open={expandedGroup === "master"}
          >
            <summary title="Master Data" className={expandedGroup === "master" ? "nav active" : "nav"} onClick={(event) => {
              event.preventDefault();
              if (collapsed) { onToggleCollapsed(); setExpandedGroup("master"); return; }
              setExpandedGroup((current) => current === "master" ? null : "master");
            }}>
              <i className="fa-solid fa-database" aria-hidden="true" />
              <span>Master Data</span>
              <i className="fa-solid fa-angle-down nav-chevron" aria-hidden="true" />
            </summary>
            <nav aria-label="Master Data">
              <Link
                className={masterView === "projects" ? "nav active" : "nav"}
                href="/projects"
                onClick={() => setOpen(false)}
              >
                <i className="nav-sub-icon" aria-hidden="true" />
                <span>Projects</span>
                <span>{ventures.length}</span>
              </Link>
              <Link
                className={masterView === "plots" ? "nav active" : "nav"}
                aria-current={masterView === "plots" ? "page" : undefined}
                href="/plots"
                onClick={() => setOpen(false)}
              >
                <i className="nav-sub-icon" aria-hidden="true" />
                <span>Plots</span>
                <span>{portfolioCount}</span>
              </Link>
              <Link
                className={masterView === "cadres" ? "nav active" : "nav"}
                aria-current={masterView === "cadres" ? "page" : undefined}
                href="/cadres/manage"
                onClick={() => setOpen(false)}
              >
                <i className="nav-sub-icon" aria-hidden="true" />
                <span>Cadres</span>
              </Link>
              {([
                ["branches", "Branches", "/branches/manage"],
                ["states", "States", "/states/manage"],
                ["offers", "Agent Offers", "/agentOffer"],
              ] as const).map(([key, label, href]) => (
                <Link key={key} href={href} className={masterView === key ? "nav active" : "nav"}
                  aria-current={masterView === key ? "page" : undefined}
                  onClick={() => setOpen(false)}>
                  <i className="nav-sub-icon" aria-hidden="true" /><span>{label}</span>
                </Link>
              ))}
            </nav>
          </details>
        )}
        {actor.admin && (
          <details className="sidebar-accordion" open={expandedGroup === "agents"}>
            <summary title="Agents" className={expandedGroup === "agents" ? "nav active" : "nav"} onClick={(event) => {
              event.preventDefault();
              if (collapsed) { onToggleCollapsed(); setExpandedGroup("agents"); return; }
              setExpandedGroup((current) => current === "agents" ? null : "agents");
            }}>
              <i className="fa-solid fa-user-tie" aria-hidden="true" />
              <span>Agents</span>
              <i className="fa-solid fa-angle-down nav-chevron" aria-hidden="true" />
            </summary>
            <nav aria-label="Agents">
              {agentItems.map(([key, label, href]) => (
                <Link
                  key={key}
                  href={href}
                  className={agentView === key ? "nav active" : "nav"}
                  aria-current={agentView === key ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  <i className="nav-sub-icon" aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              ))}
            </nav>
          </details>
        )}
        {actor.admin && (
          <details className="sidebar-accordion" open={expandedGroup === "customers"}>
            <summary title="Customers" className={expandedGroup === "customers" ? "nav active" : "nav"} onClick={(event) => {
              event.preventDefault();
              if (collapsed) { onToggleCollapsed(); setExpandedGroup("customers"); return; }
              setExpandedGroup((current) => current === "customers" ? null : "customers");
            }}>
              <i className="fa-solid fa-users" aria-hidden="true" />
              <span>Customers</span>
              <i className="fa-solid fa-angle-down nav-chevron" aria-hidden="true" />
            </summary>
            <nav aria-label="Customers">
              {customerItems.map((item) => <Link key={item.key} href={item.href} className={customerView === item.key ? "nav active" : "nav"} aria-current={customerView === item.key ? "page" : undefined} onClick={() => setOpen(false)}>
                <i className={`fa-solid ${item.icon}`} aria-hidden="true" /><span>{item.label}</span>
              </Link>)}
            </nav>
          </details>
        )}
        <div className="workspace-label">OPERATIONS</div>
        <nav
          className="workspace-feature-nav"
          aria-label="Sales and operations features"
        >
          {items.filter(([key]) => !actor.admin || key !== "customers").map(([key, label]) => (
            <Link
              key={key}
              href={`/operations?view=${key}`}
              title={label}
              className={view === key ? "nav active" : "nav"}
              aria-current={view === key ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <i className={`fa-solid ${icons[key] || "fa-circle"}`} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        {actor.admin && (
          <>
            <div className="workspace-label">YOUR VENTURES</div>
            <nav aria-label="Ventures">
              {ventures.map((venture) => (
                <Link
                  className="nav"
                  href={`/plots?venture=${venture.id}`}
                  key={venture.id}
                  onClick={() => setOpen(false)}
                >
                  <i className="nav-sub-icon" aria-hidden="true" />
                  <span>{venture.name}</span>
                  <span>{venture.plotCount}</span>
                </Link>
              ))}
            </nav>
          </>
        )}
        </div>
        <div className="sidebar-bottom operations-sidebar-account">
          <span className="avatar" aria-hidden="true">
            {actor.name.slice(0, 2).toUpperCase()}
          </span>
          <div>
            <strong>{actor.name}</strong>
            <small>{actor.role}</small>
          </div>
          <form action={actor.admin ? adminLogout : teamLogout}>
            <button className="signout" title="Logout" aria-label="Logout">
              <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true" />
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
