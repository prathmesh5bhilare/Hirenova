import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import Config from "../../config/api";
import { cleanJobTitle, formatSalaryRange } from "../../JobSeeker/Job_item";
import "./RecruiterWorkspace.css";

function initials(name = "Candidate") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

export default function ProvDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    document.title = "Recruiter Overview | HireNova";
    const controller = new AbortController();
    const options = {
      signal: controller.signal,
      headers: { Authorization: "Bearer " + localStorage.getItem("token") },
    };
    setError("");
    Promise.all([
      axios.get(Config.SERVER_URL + "provider/dashboard-stats", options),
      axios.get(Config.SERVER_URL + "provider/dashboard-recents", options),
    ])
      .then(([statsRes, recentRes]) => {
        setDashboard({
          stats: statsRes.data.stats || {},
          recentApplicants: statsRes.data.recentApplicants || [],
          jobs: recentRes.data.recentJobs || [],
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Could not load your recruiter overview.");
      });
    return () => controller.abort();
  }, [attempt]);

  async function quickShortlist(applicantId) {
    if (busyId) return;
    setBusyId(applicantId);
    try {
      await axios.patch(
        Config.SERVER_URL + "provider/applicants/shortlist/" + applicantId,
        {},
        { headers: { Authorization: "Bearer " + localStorage.getItem("token") } }
      );
      toast.success("Candidate shortlisted!");
      setAttempt((a) => a + 1);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not shortlist candidate.");
    } finally {
      setBusyId(null);
    }
  }

  const stats = dashboard?.stats || {};

  return (
    <main className="hn-recruiter-page">
      <div className="hn-recruiter-head">
        <div>
          <h1>Recruiter Overview</h1>
          <p>Track open roles, review top candidates, and manage your hiring pipeline.</p>
        </div>
        <Link to="/manage-jobs?new=1" className="hn-btn-primary">
          + Post a Job
        </Link>
      </div>

      {error && (
        <div className="hn-rec-panel" role="alert">
          <p style={{ margin: 0 }}>
            {error}{" "}
            <button
              type="button"
              className="hn-review-btn"
              style={{ marginLeft: 12 }}
              onClick={() => setAttempt(attempt + 1)}
            >
              Retry
            </button>
          </p>
        </div>
      )}

      {!dashboard && !error && (
        <div className="hn-rec-panel" role="status">
          Loading recruiter overview…
        </div>
      )}

      {dashboard && (
        <>
          {/* 4 KPI Cards */}
          <section className="hn-rec-kpi-grid" aria-label="Recruiter summary metrics">
            <article className="hn-rec-kpi-card">
              <span className="hn-rec-kpi-icon green">
                <i className="bi bi-briefcase" aria-hidden="true" />
              </span>
              <div>
                <span className="hn-rec-kpi-label">Active Jobs</span>
                <strong className="hn-rec-kpi-value">{stats.jobsCount ?? 0}</strong>
                <span className="hn-rec-kpi-note green">
                  +{stats.recentWeekJobsCount ?? 0} this week
                </span>
              </div>
            </article>

            <article className="hn-rec-kpi-card">
              <span className="hn-rec-kpi-icon blue">
                <i className="bi bi-people" aria-hidden="true" />
              </span>
              <div>
                <span className="hn-rec-kpi-label">Total Applicants</span>
                <strong className="hn-rec-kpi-value">{stats.applicantsCount ?? 0}</strong>
                <span className="hn-rec-kpi-note muted">
                  {stats.appliedPendingCount ?? 0} awaiting review
                </span>
              </div>
            </article>

            <article className="hn-rec-kpi-card">
              <span className="hn-rec-kpi-icon amber">
                <i className="bi bi-award" aria-hidden="true" />
              </span>
              <div>
                <span className="hn-rec-kpi-label">Shortlisted</span>
                <strong className="hn-rec-kpi-value">{stats.shortlistedCount ?? 0}</strong>
                <span className="hn-rec-kpi-note amber">Ready for review</span>
              </div>
            </article>

            <article className="hn-rec-kpi-card">
              <span className="hn-rec-kpi-icon purple">
                <i className="bi bi-calendar-check" aria-hidden="true" />
              </span>
              <div>
                <span className="hn-rec-kpi-label">Interviews</span>
                <strong className="hn-rec-kpi-value">{stats.shortlistedCount ?? 0}</strong>
                <span className="hn-rec-kpi-note purple">Active interview stage</span>
              </div>
            </article>
          </section>

          {/* 2-Column Content */}
          <section className="hn-rec-main-grid">
            {/* Active Job Postings */}
            <div className="hn-rec-panel">
              <div className="hn-rec-panel-head">
                <h2>Active Job Postings</h2>
                <Link to="/manage-jobs" className="hn-rec-viewall">
                  View all ({stats.jobsCount ?? dashboard.jobs.length}) →
                </Link>
              </div>

              {dashboard.jobs.length === 0 ? (
                <p style={{ color: "#546660", margin: "12px 0" }}>
                  No job postings yet. Click <strong>+ Post a Job</strong> to publish your
                  first opening.
                </p>
              ) : (
                <div className="hn-rec-posting-list">
                  {dashboard.jobs.slice(0, 4).map((job) => {
                    const isClosed =
                      job.endDate && new Date(job.endDate).getTime() < Date.now() - 86400000;
                    const meta = [
                      [job.location, job.workMode ? `(${job.workMode})` : ""].filter(Boolean).join(" "),
                      job.employmentType || "Full-time",
                      formatSalaryRange(job),
                    ]
                      .filter(Boolean)
                      .join(" · ");
                    return (
                      <div className="hn-rec-posting-row" key={job._id}>
                        <div>
                          <h3>{cleanJobTitle(job.title)}</h3>
                          <div className="hn-rec-posting-meta">{meta}</div>
                          <div className="hn-rec-posting-badges">
                            <span className={isClosed ? "hn-status-pill-closed" : "hn-status-pill-active"}>
                              {isClosed ? "Closed" : "Active"}
                            </span>
                            {(job.applicantCount || 0) > 0 && (
                              <span className="hn-avatar-stack" aria-hidden="true">
                                <span className="hn-avatar-dot">A</span>
                                <span className="hn-avatar-dot">P</span>
                                <span className="hn-avatar-dot">R</span>
                              </span>
                            )}
                            <span>{job.applicantCount ?? 0} applicants</span>
                          </div>
                        </div>
                        <Link
                          to={`/manage-applicants/${job._id}`}
                          className="hn-review-btn"
                        >
                          Review
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recent Applicants */}
            <aside className="hn-rec-panel">
              <div className="hn-rec-panel-head">
                <h2>Recent Applicants</h2>
                <Link to="/manage-applicants" className="hn-rec-viewall">
                  View all →
                </Link>
              </div>

              {dashboard.recentApplicants.length === 0 ? (
                <p style={{ color: "#546660", margin: "12px 0" }}>
                  No candidates have applied to your openings yet.
                </p>
              ) : (
                <div className="hn-rec-applicant-list">
                  {dashboard.recentApplicants.slice(0, 4).map((app) => {
                    const candName = app.userId?.name || "Applicant";
                    const jobTitle = cleanJobTitle(app.jobId?.title || "Open Role");
                    const isShortlisted = (app.status || "").toLowerCase().includes("shortlist");
                    const isRejected = (app.status || "").toLowerCase().includes("reject");
                    return (
                      <div className="hn-rec-applicant-item" key={app._id}>
                        <div className="hn-rec-applicant-left">
                          <span className="hn-cand-avatar">{initials(candName)}</span>
                          <div>
                            <strong>{candName}</strong>
                            <p>
                              {jobTitle} · {app.status || "Applied"}
                            </p>
                            <span
                              className={
                                isRejected
                                  ? "hn-status-pill-closed"
                                  : "hn-status-pill-active"
                              }
                            >
                              {isShortlisted
                                ? "Shortlisted"
                                : isRejected
                                ? "Closed"
                                : app.userId?.qualification || "Strong Profile"}
                            </span>
                          </div>
                        </div>
                        {isShortlisted ? (
                          <span className="hn-shortlist-action-btn done">Shortlisted ✓</span>
                        ) : isRejected ? (
                          <Link
                            to={
                              app.jobId?._id
                                ? `/manage-applicants/${app.jobId._id}`
                                : "/manage-applicants"
                            }
                            className="hn-shortlist-action-btn"
                            style={{ textDecoration: "none" }}
                          >
                            View
                          </Link>
                        ) : (
                          <button
                            type="button"
                            className="hn-shortlist-action-btn"
                            disabled={busyId === app._id}
                            onClick={() => quickShortlist(app._id)}
                          >
                            {busyId === app._id ? "Saving…" : "Shortlist"}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </aside>
          </section>
        </>
      )}
    </main>
  );
}
