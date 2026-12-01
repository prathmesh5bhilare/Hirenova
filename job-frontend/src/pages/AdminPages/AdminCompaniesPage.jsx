import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Config from "../../config/api";
import { CompanyAvatar } from "../../JobSeeker/Job_item";
import { withEmployer } from "../../JobSeeker/employers";
import "../ProviderPages/RecruiterWorkspace.css";

export default function AdminCompaniesPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    document.title = "Companies Directory | HireNova Admin";
    axios
      .get(Config.SERVER_URL + "admin/jobs", {
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      })
      .then(({ data }) => {
        setJobs((data.jobs || []).map(withEmployer));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const companies = useMemo(() => {
    const map = new Map();
    for (const j of jobs) {
      const name = j.company || "Hiring Partner";
      const cur = map.get(name) || {
        name,
        totalJobs: 0,
        verifiedJobs: 0,
        locations: new Set(),
      };
      cur.totalJobs += 1;
      if (j.verified) cur.verifiedJobs += 1;
      if (j.location) cur.locations.add(j.location);
      map.set(name, cur);
    }
    const q = query.trim().toLowerCase();
    return [...map.values()]
      .filter((c) => !q || c.name.toLowerCase().includes(q))
      .sort((a, b) => b.totalJobs - a.totalJobs);
  }, [jobs, query]);

  return (
    <main className="hn-recruiter-page">
      <div className="hn-recruiter-head">
        <div>
          <h1>Registered Companies</h1>
          <p>Audit employer presence, active job counts, and verification status.</p>
        </div>
        <Link to="/manage-jobs" className="hn-btn-primary">
          Open Approvals Queue →
        </Link>
      </div>

      <div className="hn-jobs-toolbar">
        <span style={{ fontSize: 14, fontWeight: 600, color: "#4b5f58" }}>
          {companies.length} active companies
        </span>
        <label className="hn-jobs-search">
          <i className="bi bi-search" aria-hidden="true" style={{ color: "#6c7f79" }} />
          <input
            type="search"
            placeholder="Filter companies..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>

      {loading ? (
        <div className="hn-rec-panel">Loading companies…</div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))",
            gap: 16,
          }}
        >
          {companies.map((c) => (
            <article className="hn-rec-panel" key={c.name} style={{ display: "grid", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <CompanyAvatar company={c.name} size="md" />
                <div>
                  <strong style={{ display: "block", fontSize: 16 }}>{c.name}</strong>
                  <small style={{ color: "#546660" }}>
                    {[...c.locations].slice(0, 2).join(", ") || "India"}
                  </small>
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span>{c.totalJobs} job listings</span>
                <span className="hn-status-pill-active">
                  {c.verifiedJobs} verified
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
