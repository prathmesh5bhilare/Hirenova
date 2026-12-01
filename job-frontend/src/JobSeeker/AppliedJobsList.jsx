import ApplyModal from "./ApplyModal";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Jobitem from "./Job_item";
import Config from "../config/api";
import { withEmployer } from "./employers";
import "../pages/SeekerPages/WorkspaceHome.css";

export default function AppliedJobs() {
  const [selected, setSelected] = useState(null);
  const [jobs, setJobs] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    axios
      .get(Config.SERVER_URL + "user/jobsApplied", {
        signal: controller.signal,
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      })
      .then(({ data }) => setJobs((data.jobsApplied || []).map(withEmployer)))
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Could not load your applications. Refresh to try again.");
        }
      });
    return () => controller.abort();
  }, []);

  const counts = useMemo(() => {
    const rows = jobs || [];
    return {
      all: rows.length,
      applied: rows.filter((j) => (j.status || "").startsWith("Applied")).length,
      shortlisted: rows.filter((j) =>
        (j.status || "").toLowerCase().includes("shortlist")
      ).length,
      rejected: rows.filter((j) =>
        (j.status || "").toLowerCase().includes("reject")
      ).length,
    };
  }, [jobs]);

  const visible = useMemo(() => {
    if (!jobs) return null;
    const q = query.trim().toLowerCase();
    return [...jobs]
      .reverse()
      .filter(
        (job) =>
          (!status || (job.status || "").toLowerCase().startsWith(status.toLowerCase())) &&
          ((job.title || "").toLowerCase().includes(q) ||
            (job.company || "").toLowerCase().includes(q))
      );
  }, [jobs, status, query]);

  return (
    <main className="workspace-home" aria-label="Application tracking">
      <div className="workspace-shell">
        <section className="workspace-intro">
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <div>
              <h1>My Workspace</h1>
              <p className="workspace-subtitle" style={{ marginBottom: 0 }}>
                Track every submitted application, recruiter decision, and interview stage.
              </p>
            </div>
            <Link to="/dashboard" className="hn-btn-primary">
              Discover more jobs →
            </Link>
          </div>
        </section>

        <section>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {[
                ["", `All (${counts.all})`],
                ["Applied", `Under Review (${counts.applied})`],
                ["Shortlisted", `Shortlisted (${counts.shortlisted})`],
                ["Rejected", `Closed (${counts.rejected})`],
              ].map(([val, label]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setStatus(val)}
                  style={{
                    border: "1px solid " + (status === val ? "#0e8361" : "#d4e1dc"),
                    background: status === val ? "#0e8361" : "#ffffff",
                    color: status === val ? "#ffffff" : "#2b3e38",
                    borderRadius: 999,
                    padding: "7px 14px",
                    fontSize: 13.5,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div
              className="workspace-search-bar"
              style={{ minWidth: 250, padding: "4px 12px" }}
            >
              <div className="ws-search-field" style={{ padding: 0, flex: 1 }}>
                <i className="bi bi-search ws-search-icon" aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Search applications"
                  placeholder="Search by role or company..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="ws-empty-state" role="alert">
              <p>{error}</p>
            </div>
          )}

          {!jobs && !error && (
            <div className="ws-empty-state" role="status">
              <p>Loading your applications…</p>
            </div>
          )}

          {visible && visible.length === 0 && (
            <div className="ws-empty-state">
              <i className="bi bi-folder2-open" aria-hidden="true" />
              <p>
                {jobs.length === 0
                  ? "You haven't submitted any applications yet."
                  : "No applications match your current filter."}
              </p>
              <Link to="/dashboard" className="hn-btn-primary">
                Browse open roles
              </Link>
            </div>
          )}

          {visible && visible.length > 0 && (
            <div>
              {visible.map((job) => (
                <Jobitem key={job._id} item={job} jobApply={setSelected} compact />
              ))}
            </div>
          )}
        </section>
      </div>

      {selected && (
        <ApplyModal job={selected} onOpen onClose={() => setSelected(null)} />
      )}
    </main>
  );
}
