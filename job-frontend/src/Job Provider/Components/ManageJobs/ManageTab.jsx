import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import SpinnerComponent from "../../../components/UI/SpinnerComponent";
import Config from "../../../config/api";
import { cleanJobTitle, formatSalaryRange } from "../../../JobSeeker/Job_item";
import "../../../pages/ProviderPages/RecruiterWorkspace.css";

function isJobClosed(job) {
  if (!job.endDate) return false;
  return new Date(job.endDate).getTime() < Date.now() - 86400000;
}

const ManageTab = (props) => {
  const [jobData, setJobData] = useState([]);
  const [showSpinner, setShowSpinner] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [menuJobId, setMenuJobId] = useState(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    let active = true;
    setShowSpinner(true);
    axios
      .get(`${Config.SERVER_URL + "provider/jobs"}`, {
        headers: { Authorization: "Bearer " + token },
      })
      .then((response) => {
        if (!active) return;
        setJobData(response.data.jobs || []);
        setShowSpinner(false);
      })
      .catch(() => {
        if (active) setShowSpinner(false);
      });
    return () => {
      active = false;
    };
  }, [props.changes, token]);

  useEffect(() => {
    const closeMenu = () => setMenuJobId(null);
    document.addEventListener("click", closeMenu);
    return () => document.removeEventListener("click", closeMenu);
  }, []);

  const counts = useMemo(() => {
    const activeCount = jobData.filter((j) => !isJobClosed(j)).length;
    const closedCount = jobData.length - activeCount;
    return { all: jobData.length, active: activeCount, closed: closedCount };
  }, [jobData]);

  const filteredJobs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return jobData
      .filter((job) => {
        const closed = isJobClosed(job);
        if (statusFilter === "active" && closed) return false;
        if (statusFilter === "closed" && !closed) return false;
        if (!q) return true;
        return (
          (job.title || "").toLowerCase().includes(q) ||
          (job.company || "").toLowerCase().includes(q) ||
          (job.location || "").toLowerCase().includes(q) ||
          (job.category || "").toLowerCase().includes(q) ||
          (job.skills || []).some((s) => s.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === "applicants") {
          return (b.applicantCount || 0) - (a.applicantCount || 0);
        }
        if (sortBy === "title") {
          return (a.title || "").localeCompare(b.title || "");
        }
        return (b.createdAt || "").localeCompare(a.createdAt || "");
      });
  }, [jobData, statusFilter, searchTerm, sortBy]);

  return (
    <main className="hn-recruiter-page">
      {showSpinner && <SpinnerComponent />}

      <div className="hn-recruiter-head">
        <div>
          <h1>My Job Postings</h1>
          <p>
            Manage active roles, track candidate stages, and publish new openings.
          </p>
        </div>
        <button
          type="button"
          id="add-new-user"
          className="hn-btn-primary"
          onClick={() => props.onShowAddUser(true)}
        >
          + Post a Job
        </button>
      </div>

      {/* Filter Pills + Search + Sort */}
      <div className="hn-jobs-toolbar">
        <div className="hn-filter-pills" role="tablist" aria-label="Filter job postings">
          <button
            type="button"
            className={"hn-filter-tab" + (statusFilter === "all" ? " active" : "")}
            onClick={() => setStatusFilter("all")}
          >
            All Jobs ({counts.all})
          </button>
          <button
            type="button"
            className={"hn-filter-tab" + (statusFilter === "active" ? " active" : "")}
            onClick={() => setStatusFilter("active")}
          >
            Active ({counts.active})
          </button>
          <button
            type="button"
            className={"hn-filter-tab" + (statusFilter === "closed" ? " active" : "")}
            onClick={() => setStatusFilter("closed")}
          >
            Closed ({counts.closed})
          </button>
        </div>

        <div className="hn-jobs-controls">
          <label className="hn-jobs-search">
            <i className="bi bi-search" aria-hidden="true" style={{ color: "#6c7f79" }} />
            <input
              type="search"
              id="search"
              aria-label="Search jobs by title or keyword"
              placeholder="Search jobs by title, keyword..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </label>

          <select
            aria-label="Sort jobs"
            className="hn-jobs-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Sort: Newest</option>
            <option value="applicants">Sort: Most Applicants</option>
            <option value="title">Sort: Title A–Z</option>
          </select>
        </div>
      </div>

      {/* Job Postings Cards */}
      {!showSpinner && filteredJobs.length === 0 ? (
        <div className="hn-rec-panel" style={{ textAlign: "center", padding: "36px 20px" }}>
          <p style={{ color: "#546660", marginBottom: 14 }}>
            {jobData.length === 0
              ? "You haven't published any job postings yet."
              : "No job postings match your current search or filter."}
          </p>
          <button
            type="button"
            className="hn-btn-primary"
            onClick={() => {
              if (jobData.length === 0) props.onShowAddUser(true);
              else {
                setStatusFilter("all");
                setSearchTerm("");
              }
            }}
          >
            {jobData.length === 0 ? "Create your first job posting" : "Reset filters"}
          </button>
        </div>
      ) : (
        <div className="hn-posting-cards-stack">
          {filteredJobs.map((job) => {
            const closed = isJobClosed(job);
            const meta = [
              job.location,
              job.workMode,
              formatSalaryRange(job),
              job.employmentType || "Full-time",
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <article className="hn-posting-wide-card" key={job._id}>
                <div className="hn-posting-wide-info">
                  <h3>{cleanJobTitle(job.title)}</h3>
                  <div className="hn-posting-wide-meta">{meta}</div>
                  <span className={closed ? "hn-status-pill-closed" : "hn-status-pill-active"}>
                    • {closed ? "Closed" : "Active"}
                  </span>
                </div>

                <div className="hn-funnel-metrics">
                  <div className="hn-funnel-cell">
                    <strong>{job.applicantCount ?? 0}</strong>
                    <span>Applied</span>
                  </div>
                  <div className="hn-funnel-cell">
                    <strong>{job.shortlistedCount ?? 0}</strong>
                    <span>Shortlisted</span>
                  </div>
                  <div className="hn-funnel-cell">
                    <strong>{job.appliedCount ?? 0}</strong>
                    <span>In Review</span>
                  </div>
                  <div className="hn-funnel-cell">
                    <strong>{job.rejectedCount ?? 0}</strong>
                    <span>Closed</span>
                  </div>
                </div>

                <div
                  className="hn-posting-wide-actions"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Link
                    to={`/manage-applicants/${job._id}`}
                    className="hn-review-btn"
                  >
                    View Applicants
                  </Link>
                  <button
                    type="button"
                    className="hn-card-btn-outline"
                    onClick={() => props.onEditJob(job)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="hn-icon-more-btn"
                    aria-label="More actions"
                    onClick={() =>
                      setMenuJobId(menuJobId === job._id ? null : job._id)
                    }
                  >
                    <i className="bi bi-three-dots" />
                  </button>

                  {menuJobId === job._id && (
                    <div className="hn-row-menu">
                      <Link to={`/view-shortlists/${job._id}`}>
                        <i className="bi bi-award" /> Shortlisted list
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuJobId(null);
                          props.onEditJob(job);
                        }}
                      >
                        <i className="bi bi-pencil" /> Edit posting
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => {
                          setMenuJobId(null);
                          props.onShowDelete(job._id);
                        }}
                      >
                        <i className="bi bi-trash" /> Delete posting
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default ManageTab;
