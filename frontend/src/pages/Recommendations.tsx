import { useState } from "react";
import { generateRecommendations } from "../api";
import { RecommendationsPanel } from "../components/RecommendationsPanel";
import type { Dashboard } from "../types";

interface RecommendationsProps {
  data: Dashboard;
}

export function Recommendations({ data }: RecommendationsProps) {
  const [items, setItems] = useState(data.recommendations);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function regenerate() {
    setBusy(true);
    setNotice("");
    try {
      const result = await generateRecommendations();
      setItems(result.recommendations);
      setNotice("Recommendations regenerated from the current model outputs.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Recommendation generation failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="card">
        <div className="card-head">
          <div>
            <h2>Recommendation queue</h2>
            <p className="card-sub">
              {items.length} actions · prioritized by production impact and operational risk
            </p>
          </div>
          <button type="button" onClick={regenerate} disabled={busy}>
            {busy ? "Regenerating..." : "Regenerate"}
          </button>
        </div>
        <div className="card-body">
          <RecommendationsPanel items={items} detailed />
          {notice ? <p className="notice">{notice}</p> : null}
        </div>
      </section>

      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Decision boundary</h2>
              <p className="card-sub">What the recommendation engine is and is not</p>
            </div>
          </div>
          <div className="card-body">
            <p>
              MANGAN-AI converts model outputs into candidate operational actions. It does
              not authorize production changes, approve maintenance, or certify mineral
              resources.
            </p>
            <p className="note">
              Final decisions require mine-plan review, safety and environmental assessment,
              and approval by authorized mine personnel.
            </p>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2>Approval and audit</h2>
              <p className="card-sub">Traceability for prototype decisions</p>
            </div>
          </div>
          <div className="card-body">
            <div className="meta-list">
              <span>
                Status values: <strong>pending approval / monitoring</strong>
              </span>
              <span>
                Owner: <strong>Mining Superintendent / Planning / Operations Control</strong>
              </span>
              <span>
                Approval: <strong>Required for production actions</strong>
              </span>
            </div>
            <p className="note">
              In the prototype, recommendations are generated deterministically from the
              current forecast and asset risks. A production deployment should append user
              approvals, timestamps, and audit records.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
