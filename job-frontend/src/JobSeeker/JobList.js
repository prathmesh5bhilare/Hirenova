import CompanyStrip from "./CompanyStrip";
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Config from "../config/api";
import { employers, withEmployer } from "./employers";
import Jobitem from "./Job_item";
import ApplyModal from "./ApplyModal";
import "./HireNovaSeeker.css";

const WORK_MODES = ["Any mode", "Remote", "Hybrid", "On-site"];

const legacyLocation = /\s+-\s+(Pune|Mumbai|Satara|Nashik|Nagpur)$/i;

function searchableRole(job) {
  const title = (job.title || "").trim();
  const location = job.location?.trim();
  const suffix = location ? " - " + location : "";
  if (suffix && title.toLowerCase().endsWith(suffix.toLowerCase())) {
    return title.slice(0, -suffix.length).trim();
  }
  return title.replace(legacyLocation, "");
}

export default function Jobs({ publicView = false }) {
  const navigate = useNavigate();
  const [selectedJob, setSelectedJob] = useState(null);
  const [action, setAction] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* filters */
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get("role") || "");
  const [company, setCompany] = useState(
    () => new URLSearchParams(window.location.search).get("company") || ""
  );
  const [locationFilter, setLocationFilter] = useState(() => new URLSearchParams(window.location.search).get("location") || "");
  const [category, setCategory] = useState(() => new URLSearchParams(window.location.search).get("category") || "");
  const [minimum, setMinimum] = useState("");
  const [workMode, setWorkMode] = useState("");
  const [sort, setSort] = useState("newest");

  /* autocomplete state */
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const searchRef = useRef(null);
  const suggestionsRef = useRef(null);

  /* fetch */
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    axios
      .get(
        Config.SERVER_URL +
          (publicView ? "user/public-jobs" : "user/jobsAvailable"),
        {
          signal: controller.signal,
          headers: publicView
            ? {}
            : { Authorization: "Bearer " + localStorage.getItem("token") },
        }
      )
      .then(({ data }) => {
        const listings = (data.jobs || []).map(job => {
          const legacyCity = job.title?.match(/ - (Pune|Mumbai|Satara|Nashik|Nagpur)$/i)?.[1];
          return { ...withEmployer(job), location: job.location?.trim() || legacyCity || "" };
        });
        setJobs(listings);
        if (!publicView) {
          const pending = sessionStorage.getItem("hireNovaApply");
          if (pending) {
            sessionStorage.removeItem("hireNovaApply");
            setSelectedJob(listings.find((j) => j._id === pending) || null);
          }
        }
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError("Jobs could not be loaded. Please try again.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [action, publicView]);

  /* close suggestions on outside click */
  useEffect(() => {
    const handler = (e) => {
      if (
        searchRef.current && !searchRef.current.contains(e.target) &&
        suggestionsRef.current && !suggestionsRef.current.contains(e.target)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const buildSuggestions = (input) => {
    const keyword = input.trim().toLowerCase();
    const roles = keyword ? jobs.map(searchableRole).filter(role => role.toLowerCase().includes(keyword)) : [];
    setSuggestions([...new Set(roles)].slice(0, 8));
  };

  const handleQueryChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    buildSuggestions(val);
    setShowSuggestions(true);
    setActiveSuggestion(-1);
  };

  const pickSuggestion = (label) => {
    setQuery(label);
    setSuggestions([]);
    setShowSuggestions(false);
    setActiveSuggestion(-1);
  };

  /* keyboard navigation */
  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveSuggestion((p) => Math.min(p + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveSuggestion((p) => Math.max(p - 1, -1));
    } else if (e.key === "Enter" && activeSuggestion >= 0) {
      e.preventDefault();
      pickSuggestion(suggestions[activeSuggestion]);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  };

  /* derived */
  const locations = [
    ...new Set(jobs.map((j) => j.location).filter(Boolean)),
  ].sort();
  const categories = [
    ...new Set(jobs.map((j) => j.category).filter(Boolean)),
  ].sort();
  const kw = query.trim().toLowerCase();

  const visibleJobs = jobs
    .filter(
      (j) =>
        (!category || j.category === category) &&
        (!locationFilter || j.location === locationFilter) &&
        (!minimum ||
          (j.packageLpa != null && j.packageLpa >= Number(minimum))) &&
        (!workMode ||
          workMode === "Any mode" ||
          (j.workMode || "").toLowerCase() === workMode.toLowerCase()) &&
        (!company || j.company?.toLowerCase() === company.toLowerCase()) &&
        searchableRole(j).toLowerCase().includes(kw)
    )
    .sort((a, b) =>
      sort === "title"
        ? a.title.localeCompare(b.title)
        : (b.createdAt || "").localeCompare(a.createdAt || "")
    );

  const groups = [];
  for (let start = 0; start < visibleJobs.length; start += 6) {
    groups.push(visibleJobs.slice(start, start + 6));
  }
  const listedEmployers = employers.filter(brand =>
    jobs.some(job => job.company?.toLowerCase() === brand.name.toLowerCase())
  );

  return (
    <div className="hn-job-board">
      {publicView && <header className="hn-board-intro">
        <h1>Find your next role.</h1>
        <p>Explore open roles and compare companies, locations, and pay.</p>
      </header>}
      {/* ── SEARCH BAR ───────────────────────────────────── */}
      {!loading && !error && listedEmployers.length > 0 && (
        <CompanyStrip companies={listedEmployers} jobs={jobs} onView={setCompany} />
      )}
      <div className="hn-search-wrap">
        <form className="hn-search-bar" onSubmit={(e) => e.preventDefault()}>

          {/* ── Role / keyword input with autocomplete ── */}
          <div className="hn-search-input-group hn-search-role" ref={searchRef}>
            <i className="bi bi-search hn-si"></i>
            <div className="hn-autocomplete-wrap">
              <input
                type="text"
                aria-label="Job title"
                placeholder="Search by job title"
                value={query}
                onChange={handleQueryChange}
                onFocus={() => { if (query) setShowSuggestions(true); }}
                onKeyDown={handleKeyDown}
                autoComplete="off"
              />

              {/* suggestions dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <ul className="hn-suggestions" ref={suggestionsRef}>
                  {suggestions.map((s, i) => (
                    <li
                      key={s}
                      className={`hn-suggestion-item ${i === activeSuggestion ? "hn-suggestion-active" : ""}`}
                      onMouseDown={() => pickSuggestion(s)}
                    >
                      <i className="bi bi-briefcase hn-sug-icon"></i>
                      <span className="hn-sug-label">{s}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <button className="hn-search-btn" type="submit">
            Search
          </button>
        </form>
      </div>

      {/* ── FILTER BAR ───────────────────────────────────── */}
      <div className="hn-filter-bar">
        <div className="hn-filter-pill">
          <select aria-label="Location" value={locationFilter} onChange={event => setLocationFilter(event.target.value)}>
            <option value="">All locations</option>
            {locations.map(city => <option key={city}>{city}</option>)}
          </select>
          <i className="bi bi-chevron-down hn-caret"></i>
        </div>
        {company && <button type="button" className="hn-company-filter" onClick={() => setCompany("")}
          aria-label={`Clear company filter for ${company}`}>{company} <span aria-hidden="true">×</span></button>}

        {/* Category */}
        <div className="hn-filter-pill">
          <i className="bi bi-layers"></i>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Category</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <i className="bi bi-chevron-down hn-caret"></i>
        </div>

        {/* Minimum package */}
        <div className="hn-filter-pill">
          <i className="bi bi-currency-rupee"></i>
          <select value={minimum} onChange={(e) => setMinimum(e.target.value)}>
            <option value="">Minimum package</option>
            {[4, 8, 12, 16, 20, 24].map((n) => (
              <option value={n} key={n}>₹{n} LPA+</option>
            ))}
          </select>
          <i className="bi bi-chevron-down hn-caret"></i>
        </div>

        {/* Work mode */}
        <div className="hn-filter-pill">
          <i className="bi bi-laptop"></i>
          <select value={workMode} onChange={(e) => setWorkMode(e.target.value)}>
            {WORK_MODES.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <i className="bi bi-chevron-down hn-caret"></i>
        </div>
      </div>

      {/* ── LISTINGS ─────────────────────────────────────── */}
      <div className="hn-listings">
        {loading && <p className="hn-status">Loading jobs…</p>}
        {error && (
          <p className="hn-status hn-error">
            {error}{" "}
            <button onClick={() => setAction(!action)}>Retry</button>
          </p>
        )}

        {!loading && !error && (
          <>
            <div className="hn-listings-header">
              <h2 className="hn-count">
                {visibleJobs.length} matching job
                {visibleJobs.length !== 1 ? "s" : ""}
              </h2>
              <div className="hn-sort-pill">
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="newest">Newest first</option>
                  <option value="title">Title A–Z</option>
                </select>
                <i className="bi bi-chevron-down hn-caret"></i>
              </div>
            </div>

            {visibleJobs.length === 0 ? (
              <div className="hn-empty">
                <i className="bi bi-search"></i>
                <p>No jobs match your search. Try adjusting your filters.</p>
              </div>
            ) : (
              groups.map((group, index) => (
                <section key={index} aria-label={"Openings group " + (index + 1)}>
                  {index === 0 && <h2 className="hn-section-title">Featured openings</h2>}
                  {index === 1 && <h2 className="hn-section-title">{sort === "newest" ? "Latest roles" : "More roles A-Z"}</h2>}
                  <div className="hn-job-grid">
                    {group.map(job => <Jobitem key={job._id} item={job} jobApply={setSelectedJob} />)}
                  </div>
                  {index < groups.length - 1 && (
                    <aside className="hn-board-info">
                      <strong>{(index + 1) * 6} of {visibleJobs.length} openings shown above</strong>
                      <span>{new Set(group.map(job => job.company).filter(Boolean)).size} named employers in this group</span>
                      <button type="button" onClick={() => navigate(publicView ? "/Login?role=seeker" : "/appliedJobs")}>
                        {publicView ? "Sign in to track applications" : "Track applications"}
                      </button>
                    </aside>
                  )}
                </section>
              ))
            )}
          </>
        )}
      </div>

      {selectedJob && (
        <ApplyModal
          publicView={publicView}
          onSignIn={() => {
            sessionStorage.setItem("hireNovaApply", selectedJob._id);
            navigate(
              localStorage.getItem("token") ? "/dashboard" : "/Login?role=seeker"
            );
          }}
          job={selectedJob}
          onOpen
          onClose={() => setSelectedJob(null)}
          changes={setAction}
        />
      )}
    </div>
  );
}

