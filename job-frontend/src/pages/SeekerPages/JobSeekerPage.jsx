import HomePhoto from "../../HomePhoto";
import StatIcon from "./StatIcon";
import "./SeekerStats.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import jwtDecode from "jwt-decode";
import axios from "axios";
import Config from "../../config/api";
import ApplyModal from "../../JobSeeker/ApplyModal";
import { withEmployer } from "../../JobSeeker/employers";
import Jobitem, {
  CompanyAvatar,
  SKILL_VOCABULARY,
  cleanJobTitle,
  computeSkillMatch,
  extractJobSkills,
} from "../../JobSeeker/Job_item";
import "./WorkspaceHome.css";

const POPULAR_ROLES = [
  "Software Engineer",
  "Product Manager",
  "UI/UX Designer",
  "Data Analyst",
];

function useListings(path, field, refresh) {
  const [result, setResult] = useState({ rows: [], state: "Loading…" });
  useEffect(() => {
    const controller = new AbortController();
    axios
      .get(Config.SERVER_URL + path, {
        signal: controller.signal,
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      })
      .then(({ data }) =>
        setResult({ rows: (data[field] || []).map(withEmployer), state: "" })
      )
      .catch(() => {
        if (!controller.signal.aborted) {
          setResult({
            rows: [],
            state: "Could not load records. Please check your connection and refresh.",
          });
        }
      });
    return () => controller.abort();
  }, [path, field, refresh]);
  return result;
}

