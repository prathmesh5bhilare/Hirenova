import { jobMidLpa, salaryBounds, medianOfSorted } from "../../JobSeeker/salaryMetrics";
import StatIcon from "./StatIcon";
import "./SeekerStats.css";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Config from "../../config/api";
import { withEmployer } from "../../JobSeeker/employers";
import "./WorkspaceHome.css";

function summarizeGroups(jobs, keyFn) {
  const groups = new Map();
  for (const job of jobs) {
    const label = keyFn(job);
    const val = jobMidLpa(job);
    if (!label || val == null || val <= 0) continue;
    const list = groups.get(label) || [];
    list.push(val);
    groups.set(label, list);
  }
  return [...groups.entries()]
    .map(([name, values]) => {
      values.sort((a, b) => a - b);
      const mid = Math.floor(values.length / 2);
      const median =
        values.length % 2 === 1 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
      return {
        name,
        count: values.length,
        min: Math.min(...values),
        max: Math.max(...values),
        median: Number(median.toFixed(1)),
      };
    })
    .sort((a, b) => b.median - a.median);
}

export default function SalariesPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Salaries & Compensation | HireNova";
    const controller = new AbortController();
    axios
      .get(Config.SERVER_URL + "user/public-jobs", {
        signal: controller.signal,
      })
      .then(({ data }) => {
        setJobs((data.jobs || []).map(withEmployer));
        setLoading(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Could not load salary benchmarks.");
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, []);

  const byCategory = useMemo(
    () => summarizeGroups(jobs, (j) => j.category || "General"),
    [jobs]
  );
  const byCity = useMemo(
    () => summarizeGroups(jobs, (j) => j.location?.trim()),
    [jobs]
  );
  const overallMax = useMemo(
    () => Math.max(10, ...byCategory.map((g) => g.max), ...byCity.map((g) => g.max)),
    [byCategory, byCity]
  );

  const allValues = useMemo(
    () => jobs.map(jobMidLpa).filter((v) => v != null && v > 0).sort((a, b) => a - b),
    [jobs]
  );
  const marketMedian = allValues.length
    ? medianOfSorted(allValues).toFixed(1)
    : "—";
  const topOffer = allValues.length ? Math.max(...jobs.map(job => salaryBounds(job)?.[1] ?? 0)).toFixed(1) : "—";

  return (
    <main className="workspace-home">
      <div className="workspace-shell">
        <section className="workspace-intro">
          <h1>Salary &amp; Compensation Benchmarks</h1>
          <p className="workspace-subtitle">
            Live annual package ranges (₹ LPA) calculated directly from active openings on HireNova.
          </p>

          <div className="workspace-stats" style={{ marginTop: 18 }}>
            <div className="ws-stat-card" style={{ cursor: "default" }}>
              <div className="ws-stat-top">
                <span className="ws-stat-icon">
                  <StatIcon name="currency-rupee" />
                </span>
                <div>
                  <strong className="ws-stat-value">₹{marketMedian} LPA</strong>
                  <span className="ws-stat-label">Market median</span>
                </div>
              </div>
              <div className="ws-stat-footer">
                <span>Across {allValues.length} disclosed roles</span>
              </div>
            </div>

            <div className="ws-stat-card amber" style={{ cursor: "default" }}>
              <div className="ws-stat-top">
                <span className="ws-stat-icon">
                  <StatIcon name="graph-up-arrow" />
                </span>
                <div>
                  <strong className="ws-stat-value">₹{topOffer} LPA</strong>
                  <span className="ws-stat-label">Highest listed package</span>
                </div>
              </div>
              <div className="ws-stat-footer">
                <span>Senior &amp; specialized roles</span>
              </div>
            </div>

            <Link to="/dashboard" className="ws-stat-card blue">
              <div className="ws-stat-top">
                <span className="ws-stat-icon">
                  <StatIcon name="compass" />
                </span>
                <div>
                  <strong className="ws-stat-value">{new Set(jobs.map(job => job.location?.trim()).filter(Boolean)).size}</strong>
                  <span className="ws-stat-label">Hiring hubs</span>
                </div>
              </div>
              <div className="ws-stat-footer">
                <span>Explore matching roles</span>
                <span>→</span>
              </div>
            </Link>
          </div>
        </section>

        {error && <div className="ws-empty-state">{error}</div>}
        {loading && !error && <div className="ws-empty-state">Calculating salary bands…</div>}

        {!loading && !error && (
          <section className="workspace-content-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <div className="ws-recent-card">
              <h2>By Career Track</h2>
              <div style={{ display: "grid", gap: 16 }}>
                {byCategory.map((row) => (
                  <div key={row.name}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 14,
                        fontWeight: 700,
                        marginBottom: 6,
                      }}
                    >
                      <span>{row.name}</span>
                      <span style={{ color: "#0e8361" }}>Median ₹{row.median} LPA</span>
                    </div>
                    <div className="ws-recent-progress" style={{ height: 8 }}>
                      <span
                        style={{
                          width: `${Math.min(100, Math.round((row.median / overallMax) * 100))}%`,
                        }}
                      />
                    </div>
                    <small style={{ color: "#5c6e68", fontSize: 12 }}>
                      Range ₹{row.min}–{row.max} LPA · {row.count} openings
                    </small>
                  </div>
                ))}
              </div>
            </div>

            <div className="ws-recent-card">
              <h2>By City / Hub</h2>
              <div style={{ display: "grid", gap: 16 }}>
                {byCity.map((row) => (
                  <div key={row.name}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 14,
                        fontWeight: 700,
                        marginBottom: 6,
                      }}
                    >
                      <span>{row.name}</span>
                      <span style={{ color: "#3662cf" }}>Median ₹{row.median} LPA</span>
                    </div>
                    <div className="ws-recent-progress" style={{ height: 8 }}>
                      <span
                        style={{
                          width: `${Math.min(100, Math.round((row.median / overallMax) * 100))}%`,
                          background: "#4e7ae6",
                        }}
                      />
                    </div>
                    <small style={{ color: "#5c6e68", fontSize: 12 }}>
                      Range ₹{row.min}–{row.max} LPA · {row.count} openings
                    </small>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
