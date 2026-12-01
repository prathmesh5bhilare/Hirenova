import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Config from "../../config/api";
import { withEmployer } from "../../JobSeeker/employers";
import ApplyModal from "../../JobSeeker/ApplyModal";
import Jobitem, { CompanyAvatar } from "../../JobSeeker/Job_item";
import "./WorkspaceHome.css";

export default function CompaniesPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [refresh, setRefresh] = useState(false);

  useEffect(() => {
    document.title = "Companies | HireNova";
    const controller = new AbortController();
    setLoading(true);
    setError("");
    axios
      .get(Config.SERVER_URL + "user/jobsAvailable", {
        signal: controller.signal,
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      })
      .then(({ data }) => {
        setJobs((data.jobs || []).map(withEmployer));
        setLoading(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Could not load hiring companies.");
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [refresh]);

  const companies = useMemo(() => {
    const map = new Map();
    for (const job of jobs) {
      const name = job.company || "Hiring Partner";
      const entry = map.get(name) || {
        name,
        industry: job.industry || job.category || "Technology",
        employeeRange: job.employeeRange || "500+ employees",
        locations: new Set(),
        jobs: [],
        maxSalary: 0,
      };
      if (job.location) entry.locations.add(job.location);
      const sal = job.salaryMaxLpa ?? job.packageLpa ?? 0;
      if (sal > entry.maxSalary) entry.maxSalary = sal;
      entry.jobs.push(job);
      map.set(name, entry);
    }
    return [...map.values()]
      .map((c) => ({ ...c, locations: [...c.locations] }))
      .sort((a, b) => b.jobs.length - a.jobs.length);
  }, [jobs]);

  const filteredCompanies = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return companies;
    return companies.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.locations.some((loc) => loc.toLowerCase().includes(q))
    );
  }, [companies, query]);

  const activeJobs = useMemo(
    () =>
      selectedCompany
        ? jobs.filter((j) => (j.company || "Hiring Partner") === selectedCompany)
        : [],
    [jobs, selectedCompany]
  );

  return (
    <main className="workspace-home">
      <div className="workspace-shell">
        <section className="workspace-intro">
          <h1>Hiring Companies</h1>
          <p className="workspace-subtitle">
            Explore verified employers actively hiring on HireNova and browse their open roles.
          </p>

          <div
            className="workspace-search-bar"
            style={{ maxWidth: 560, padding: "6px 12px" }}
          >
            <div className="ws-search-field" style={{ flex: 1, padding: 0 }}>
              <i className="bi bi-search ws-search-icon" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search companies"
                placeholder="Search by company, industry, or city..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
        </section>

        {error && (
          <div className="ws-empty-state" role="alert">
            <p>{error}</p>
          </div>
        )}

        {loading && !error && (
          <div className="ws-empty-state" role="status">
            <p>Loading hiring companies…</p>
          </div>
        )}

        {!loading && !error && (
          <>
            {selectedCompany && (
              <section>
                <div className="ws-section-head">
                  <h2>Open roles at {selectedCompany} ({activeJobs.length})</h2>
                  <button
                    type="button"
                    className="ws-reset-link"
                    onClick={() => setSelectedCompany("")}
                  >
                    ← All companies
                  </button>
                </div>
                <div>
                  {activeJobs.map((job, idx) => (
                    <Jobitem
                      key={job._id}
                      item={job}
                      jobApply={setSelectedJob}
                      compact
                      featured={idx === 0}
                    />
                  ))}
                </div>
              </section>
            )}

            <section>
              <div className="ws-section-head">
                <h2>{filteredCompanies.length} Verified Employers</h2>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 290px), 1fr))",
                  gap: 16,
                }}
              >
                {filteredCompanies.map((company) => (
                  <article
                    key={company.name}
                    style={{
                      background: "#ffffff",
                      border:
                        selectedCompany === company.name
                          ? "1.5px solid #0e8361"
                          : "1px solid #dce7e3",
                      borderRadius: 15,
                      padding: 20,
                      display: "grid",
                      gap: 12,
                      boxShadow: "0 2px 10px rgba(16, 44, 34, 0.035)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <CompanyAvatar company={company.name} size="md" />
                      <div style={{ minWidth: 0 }}>
                        <strong
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            fontSize: 16,
                            color: "#101c19",
                          }}
                        >
                          {company.name}
                          <i className="bi bi-patch-check-fill hn-verified-icon" />
                        </strong>
                        <small style={{ color: "#546660", fontSize: 13 }}>
                          {company.industry}
                        </small>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "6px 14px",
                        fontSize: 13,
                        color: "#3e504a",
                      }}
                    >
                      <span>
                        <i className="bi bi-geo-alt" />{" "}
                        {company.locations.slice(0, 2).join(", ") || "Multiple cities"}
                      </span>
                      {company.maxSalary > 0 && (
                        <span>
                          <i className="bi bi-currency-rupee" /> Up to {company.maxSalary} LPA
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingTop: 12,
                        borderTop: "1px solid #ebf1ef",
                      }}
                    >
                      <span
                        style={{
                          background: "#e6f7f0",
                          color: "#0c7556",
                          borderRadius: 999,
                          padding: "3px 10px",
                          fontSize: 12.5,
                          fontWeight: 700,
                        }}
                      >
                        {company.jobs.length} open{" "}
                        {company.jobs.length === 1 ? "role" : "roles"}
                      </span>
                      <button
                        type="button"
                        className="hn-card-btn-outline"
                        onClick={() => {
                          setSelectedCompany(company.name);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        View roles →
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
      </div>

      {selectedJob && (
        <ApplyModal
          job={selectedJob}
          onOpen
          onClose={() => setSelectedJob(null)}
          changes={setRefresh}
        />
      )}
    </main>
  );
}