function readStoredList(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function parseApplicationStage(status = "") {
  const lower = status.toLowerCase();
  if (lower.includes("reject")) {
    return { badge: "Closed", tone: "rejected", progress: 0, note: status };
  }
  if (lower.includes("shortlist") || lower.includes("interview")) {
    return {
      badge: "Interview",
      tone: "interview",
      progress: 78,
      note: status.replace(/^Shortlisted\s*/i, "") || "Shortlisted for next round",
    };
  }
  if (lower.includes("assess")) {
    return {
      badge: "Assessment",
      tone: "assessment",
      progress: 92,
      note: status,
    };
  }
  const datePart = status.replace(/^Applied\s*(on)?\s*/i, "").trim();
  return {
    badge: "Applied",
    tone: "applied",
    progress: 42,
    note: datePart ? `Under Review · ${datePart}` : "Under Review",
  };
}

function matchesExperienceFilter(jobExp = "", selectedExp = "") {
  if (!selectedExp) return true;
  const nums = (jobExp.match(/\d+/g) || []).map(Number);
  if (!nums.length) return true;
  const minExp = nums[0];
  if (selectedExp === "0-2") return minExp <= 2;
  if (selectedExp === "2-4") return minExp >= 1 && minExp <= 4;
  if (selectedExp === "3-5") return minExp >= 2 && minExp <= 6;
  if (selectedExp === "5+") return minExp >= 5;
  return true;
}

export default function JobSeekerPage() {
  const token = localStorage.getItem("token");
  const account = token ? jwtDecode(token) : {};
  const owner = account.userId || account.email || account.userName || "guest";
  const saveKey = "hn.saved." + owner;
  const skillKey = "hn.skills." + owner;

  const [saved, setSaved] = useState(() => readStoredList(saveKey));
  const [profileSkills, setProfileSkills] = useState(() => readStoredList(skillKey));
  const [refresh, setRefresh] = useState(false);

  const jobs = useListings("user/jobsAvailable", "jobs", refresh);
  const applications = useListings("user/jobsApplied", "jobsApplied", refresh);

  const [draft, setDraft] = useState("");
  const [role, setRole] = useState("");
  const [city, setCity] = useState("");
  const [expFilter, setExpFilter] = useState("");
  const [minSalary, setMinSalary] = useState("");
  const [workMode, setWorkMode] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);

  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(null);

  const [showFilters, setShowFilters] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [skillsModalOpen, setSkillsModalOpen] = useState(false);
  const [customSkill, setCustomSkill] = useState("");

  const filterPopoverRef = useRef(null);
  const searchBoxRef = useRef(null);

  useEffect(() => {
    document.title = "Discover Jobs | HireNova";
  }, []);

  useEffect(() => {
    const syncSkills = () => setProfileSkills(readStoredList(skillKey));
    window.addEventListener("hn-skills", syncSkills);
    return () => window.removeEventListener("hn-skills", syncSkills);
  }, [skillKey]);

  useEffect(() => {
    const id = sessionStorage.getItem("hireNovaApply");
    if (id && !jobs.state) {
      setSelected(jobs.rows.find((job) => job._id === id) || null);
      sessionStorage.removeItem("hireNovaApply");
    }
  }, [jobs]);

  useEffect(() => {
    const onOutside = (e) => {
      if (filterPopoverRef.current && !filterPopoverRef.current.contains(e.target)) {
        setShowFilters(false);
      }
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const firstName = account.userName?.trim().split(/\s+/)[0] || "there";

  const cities = useMemo(
    () => [...new Set(jobs.rows.map((job) => job.location).filter(Boolean))].sort(),
    [jobs.rows]
  );

  const autocompleteItems = useMemo(() => {
    const q = draft.trim().toLowerCase();
    if (!q) return [];
    const seen = new Set();
    const list = [];
    for (const job of jobs.rows) {
      const title = cleanJobTitle(job.title);
      if (title.toLowerCase().includes(q) && !seen.has("t:" + title)) {
        seen.add("t:" + title);
        list.push({ label: title, kind: "Role" });
      }
      if (job.company && job.company.toLowerCase().includes(q) && !seen.has("c:" + job.company)) {
        seen.add("c:" + job.company);
        list.push({ label: job.company, kind: "Company" });
      }
    }
    for (const skill of SKILL_VOCABULARY) {
      if (skill.toLowerCase().includes(q) && !seen.has("s:" + skill)) {
        seen.add("s:" + skill);
        list.push({ label: skill, kind: "Skill" });
      }
    }
    return list.slice(0, 7);
  }, [draft, jobs.rows]);

  const visible = useMemo(() => {
    const keyword = role.trim().toLowerCase();
    const list = jobs.rows.filter((job) => {
      const jobTitle = cleanJobTitle(job.title).toLowerCase();
      const jobCompany = (job.company || "").toLowerCase();
      const jobSkills = extractJobSkills(job).map((s) => s.toLowerCase());
      const matchesKeyword =
        !keyword ||
        jobTitle.includes(keyword) ||
        jobCompany.includes(keyword) ||
        jobSkills.some((s) => s.includes(keyword));

      const matchesCity = !city || job.location === city;
      const matchesSaved = !savedOnly || saved.includes(job._id);
      const matchesExp = matchesExperienceFilter(job.experienceRange, expFilter);
      const salaryMax = job.salaryMaxLpa ?? job.packageLpa ?? 0;
      const matchesSalary = !minSalary || salaryMax >= Number(minSalary);
      const matchesMode =
        !workMode || (job.workMode || "").toLowerCase() === workMode.toLowerCase();

      return (
        matchesKeyword &&
        matchesCity &&
        matchesSaved &&
        matchesExp &&
        matchesSalary &&
        matchesMode
      );
    });

    if (profileSkills.length > 0) {
      return [...list].sort((a, b) => {
        const ma = computeSkillMatch(extractJobSkills(a), profileSkills) ?? 0;
        const mb = computeSkillMatch(extractJobSkills(b), profileSkills) ?? 0;
        return mb - ma;
      });
    }
    return list;
  }, [jobs.rows, role, city, savedOnly, saved, expFilter, minSalary, workMode, profileSkills]);

  const bestMatchScore = useMemo(() => {
    if (!profileSkills.length || !jobs.rows.length) return null;
    let maxScore = 0;
    for (const job of jobs.rows) {
      const m = computeSkillMatch(extractJobSkills(job), profileSkills);
      if (m !== null && m > maxScore) maxScore = m;
    }
    return maxScore;
  }, [jobs.rows, profileSkills]);

  const savedJobsList = useMemo(
    () => jobs.rows.filter((j) => saved.includes(j._id)),
    [jobs.rows, saved]
  );

  const expiringSoonCount = useMemo(() => {
    const now = Date.now();
    const weekMs = 7 * 86400000;
    return savedJobsList.filter((j) => {
      if (!j.endDate) return false;
      const diff = new Date(j.endDate).getTime() - now;
      return diff >= 0 && diff <= weekMs;
    }).length;
  }, [savedJobsList]);

  const activeReviewCount = useMemo(
    () =>
      applications.rows.filter(
        (app) => !(app.status || "").toLowerCase().includes("reject")
      ).length,
    [applications.rows]
  );

  const activeFilterCount =
    (expFilter ? 1 : 0) + (minSalary ? 1 : 0) + (workMode ? 1 : 0);
  const hasAnyFilter = Boolean(role || city || savedOnly || activeFilterCount > 0 );

  const recentApps = useMemo(() => [...applications.rows].reverse().slice(0, 3), [applications.rows]);

  function resetAllFilters() {
    setDraft("");
    setRole("");
    setCity("");
    setExpFilter("");
    setMinSalary("");
    setWorkMode("");
    setSavedOnly(false);

  }

  function updateSkills(nextList) {
    const normalized = [...new Set(nextList.map((s) => s.trim().toLowerCase()).filter(Boolean))];
    localStorage.setItem(skillKey, JSON.stringify(normalized));
    setProfileSkills(normalized);
    window.dispatchEvent(new Event("hn-skills"));
  }

  function toggleSkillChip(skill) {
    const lower = skill.toLowerCase();
    if (profileSkills.includes(lower)) {
      updateSkills(profileSkills.filter((s) => s !== lower));
    } else {
      updateSkills([...profileSkills, lower]);
    }
  }

  const displayedJobs = expanded ? visible : visible.slice(0, 6);

  return (
    <main className="workspace-home">
      <div className="workspace-shell">
        {/* ── Hero Row: Greeting, Search, Stat Cards + Right Illustration ── */}
        <section className="workspace-hero-grid" aria-label="Workspace overview">
          <div className="workspace-intro">
            <h1>Welcome back, {firstName} 👋</h1>
            <p className="workspace-subtitle">
              Discover your next role, track your applications, and level up your career.
            </p>

            {/* Unified Search Bar */}
            <form
              className="workspace-search-bar"
              onSubmit={(e) => {
                e.preventDefault();
                setRole(draft);
                setShowSuggestions(false);
              }}
            >
              <div className="ws-search-field ws-search-query" ref={searchBoxRef}>
                <i className="bi bi-search ws-search-icon" aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Search by job title, skill, or company"
                  placeholder="Search by job title, skill, or company..."
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    setShowSuggestions(true);
                    if (!e.target.value) setRole("");
                  }}
                  onFocus={() => {
                    if (draft.trim()) setShowSuggestions(true);
                  }}
                />
                {showSuggestions && autocompleteItems.length > 0 && (
                  <ul className="ws-autocomplete-list" role="listbox">
                    {autocompleteItems.map((item) => (
                      <li
                        key={item.kind + item.label}
                        className="ws-autocomplete-item"
                        onMouseDown={() => {
                          setDraft(item.label);
                          setRole(item.label);
                          setShowSuggestions(false);
                        }}
                      >
                        <span>{item.label}</span>
                        <small>{item.kind}</small>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <span className="ws-search-divider" aria-hidden="true" />

              <div className="ws-search-field ws-search-location">
                <i className="bi bi-geo-alt ws-search-icon" aria-hidden="true" />
                <select
                  aria-label="Location"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                >
                  <option value="">All locations</option>
                  {cities.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <span className="ws-search-divider" aria-hidden="true" />

              <div className="ws-search-field ws-search-filters" ref={filterPopoverRef}>
                <button
                  type="button"
                  className="ws-filter-trigger"
                  aria-expanded={showFilters}
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <i className="bi bi-sliders ws-search-icon" aria-hidden="true" />
                  <span>Experience, Salary</span>
                  {activeFilterCount > 0 && (
                    <span className="ws-filter-count">{activeFilterCount}</span>
                  )}
                </button>

                {showFilters && (
                  <div className="ws-filter-popover" role="dialog" aria-label="Experience and salary filters">
                    <div className="ws-filter-group">
                      <strong>Experience level</strong>
                      <div className="ws-chip-row">
                        {[
                          ["", "Any"],
                          ["0-2", "0–2 yrs"],
                          ["2-4", "2–4 yrs"],
                          ["3-5", "3–5 yrs"],
                          ["5+", "5+ yrs"],
                        ].map(([val, label]) => (
                          <button
                            key={label}
                            type="button"
                            className={"ws-chip-btn" + (expFilter === val ? " active" : "")}
                            onClick={() => setExpFilter(val)}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="ws-filter-group">
                      <strong>Minimum package</strong>
                      <div className="ws-chip-row">
                        {[
                          ["", "Any"],
                          ["8", "₹8+ LPA"],
                          ["12", "₹12+ LPA"],
                          ["18", "₹18+ LPA"],
                          ["24", "₹24+ LPA"],
                        ].map(([val, label]) => (
                          <button
                            key={label}
                            type="button"
                            className={"ws-chip-btn" + (minSalary === val ? " active" : "")}
                            onClick={() => setMinSalary(val)}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="ws-filter-group">
                      <strong>Work mode</strong>
                      <div className="ws-chip-row">
                        {["", "Remote", "Hybrid", "On-site"].map((mode) => (
                          <button
                            key={mode || "any"}
                            type="button"
                            className={"ws-chip-btn" + (workMode === mode ? " active" : "")}
                            onClick={() => setWorkMode(mode)}
                          >
                            {mode || "Any"}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="ws-filter-actions">
                      <button
                        type="button"
                        className="ws-filter-clear"
                        onClick={() => {
                          setExpFilter("");
                          setMinSalary("");
                          setWorkMode("");
                        }}
                      >
                        Reset
                      </button>
                      <button
                        type="button"
                        className="ws-filter-done"
                        onClick={() => setShowFilters(false)}
                      >
                        Apply filters
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button type="submit" className="ws-search-submit">
                Search Jobs
              </button>
            </form>

            {/* Popular Tags */}
            <div className="ws-popular-row">
              <span className="ws-popular-label">Popular:</span>
              {POPULAR_ROLES.map((label, idx) => (
                <span key={label}>
                  <button
                    type="button"
                    className={"ws-popular-chip" + (role === label ? " active" : "")}
                    onClick={() => {
                      if (role === label) {
                        setRole("");
                        setDraft("");
                      } else {
                        setRole(label);
                        setDraft(label);
                      }
                    }}
                  >
                    {label}
                  </button>
                  {idx < POPULAR_ROLES.length - 1 && (
                    <span className="ws-popular-dot" aria-hidden="true">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>

            {/* 3 Pastel Metric Cards */}
            <div className="workspace-stats">
              <button
                type="button"
                className="ws-stat-card"
                onClick={resetAllFilters}
              >
                <div className="ws-stat-top">
                  <span className="ws-stat-icon">
                    <StatIcon name="briefcase" />
                  </span>
                  <div>
                    <strong className="ws-stat-value">
                      {jobs.state ? "—" : jobs.rows.length}
                    </strong>
                    <span className="ws-stat-label">Recommended jobs</span>
                  </div>
                </div>
                <div className="ws-stat-footer">
                  <span>Based on your profile</span>
                  <span aria-hidden="true">→</span>
                </div>
              </button>

              <Link to="/appliedJobs" className="ws-stat-card amber">
                <div className="ws-stat-top">
                  <span className="ws-stat-icon">
                    <StatIcon name="send" />
                  </span>
                  <div>
                    <strong className="ws-stat-value">
                      {applications.state ? "—" : applications.rows.length}
                    </strong>
                    <span className="ws-stat-label">Applications submitted</span>
                  </div>
                </div>
                <div className="ws-stat-footer">
                  <span>
                    {applications.state
                      ? "Tracking status"
                      : `${activeReviewCount} under active review`}
                  </span>
                  <span aria-hidden="true">→</span>
                </div>
              </Link>

              <button
                type="button"
                aria-pressed={savedOnly}
                className={"ws-stat-card blue" + (savedOnly ? " is-selected" : "")}
                onClick={() => setSavedOnly(!savedOnly)}
              >
                <div className="ws-stat-top">
                  <span className="ws-stat-icon">
                    <StatIcon name="bookmark" />
                  </span>
                  <div>
                    <strong className="ws-stat-value">{savedJobsList.length}</strong>
                    <span className="ws-stat-label">Saved jobs</span>
                  </div>
                </div>
                <div className="ws-stat-footer">
                  <span>
                    {expiringSoonCount > 0
                      ? `${expiringSoonCount} expiring soon`
                      : savedOnly
                      ? "Showing saved roles"
                      : "View saved openings"}
                  </span>
                  <span aria-hidden="true">→</span>
                </div>
              </button>
            </div>
          </div>

          {/* Right Hero Collaboration Image Card */}
          <div className="ws-hero-visual">
            <HomePhoto />
            <button
              type="button"
              className="ws-floating-badge ws-badge-flow"
              onClick={() => setSkillsModalOpen(true)}
              title="Customize your skills for smart job matching"
            >
              <i className="bi bi-diagram-3" aria-hidden="true" />
              <span>User Flow</span>
            </button>
            <button
              type="button"
              className="ws-floating-badge ws-badge-match"
              onClick={() => {
                setSkillsModalOpen(true);
              }}
              title="Filter or tune your top skill match score"
            >
              <i className="bi bi-check-circle-fill" aria-hidden="true" />
              <span>{bestMatchScore === null ? "Set your skills" : bestMatchScore + "% Match"}</span>
            </button>
          </div>
        </section>

        {/* ── Lower 2-Column Content: Recommended for You + Recent Applications ── */}
        <section className="workspace-content-grid" aria-label="Job recommendations and recent applications">
          <div>
            <div className="ws-section-head">
              <h2>
                {savedOnly
                  ? "Saved Jobs"
                  : hasAnyFilter
                  ? `Matching Roles (${visible.length})`
                  : "Recommended for You"}
              </h2>
              <div className="ws-section-actions">
                {hasAnyFilter && (
                  <button
                    type="button"
                    className="ws-reset-link"
                    onClick={resetAllFilters}
                  >
                    Clear filters
                  </button>
                )}
                {visible.length > 6 && (
                  <button
                    type="button"
                    className="ws-view-more-btn"
                    onClick={() => setExpanded(!expanded)}
                  >
                    {expanded ? "Show fewer" : "View more"}
                    <span aria-hidden="true">{expanded ? "↑" : "→"}</span>
                  </button>
                )}
              </div>
            </div>

            {jobs.state ? (
              <div className="ws-empty-state">
                <p>{jobs.state}</p>
                {jobs.state.includes("Could not") && (
                  <button
                    type="button"
                    className="hn-card-btn-primary"
                    onClick={() => setRefresh((r) => !r)}
                  >
                    Retry
                  </button>
                )}
              </div>
            ) : visible.length === 0 ? (
              <div className="ws-empty-state">
                <i className="bi bi-search" aria-hidden="true" />
                <p>
                  {savedOnly
                    ? "You haven't saved any open roles yet. Click the bookmark icon on any role to save it here."
                    : "No jobs match your current filters."}
                </p>
                <button
                  type="button"
                  className="hn-card-btn-outline"
                  onClick={resetAllFilters}
                >
                  Show all recommended roles
                </button>
              </div>
            ) : (
              <div>
                {displayedJobs.map((job, idx) => (
                  <Jobitem
                    key={job._id}
                    item={job}
                    jobApply={setSelected}
                    onSaved={setSaved}
                    compact
                    featured={idx === 0}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right Sidebar: Recent Applications */}
          <aside className="ws-recent-card" aria-label="Recent Applications">
            <h2>Recent Applications</h2>

            {applications.state ? (
              <p className="ws-recent-empty">{applications.state}</p>
            ) : recentApps.length === 0 ? (
              <div className="ws-recent-empty">
                No applications submitted yet. Apply to a recommended role on the left to
                track your interview stages here.
              </div>
            ) : (
              <div className="ws-recent-list">
                {recentApps.map((app, index) => {
                  const stage = parseApplicationStage(app.status);
                  const companyName = app.company || cleanJobTitle(app.title);
                  const roleTitle = cleanJobTitle(app.title);
                  return (
                    <div className="ws-recent-item" key={app._id}>
                      <div className="ws-recent-row">
                        <div className="ws-recent-left">
                          <CompanyAvatar company={companyName} size="sm" />
                          <div className="ws-recent-info">
                            <strong>{companyName}</strong>
                            <p>{roleTitle}</p>
                          </div>
                        </div>
                        <div className="ws-recent-right">
                          <span className={`ws-recent-pill ${stage.tone}`}>
                            {stage.badge}
                          </span>
                          <span className="ws-recent-date">{stage.note}</span>
                        </div>
                      </div>
                      {index === 0 && stage.progress > 0 && (
                        <div
                          className="ws-recent-progress"
                          aria-label={`Application progress ${stage.progress}%`}
                        >
                          <span style={{ width: `${stage.progress}%` }} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <Link to="/appliedJobs" className="ws-recent-all-btn">
              View all applications <span aria-hidden="true">→</span>
            </Link>
          </aside>
        </section>
      </div>

      {/* Skill Match & User Flow Modal */}
      {skillsModalOpen && (
        <div
          className="ws-skills-modal-backdrop"
          onClick={() => setSkillsModalOpen(false)}
        >
          <div
            className="ws-skills-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ws-skills-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ws-skills-modal-head">
              <h3 id="ws-skills-modal-title">Customize Your Skill Match Flow</h3>
              <button
                type="button"
                className="ws-skills-close"
                aria-label="Close skill selector"
                onClick={() => setSkillsModalOpen(false)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>
            <p>
              Select your core skills to compute real-time match scores across all open
              roles on HireNova.
            </p>
            <div className="ws-skill-picker">
              {SKILL_VOCABULARY.slice(0, 16).map((skill) => {
                const isSelected = profileSkills.includes(skill.toLowerCase());
                return (
                  <button
                    key={skill}
                    type="button"
                    className={"ws-skill-pill" + (isSelected ? " selected" : "")}
                    onClick={() => toggleSkillChip(skill)}
                  >
                    {isSelected ? "✓ " : "+ "}
                    {skill}
                  </button>
                );
              })}
            </div>
            <form
              className="ws-skill-custom-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (!customSkill.trim()) return;
                updateSkills([...profileSkills, ...customSkill.split(",")]);
                setCustomSkill("");
              }}
            >
              <input
                type="text"
                placeholder="Add custom skill (e.g. GraphQL, Kubernetes)"
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
              />
              <button type="submit" className="hn-card-btn-outline">
                Add
              </button>
            </form>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button
                type="button"
                className="hn-card-btn-outline"
                onClick={() => updateSkills([])}
              >
                Clear all
              </button>
              <button
                type="button"
                className="hn-card-btn-primary"
                onClick={() => {

                  setSkillsModalOpen(false);
                }}
              >
                Save &amp; Rank Matches
              </button>
            </div>
          </div>
        </div>
      )}

      {selected && (
        <ApplyModal
          job={selected}
          onOpen
          onClose={() => setSelected(null)}
          changes={setRefresh}
        />
      )}
    </main>
  );
}

