import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Config from "../../config/api";
import { cleanJobTitle, formatSalaryRange } from "../../JobSeeker/Job_item";
import "../ProviderPages/RecruiterWorkspace.css";
import "./AdminWorkspace.css";

export default function ManageJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("pending"); // pending | recruiters | jobs | verified
  const [query, setQuery] = useState("");
  const [inspectItem, setInspectItem] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [refresh, setRefresh] = useState(0);

  const token = localStorage.getItem("token");

  useEffect(() => {
    document.title = "Approvals & Moderation | HireNova";
    let active = true;
    setLoading(true);
    Promise.all([
      axios.get(Config.SERVER_URL + "admin/jobs", {
        headers: { Authorization: "Bearer " + token },
      }),
      axios.get(Config.SERVER_URL + "admin/users", {
        headers: { Authorization: "Bearer " + token },
      }),
    ])
      .then(([jobsRes, usersRes]) => {
        if (!active) return;
        setJobs(jobsRes.data.jobs || []);
        setUsers(usersRes.data.users || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, refresh]);

  const submissions = useMemo(() => {
    const recruiterRows = users
      .filter((u) => u.role === "Job Provider")
      .map((u) => ({
        id: u._id,
        kind: "user",
        title: u.name,
        subtitle: `${u.email} · ${u.qualification || "Recruiter"}`,
        category: "Recruiter Account Access",
        verified: Boolean(u.verified),
        flagged: false,
        icon: "bi-shield-check",
        iconTone: "shield",
        raw: u,
      }));

    const jobRows = jobs.map((j) => ({
      id: j._id,
      kind: "job",
      title: `${cleanJobTitle(j.title)} — ${j.company || "Employer"}`,
      subtitle: `${j.location || "Remote"} · ${formatSalaryRange(j)}`,
      category: j.flagged
        ? `Flagged Audit (${j.category})`
        : `Job Listing · ${j.category}`,
      verified: Boolean(j.verified),
      flagged: Boolean(j.flagged),
      icon: j.flagged ? "bi-exclamation-triangle" : "bi-briefcase",
      iconTone: j.flagged ? "warn" : "briefcase",
      raw: j,
    }));

    return [...recruiterRows, ...jobRows];
  }, [users, jobs]);

  const counts = useMemo(
    () => ({
      pending: submissions.filter((s) => !s.verified).length,
      recruiters: submissions.filter((s) => s.kind === "user" && !s.verified).length,
      jobs: submissions.filter((s) => s.kind === "job" && !s.verified).length,
      verified: submissions.filter((s) => s.verified).length,
    }),
    [submissions]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return submissions.filter((item) => {
      if (tab === "pending" && item.verified) return false;
      if (tab === "recruiters" && (item.kind !== "user" || item.verified)) return false;
      if (tab === "jobs" && (item.kind !== "job" || item.verified)) return false;
      if (tab === "verified" && !item.verified) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [submissions, tab, query]);

  async function approveItem(item) {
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
        { headers: { Authorization: "Bearer " + token } }
      );
      toast.success("Approved and verified!");
      setInspectItem(null);
      setRefresh((r) => r + 1);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not approve item.");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteItem(item) {
    if (busyId) return;
    setBusyId(item.id);
    try {
      const endpoint =
        item.kind === "user" ? `admin/users/${item.id}` : `admin/jobs/${item.id}`;
      await axios.delete(Config.SERVER_URL + endpoint, {
        headers: { Authorization: "Bearer " + token },
      });
      toast.success("Submission removed.");
      setInspectItem(null);
      setRefresh((r) => r + 1);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete item.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="hn-recruiter-page">
      <div className="hn-recruiter-head">
        <div>
          <h1>Approvals &amp; Moderation</h1>
          <p>
            Review recruiter accounts, verify new job postings, and resolve flagged listings.
          </p>
        </div>
      </div>

      <div className="hn-jobs-toolbar">
        <div className="hn-filter-pills" role="tablist" aria-label="Moderation filters">
          <button
            type="button"
            className={"hn-filter-tab" + (tab === "pending" ? " active" : "")}
            onClick={() => setTab("pending")}
          >
            All Pending ({counts.pending})
          </button>
          <button
            type="button"
            className={"hn-filter-tab" + (tab === "recruiters" ? " active" : "")}
            onClick={() => setTab("recruiters")}
          >
            Recruiters ({counts.recruiters})
          </button>
          <button
            type="button"
            className={"hn-filter-tab" + (tab === "jobs" ? " active" : "")}
            onClick={() => setTab("jobs")}
          >
            Job Listings ({counts.jobs})
          </button>
          <button
            type="button"
            className={"hn-filter-tab" + (tab === "verified" ? " active" : "")}
            onClick={() => setTab("verified")}
          >
            Verified ({counts.verified})
          </button>
        </div>

        <label className="hn-jobs-search" style={{ minWidth: 290 }}>
          <i className="bi bi-search" aria-hidden="true" style={{ color: "#6c7f79" }} />
          <input
            type="search"
            aria-label="Search submissions"
            placeholder="Search submissions, companies, or roles..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>

      <div className="hn-mod-table-card">
        {loading ? (
          <p style={{ padding: 24, margin: 0, color: "#546660" }}>
            Loading moderation queue…
          </p>
        ) : visible.length === 0 ? (
          <p style={{ padding: 28, margin: 0, color: "#546660", textAlign: "center" }}>
            No submissions match this view.
          </p>
        ) : (
          <table className="hn-mod-table">
            <thead>
              <tr>
                <th>Submission / Entity</th>
                <th>Type &amp; Category</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr key={item.kind + item.id}>
                  <td>
                    <div className="hn-queue-left">
                      <span className={`hn-queue-icon ${item.iconTone}`}>
                        <i className={"bi " + item.icon} aria-hidden="true" />
                      </span>
                      <div className="hn-queue-info">
                        <strong>{item.title}</strong>
                        <span>{item.subtitle}</span>
                      </div>
                    </div>
                  </td>
                  <td>{item.category}</td>
                  <td>
                    <span
                      className={
                        item.verified ? "hn-status-verified" : "hn-status-pending"
                      }
                    >
                      {item.verified ? "Verified" : "Pending Review"}
                    </span>
                  </td>
                  <td>
                    <div
                      className="hn-queue-actions"
                      style={{ justifyContent: "flex-end" }}
                    >
                      {!item.verified && (
                        <button
                          type="button"
                          className="hn-approve-btn"
                          disabled={busyId === item.id}
                          onClick={() => approveItem(item)}
                        >
                          {busyId === item.id ? "Saving…" : "Approve"}
                        </button>
                      )}
                      <button
                        type="button"
                        className="hn-inspect-btn"
                        onClick={() => setInspectItem(item)}
                      >
                        Inspect
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Inspect Submission Modal */}
      {inspectItem && (
        <div
          className="hn-recruiter-modal-backdrop"
          onClick={() => setInspectItem(null)}
        >
          <div
            className="hn-recruiter-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>{inspectItem.title}</h3>
            <p style={{ marginBottom: 12 }}>
              <strong>{inspectItem.category}</strong> ·{" "}
              {inspectItem.verified ? "Verified" : "Pending Review"}
            </p>
            <div
              style={{
                background: "#f7fbf9",
                border: "1px solid #e1ebe7",
                borderRadius: 12,
                padding: 14,
                fontSize: 13.5,
                color: "#2b3e38",
                marginBottom: 18,
                display: "grid",
                gap: 6,
              }}
            >
              {inspectItem.kind === "job" ? (
                <>
                  <div>
                    <strong>Company:</strong> {inspectItem.raw.company || "Employer"}
                  </div>
                  <div>
                    <strong>Location:</strong>{" "}
                    {[inspectItem.raw.location, inspectItem.raw.workMode]
                      .filter(Boolean)
                      .join(" · ") || "Unspecified"}
                  </div>
                  <div>
                    <strong>Package:</strong> {formatSalaryRange(inspectItem.raw)}
                  </div>
                  <div>
                    <strong>Description:</strong> {inspectItem.raw.description}
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <strong>Email:</strong> {inspectItem.raw.email}
                  </div>
                  <div>
                    <strong>Mobile:</strong> {inspectItem.raw.mobile}
                  </div>
                  <div>
                    <strong>Qualification:</strong> {inspectItem.raw.qualification}
                  </div>
                  <div>
                    <strong>Experience:</strong> {inspectItem.raw.experience || "N/A"}
                  </div>
                </>
              )}
            </div>
            <div className="hn-recruiter-modal-actions">
              {!inspectItem.verified && (
                <button
                  type="button"
                  className="hn-btn-primary"
                  disabled={busyId === inspectItem.id}
                  onClick={() => approveItem(inspectItem)}
                >
                  Approve &amp; Verify
                </button>
              )}
              <button
                type="button"
                className="hn-btn-secondary"
                style={{ color: "#b42318", borderColor: "#fecdca" }}
                disabled={busyId === inspectItem.id}
                onClick={() => deleteItem(inspectItem)}
              >
                Remove
              </button>
              <button
                type="button"
                className="hn-btn-secondary"
                onClick={() => setInspectItem(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
