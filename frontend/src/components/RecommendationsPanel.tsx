import type { Recommendation } from "../types";
import { formatTonnes } from "../utils";
import { RiskBadge } from "./RiskBadge";

interface RecommendationsPanelProps {
  items: Recommendation[];
  detailed?: boolean;
}

export function RecommendationsPanel({
  items,
  detailed = false,
}: RecommendationsPanelProps) {
  if (items.length === 0) {
    return <p className="note">No recommendations generated for the current scenario.</p>;
  }

  return (
    <div className="rec-list">
      {items.map((recommendation) => (
        <article className="rec-item" key={recommendation.id}>
          <div className="rec-top">
            <RiskBadge level={recommendation.priority} />
            <span className="rec-status">{recommendation.status}</span>
          </div>
          <h3>{recommendation.title}</h3>
          {detailed ? <p className="rec-issue">{recommendation.issue}</p> : null}
          <div className="rec-action">
            <span className="action-label">Action</span>
            <span>{recommendation.action}</span>
          </div>
          {detailed ? <p className="rec-rationale">{recommendation.rationale}</p> : null}
          <div className="rec-foot">
            <span>
              Expected impact{" "}
              <strong>
                +{formatTonnes(recommendation.expected_impact_tonnes)} t
              </strong>
            </span>
            <span className="muted">{recommendation.owner}</span>
          </div>
        </article>
      ))}
    </div>
  );
}
