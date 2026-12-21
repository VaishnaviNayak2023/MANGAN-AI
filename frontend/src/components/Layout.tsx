import type { ReactNode } from "react";

const NAV = [
  { id: "dashboard", label: "Overview" },
  { id: "reserve", label: "Reserve Intelligence" },
  { id: "production", label: "Production" },
  { id: "equipment", label: "Equipment" },
  { id: "satellite", label: "Satellite" },
  { id: "sources", label: "Real Sources" },
  { id: "recommendations", label: "Recommendations" },
];

interface LayoutProps {
  page: string;
  onNavigate: (page: string) => void;
  title: string;
  subtitle: string;
  updatedAt: string;
  children: ReactNode;
}

export function Layout({
  page,
  onNavigate,
  title,
  subtitle,
  updatedAt,
  children,
}: LayoutProps) {
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">M/A</div>
          <div className="brand-text">
            <div className="brand-name">MANGAN-AI</div>
            <div className="brand-sub">Reserve &amp; production intelligence</div>
          </div>
        </div>

        <nav className="nav">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={page === item.id ? "active" : ""}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot" />
          Demo mode · synthetic data
          <div className="sidebar-meta">MOIL Limited · Ministry of Steel</div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <div className="eyebrow">Manganese reserve intelligence &amp; production optimization</div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          <div className="topbar-right">
            <span className="pill">Synthetic demo</span>
            <span className="updated">{updatedAt}</span>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
