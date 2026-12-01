import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import Config from "../../config/api";
import { cleanJobTitle } from "../../JobSeeker/Job_item";
import "../ProviderPages/RecruiterWorkspace.css";
import "./AdminWorkspace.css";

function buildSmoothPath(points) {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

function PlatformActivityChart({ series }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const width = 580;
  const height = 220;
  const padLeft = 36;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 28;

  const data = useMemo(() => {
    if (Array.isArray(series) && series.length >= 2) return series;
    return [
      { label: "Jan", signups: 4, hires: 2 },
      { label: "Feb", signups: 8, hires: 4 },
      { label: "Mar", signups: 7, hires: 3 },
      { label: "Apr", signups: 14, hires: 7 },
      { label: "May", signups: 13, hires: 6 },
      { label: "Jun", signups: 19, hires: 9 },
    ];
  }, [series]);

  const maxVal = Math.max(5, ...data.map((d) => Math.max(d.signups, d.hires)));
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const signupPts = data.map((d, i) => ({
    x: padLeft + (i * chartW) / Math.max(1, data.length - 1),
    y: padTop + chartH - (d.signups / maxVal) * chartH,
    ...d,
  }));

  const hirePts = data.map((d, i) => ({
    x: padLeft + (i * chartW) / Math.max(1, data.length - 1),
    y: padTop + chartH - (d.hires / maxVal) * chartH,
    ...d,
  }));

  const signupLine = buildSmoothPath(signupPts);
  const hireLine = buildSmoothPath(hirePts);
  const signupArea = `${signupLine} L ${signupPts[signupPts.length - 1].x} ${
    padTop + chartH
  } L ${signupPts[0].x} ${padTop + chartH} Z`;

  const activePt = hoverIdx != null ? signupPts[hoverIdx] : signupPts[signupPts.length - 1];

  return (
    <div className="hn-chart-wrap">
      {activePt && (
        <div className="hn-chart-tooltip">
          <strong>
            +{activePt.signups} signups ({activePt.label})
          </strong>
          <span>+{activePt.hires} new listings</span>
        </div>
      )}
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" aria-label="Platform growth chart">
        <defs>
          <linearGradient id="hnSignupArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0e8361" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0e8361" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padTop + chartH * (1 - ratio);
          const tick = Math.round(maxVal * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#e8f0ed"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10.5"
                fill="#73847e"
              >
                {tick}
              </text>
            </g>
          );
        })}

        <path d={signupArea} fill="url(#hnSignupArea)" />
        <path d={hireLine} fill="none" stroke="#5b6d80" strokeWidth="2" />
        <path d={signupLine} fill="none" stroke="#0e8361" strokeWidth="2.5" />

        {signupPts.map((pt, i) => (
          <g
            key={pt.label}
            style={{ cursor: "pointer" }}
            onMouseEnter={() => setHoverIdx(i)}
            onMouseLeave={() => setHoverIdx(null)}
          >
            <circle cx={pt.x} cy={hirePts[i].y} r="3.5" fill="#5b6d80" stroke="#fff" strokeWidth="1.5" />
            <circle
              cx={pt.x}
              cy={pt.y}
              r={hoverIdx === i ? 5.5 : 4}
              fill="#0e8361"
              stroke="#fff"
              strokeWidth="2"
            />
            <text
              x={pt.x}
              y={height - 6}
              textAnchor="middle"
              fontSize="11"
              fill="#6a7b75"
            >
              {pt.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    const options = {
      signal: controller.signal,
      headers: { Authorization: "Bearer " + localStorage.getItem("token") },
    };
    document.title = "Platform Admin Overview | HireNova";
    setError("");
    Promise.all([
      axios.get(Config.SERVER_URL + "admin/dashboard-stats", options),
      axios.get(Config.SERVER_URL + "admin/dashboard-recents", options),
    ])
      .then(([stats, recent]) => {
        setDashboard({ ...recent.data, stats: stats.data.stats || {} });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Could not load platform overview.");
        }
      });
    return () => controller.abort();
  }, [attempt]);

  const queueItems = useMemo(() => {
    if (!dashboard) return [];
    const items = [];
    for (const user of dashboard.recentUsers || []) {
      if (user.role === "Job Provider" && !user.verified) {
        items.push({
          id: user._id,
          kind: "user",
          title: user.name,
          subtitle: "Recruiter Access · Pending review",
          icon: "bi-shield-check",
          iconTone: "shield",
        });
      }
    }
    for (const job of dashboard.recentJobs || []) {
      if (!job.verified) {
        items.push({
          id: job._id,
          kind: "job",
          title: `${cleanJobTitle(job.title)} · ${job.company || "Employer"}`,
          subtitle: job.flagged ? "Flagged salary check" : `${job.category} · Listing review`,
          icon: job.flagged ? "bi-exclamation-triangle" : "bi-briefcase",
          iconTone: job.flagged ? "warn" : "briefcase",
        });
      }
    }
    return items.slice(0, 4);
  }, [dashboard]);

  async function handleApprove(item) {
    if (busyId) return;
    setBusyId(item.id);
    try {
      const endpoint =
        item.kind === "user"
          ? `admin/approve-user/${item.id}`
          : `admin/approve-job/${item.id}`;
      await axios.patch(
        Config.SERVER_URL + endpoint,
        {},
        { headers: { Authorization: "Bearer " + localStorage.getItem("token") } }
      );
      toast.success("Approved and verified!");
      setAttempt((a) => a + 1);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not approve item.");
    } finally {
      setBusyId(null);
    }
  }

  const stats = dashboard?.stats || {};
  const approvedPct = stats.jobCount
    ? Math.round(((stats.verifiedJobsCount || 0) / stats.jobCount) * 100)
    : 100;

  return (
    <main className="hn-recruiter-page">
      <div className="hn-recruiter-head">
        <div>
          <h1>Platform Admin Overview</h1>
          <p>
            Monitor platform health, verify employers, and moderate active job listings.
          </p>
        </div>
      </div>

      {error && (
        <div className="hn-rec-panel" role="alert">
          {error}{" "}
          <button
            type="button"
            className="hn-inspect-btn"
            style={{ marginLeft: 10 }}
            onClick={() => setAttempt(attempt + 1)}
          >
            Retry
          </button>
        </div>
      )}

      {!dashboard && !error && (
        <div className="hn-rec-panel" role="status">
          Loading platform overview…
        </div>
      )}

      {dashboard && (
        <>
          <section className="hn-rec-kpi-grid" aria-label="Platform metrics">
            <article className="hn-rec-kpi-card">
              <span className="hn-rec-kpi-icon green">
                <i className="bi bi-people" aria-hidden="true" />
              </span>
              <div>
                <span className="hn-rec-kpi-label">Total Users</span>
                <strong className="hn-rec-kpi-value">{stats.totalUsers ?? 0}</strong>
                <span className="hn-rec-kpi-note green">
                  +{stats.recentUsersCount ?? 0} this month
                </span>
              </div>
            </article>

            <article className="hn-rec-kpi-card">
              <span className="hn-rec-kpi-icon blue">
                <i className="bi bi-buildings" aria-hidden="true" />
              </span>
              <div>
                <span className="hn-rec-kpi-label">Verified Companies</span>
                <strong className="hn-rec-kpi-value">
                  {stats.verifiedCompaniesCount ?? 0}
                </strong>
                <span className="hn-rec-kpi-note amber">
                  {stats.pendingReviewsCount ?? 0} pending review
                </span>
              </div>
            </article>

            <article className="hn-rec-kpi-card">
              <span className="hn-rec-kpi-icon amber">
                <i className="bi bi-briefcase" aria-hidden="true" />
              </span>
              <div>
                <span className="hn-rec-kpi-label">Live Job Listings</span>
                <strong className="hn-rec-kpi-value">{stats.jobCount ?? 0}</strong>
                <span className="hn-rec-kpi-note green">{approvedPct}% verified</span>
              </div>
            </article>

            <article className="hn-rec-kpi-card">
              <span className="hn-rec-kpi-icon purple">
                <i className="bi bi-graph-up" aria-hidden="true" />
              </span>
              <div>
                <span className="hn-rec-kpi-label">Shortlist Rate</span>
                <strong className="hn-rec-kpi-value">{stats.placementRate ?? 0}%</strong>
                <span className="hn-rec-kpi-note purple">
                  {stats.shortlistedCount ?? 0} shortlisted of {stats.applicantCount ?? 0}
                </span>
              </div>
            </article>
          </section>

          <section className="hn-admin-grid">
            <div className="hn-rec-panel">
              <div className="hn-chart-header">
                <div>
                  <h2>Platform Growth &amp; Hiring Activity</h2>
                  <p>Monthly signup trends vs. new job listings</p>
                </div>
                <div className="hn-chart-legend">
                  <span>
                    <span className="hn-legend-dot" style={{ background: "#0e8361" }} />
                    Candidate Signups
                  </span>
                  <span>
                    <span className="hn-legend-dot" style={{ background: "#5b6d80" }} />
                    Job Listings
                  </span>
                </div>
              </div>
              <PlatformActivityChart series={stats.monthlyActivity} />
            </div>

            <aside className="hn-rec-panel">
              <div className="hn-rec-panel-head">
                <h2>Pending Verification Queue</h2>
                <Link to="/manage-jobs" className="hn-rec-viewall">
                  View all ({stats.pendingReviewsCount ?? queueItems.length}) →
                </Link>
              </div>

              {queueItems.length === 0 ? (
                <p style={{ color: "#546660", margin: "12px 0" }}>
                  All recruiters and job listings are verified and up to date.
                </p>
              ) : (
                <div className="hn-queue-list">
                  {queueItems.map((item) => (
                    <div className="hn-queue-row" key={item.id}>
                      <div className="hn-queue-left">
                        <span className={`hn-queue-icon ${item.iconTone}`}>
                          <i className={"bi " + item.icon} aria-hidden="true" />
                        </span>
                        <div className="hn-queue-info">
                          <strong>{item.title}</strong>
                          <span>{item.subtitle}</span>
                        </div>
                      </div>
                      <div className="hn-queue-actions">
                        <button
                          type="button"
                          className="hn-approve-btn"
                          disabled={busyId === item.id}
                          onClick={() => handleApprove(item)}
                        >
                          {busyId === item.id ? "…" : "Approve"}
                        </button>
                        <button
                          type="button"
                          className="hn-inspect-btn"
                          onClick={() => navigate("/manage-jobs")}
                        >
                          Review
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </aside>
          </section>
        </>
      )}
    </main>
  );
}
