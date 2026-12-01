import { useEffect, useState } from "react";
import jwtDecode from "jwt-decode";
import { getCompanyBadgeStyle } from "./employers";
import "./ListingCard.css";

export const SKILL_VOCABULARY = [
  "React",
  "TypeScript",
  "Next.js",
  "Redux",
  "Tailwind CSS",
  "Node.js",
  "Express",
  "MongoDB",
  "JavaScript",
  "Python",
  "SQL",
  "Java",
  "Figma",
  "Docker",
  "AWS",
  "Go",
  "Angular",
  "Microservices",
  "Product Strategy",
  "Agile",
  "Excel",
];

function stored(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function cleanJobTitle(rawTitle = "") {
  return rawTitle.replace(/\s*-\s*(Pune|Mumbai|Satara|Nashik|Nagpur|Bengaluru|Hyderabad|Delhi|Chennai)$/i, "").trim();
}

export function extractJobSkills(item) {
  if (Array.isArray(item.skills) && item.skills.length > 0) {
    return item.skills;
  }
  const text = [item.title, item.description, item.category].join(" ").toLowerCase();
  const matched = SKILL_VOCABULARY.filter((s) =>
    text.split(/[^a-z0-9.+]+/).some((word) => word.replace(/\.$/, "") === s.toLowerCase())
  );
  if (matched.length > 0) return matched;
  if (item.category) return [item.category];
  return [];
}

export function computeSkillMatch(skills, profileSkills) {
  if (!skills.length || !profileSkills.length) return null;
  const normalized = profileSkills.map((s) => s.toLowerCase());
  const hits = skills.filter((s) => normalized.includes(s.toLowerCase())).length;
  return Math.round((100 * hits) / skills.length);
}

export function formatSalaryRange(item) {
  if (item.salaryMinLpa != null && item.salaryMaxLpa != null) {
    return `₹${item.salaryMinLpa}–${item.salaryMaxLpa} LPA`;
  }
  if (item.packageLpa != null) {
    return `₹${item.packageLpa} LPA`;
  }
  return "Salary undisclosed";
}

export function CompanyAvatar({ company, size = "md" }) {
  const badge = getCompanyBadgeStyle(company || "Hiring team");
  const Icon = badge.Icon;
  return (
    <span
      className={`hn-company-mark hn-company-mark-${size}`}
      style={{ background: badge.bg, color: badge.fg }}
      aria-hidden="true"
    >
      {Icon ? (
        <Icon color={badge.fg} />
      ) : badge.glyph === "leaf" ? (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.5 3.5C12.5 3.5 6.8 7.5 5 14.2c-.3 1.2-.3 2.5-.1 3.8l-1.7 1.7a1 1 0 101.4 1.4l1.7-1.7c1.3.2 2.6.2 3.8-.1 6.7-1.8 10.7-7.5 10.7-14.5a1.3 1.3 0 00-1.3-1.3zm-3.2 4.6c-2.6 2.2-5.4 5-7.6 7.8a1 1 0 01-1.6-1.2c2.4-3.1 5.4-6.1 8.2-8.4a1 1 0 011 1.8z" />
        </svg>
      ) : (
        badge.glyph
      )}
    </span>
  );
}

export default function Jobitem({ item, jobApply, onSaved, featured = false, compact = false }) {
  const token = localStorage.getItem("token");
  const account = token ? jwtDecode(token) : {};
  const owner = account.userId || account.email || account.userName || "guest";
  const saveKey = "hn.saved." + owner;
  const skillKey = "hn.skills." + owner;

  const [saved, setSaved] = useState(() => stored(saveKey).includes(item._id));
  const [profile, setProfile] = useState(() => stored(skillKey));
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    setSaved(stored(saveKey).includes(item._id));
  }, [saveKey, item._id]);

  useEffect(() => {
    const sync = () => setProfile(stored(skillKey));
    window.addEventListener("hn-skills", sync);
    return () => window.removeEventListener("hn-skills", sync);
  }, [skillKey]);

  const company = item.company || "Hiring team";
  const skills = extractJobSkills(item);
  const title = cleanJobTitle(item.title || "");
  const match = computeSkillMatch(skills, profile);
  const locationText = [item.location, item.workMode ? `(${item.workMode})` : ""].filter(Boolean).join(" ");
  const salaryText = formatSalaryRange(item);
  const statusLower = (item.status || "").toLowerCase();
  const statusTone = statusLower.includes("reject")
    ? "rejected"
    : statusLower.includes("shortlist") || statusLower.includes("interview")
    ? "shortlisted"
    : "applied";

  function toggleSave(e) {
    e.stopPropagation();
    const ids = stored(saveKey);
    const next = ids.includes(item._id) ? ids.filter((id) => id !== item._id) : [...ids, item._id];
    localStorage.setItem(saveKey, JSON.stringify(next));
    setSaved(next.includes(item._id));
    onSaved?.(next);
  }

  function handleCardClick(e) {
    if (e.target.closest("button, form, input, a")) return;
    jobApply?.(item);
  }

  if (compact) {
    return (
      <article className="hn-row-card" onClick={handleCardClick}>
        <div className="hn-row-card-left">
          <CompanyAvatar company={company} size="lg" />
          <div className="hn-row-card-body">
            <div className="hn-row-card-title-line">
              <h3>{title}</h3>
              {item.verified !== false && Boolean(item.company) && (
                <i
                  className="bi bi-patch-check-fill hn-verified-icon"
                  title="Verified employer"
                  aria-label="Verified employer"
                />
              )}
              {match !== null && (
                <span className="hn-match-chip" title="Based on your skill profile">
                  {match}% Match
                </span>
              )}
            </div>
            <p className="hn-row-card-sub">
              <span>{company}</span>
              {skills.slice(0, 4).map((s) => (
                <span key={s} className="hn-row-skill-dot">
                  · {s}
                </span>
              ))}
            </p>
            <div className="hn-row-card-meta">
              {locationText && (
                <span>
                  <i className="bi bi-geo-alt" /> {locationText}
                </span>
              )}
              <span>
                <i className="bi bi-clock" /> {item.employmentType || "Full-time"}
              </span>
              {item.experienceRange && (
                <span>
                  <i className="bi bi-briefcase" /> {item.experienceRange}
                </span>
              )}
              <span className="hn-row-salary">{salaryText}</span>
            </div>
          </div>
        </div>

        <div className="hn-row-card-right">
          <button
            type="button"
            className={"hn-bookmark-btn" + (saved ? " saved" : "")}
            aria-label={(saved ? "Unsave " : "Save ") + title}
            aria-pressed={saved}
            onClick={toggleSave}
          >
            <i className={"bi bi-bookmark" + (saved ? "-fill" : "")} />
          </button>

          <div className="hn-row-card-cta">
            {item.status ? (
              <span className={`hn-app-status-pill ${statusTone}`}>{item.status}</span>
            ) : featured ? (
              <button
                type="button"
                className="hn-card-btn-primary"
                onClick={() => jobApply({ ...item, applyDirect: false })}
              >
                Apply Now
              </button>
            ) : (
              <button
                type="button"
                className="hn-card-btn-outline"
                onClick={() => jobApply(item)}
              >
                View Details
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }

  const days = Math.floor((Date.now() - new Date(item.createdAt).getTime()) / 86400000);

  return (
    <article className="hn-listing-card" onClick={handleCardClick}>
      <header>
        <CompanyAvatar company={company} size="md" />
        <div className="listing-company">
          <b>
            {company}{" "}
            {item.verified !== false && Boolean(item.company) && (
              <i aria-label="Verified employer" className="bi bi-patch-check-fill hn-verified-icon" />
            )}
          </b>
          <small>
            {[
              item.industry || item.category,
              item.employeeRange && item.employeeRange + " employees",
              Number.isFinite(days) && (days > 0 ? "Posted " + days + "d ago" : "Posted today"),
            ]
              .filter(Boolean)
              .join(" · ")}
          </small>
        </div>
        <button
          type="button"
          className={"listing-save" + (saved ? " saved" : "")}
          aria-label={(saved ? "Unsave " : "Save ") + title}
          aria-pressed={saved}
          onClick={toggleSave}
        >
          <i className={"bi bi-bookmark" + (saved ? "-fill" : "")} />
        </button>
        <button
          type="button"
          className="listing-match"
          aria-expanded={editing}
          onClick={(e) => {
            e.stopPropagation();
            setProfile(stored(skillKey));
            setEditing(!editing);
          }}
        >
          {match === null ? "Skill match" : match + "% Match"}
        </button>
      </header>

      {editing && (
        <form
          className="listing-skills-form"
          onSubmit={(e) => {
            e.preventDefault();
            const list = e.currentTarget.elements.skills.value
              .toLowerCase()
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);
            localStorage.setItem(skillKey, JSON.stringify(list));
            setProfile(list);
            window.dispatchEvent(new Event("hn-skills"));
            setEditing(false);
          }}
        >
          <label>
            Your skills, separated by commas
            <input name="skills" defaultValue={stored(skillKey).join(", ")} placeholder="React, TypeScript" />
          </label>
          <button type="submit">Save skills</button>
        </form>
      )}

      <h3>{title}</h3>
      <div className="listing-facts">
        {[
          ["geo-alt", [item.location, item.workMode].filter(Boolean).join(" · ")],
          ["briefcase", item.employmentType || "Full-time"],
          ["list", item.experienceRange],
          ["currency-rupee", salaryText.replace("₹", "")],
        ]
          .filter(([, value]) => value)
          .map(([icon, value]) => (
            <span key={icon}>
              <i className={"bi bi-" + icon} /> {value}
            </span>
          ))}
      </div>
      <p>{item.description}</p>
      <div className="listing-tags">
        {skills.slice(0, 5).map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
      <footer>
        <small>
          <i className="bi bi-people" /> {item.applicantCount != null ? item.applicantCount + " applicants" : "Applications"}
        </small>
        <button type="button" onClick={() => jobApply(item)}>
          View Details
        </button>
        {item.status ? (
          <span className={`hn-app-status-pill ${statusTone}`}>{item.status}</span>
        ) : (
          <button
            type="button"
            className="listing-apply"
            onClick={() => jobApply({ ...item, applyDirect: true })}
          >
            Apply Now
          </button>
        )}
      </footer>
    </article>
  );
}
