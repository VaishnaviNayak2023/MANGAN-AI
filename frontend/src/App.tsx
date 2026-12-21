import { useEffect, useState } from "react";
import { generateRecommendations, getDashboard } from "./api";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { Equipment } from "./pages/Equipment";
import { Production } from "./pages/Production";
import { Recommendations } from "./pages/Recommendations";
import { RealSources } from "./pages/RealSources";
import { ReserveMap } from "./pages/ReserveMap";
import { Satellite } from "./pages/Satellite";
import type { Dashboard as DashboardData } from "./types";
import { formatDate } from "./utils";

const PAGES: Record<string, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Operational overview",
    subtitle:
      "Integrated prospectivity, production, equipment, and satellite signals for a single operational decision.",
  },
  reserve: {
    title: "Reserve intelligence",
    subtitle:
      "Mineral prospectivity and exploration targeting across the synthetic drill-grid.",
  },
  production: {
    title: "Production analytics",
    subtitle:
      "Forecast production, quantify shortfall risk, and inspect the drivers behind the model output.",
  },
  equipment: {
    title: "Equipment intelligence",
    subtitle:
      "Downtime risk, maintenance alerts, and asset-level operating signals.",
  },
  satellite: {
    title: "Satellite intelligence",
    subtitle:
      "Environmental indicators for vegetation, moisture, rainfall, temperature, and terrain.",
  },
  sources: {
    title: "Real-world sources",
    subtitle:
      "Live NASA POWER weather, SRTM elevation, Sentinel-1/2 catalog and reflectance, and Bhuvan WMS data.",
  },
  recommendations: {
    title: "Recommendations",
    subtitle:
      "Action-oriented recommendations with expected impact, priority, and approval status.",
  },
};

function Skeleton() {
  return (
    <div className="skeleton-wrap">
      <div className="skeleton kpi-skeleton" />
      <div className="skeleton card-skeleton" />
      <div className="skeleton card-skeleton" />
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="error-state">
      <div className="error-mark">!</div>
      <h2>Unable to load MANGAN-AI</h2>
      <p>{message}</p>
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      setData(await getDashboard());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function regenerate() {
    if (!data) {
      return;
    }
    try {
      const result = await generateRecommendations();
      setData((previous) =>
        previous
          ? {
              ...previous,
              recommendations: result.recommendations,
              optimization: result.optimization,
              production: {
                ...previous.production,
                forecast: result.forecast,
              },
            }
          : previous,
      );
    } catch (regenerateError) {
      setError(
        regenerateError instanceof Error
          ? regenerateError.message
          : "Unable to regenerate recommendations.",
      );
    }
  }

  const current = PAGES[page] ?? PAGES.dashboard;
  const updatedAt = data ? formatDate(data.meta.generated_at) : "Waiting for data...";

  return (
    <Layout
      page={page}
      onNavigate={setPage}
      title={current.title}
      subtitle={current.subtitle}
      updatedAt={updatedAt}
    >
      {loading ? (
        <Skeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : data ? (
        <>
          {page === "dashboard" ? (
            <Dashboard
              data={data}
              onRefresh={load}
              onRegenerate={regenerate}
              onNavigate={setPage}
            />
          ) : null}
          {page === "reserve" ? <ReserveMap data={data} onRefresh={load} /> : null}
          {page === "production" ? (
            <Production data={data} onRefresh={load} />
          ) : null}
          {page === "equipment" ? (
            <Equipment data={data} onRefresh={load} />
          ) : null}
          {page === "satellite" ? (
            <Satellite data={data} onNavigate={setPage} />
          ) : null}
          {page === "sources" ? <RealSources /> : null}
          {page === "recommendations" ? (
            <Recommendations data={data} />
          ) : null}
        </>
      ) : null}
    </Layout>
  );
}
