import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import jwtDecode from "jwt-decode";
import { SKILL_VOCABULARY } from "../../JobSeeker/Job_item";
import "./WorkspaceHome.css";

const GUIDES = [
  {
    tag: "Resume",
    title: "ATS-Ready 1-Page Tech Resume Checklist",
    summary:
      "Lead with measurable impact, keep PDF text selectable under 5 MB, and align keywords with target stacks.",
    bullets: [
      "Start bullets with action + metric (e.g. Reduced API p95 by 38%)",
      "Include GitHub/portfolio links in a clean single-column layout",
      "Match core stack keywords from your target roles",
    ],
  },
  {
    tag: "Interviews",
    title: "Frontend & Full-Stack System Design Prep",
    summary:
      "Structure your architecture walkthrough around state boundaries, caching, accessibility, and latency.",
    bullets: [
      "Clarify scale, offline/error states, and data flow first",
      "Explain tradeoffs between client caching and server pagination",
      "Walk through testing strategy and observability",
    ],
  },
  {
    tag: "Negotiation",
    title: "Evaluating Total Compensation & Equity",
    summary:
      "Compare base LPA, performance bonus, ESOP vesting schedule, and hybrid/remote flexibility holistically.",
    bullets: [
      "Benchmark role bands in HireNova Salaries before your call",
      "Ask about review cycles, learning budgets, and role growth",
      "Confirm notice period buyout or joining timeline early",
    ],
  },
];

export default function ResourcesPage() {
  const token = localStorage.getItem("token");
  const account = token ? jwtDecode(token) : {};
  const owner = account.userId || account.email || account.userName || "guest";
  const skillKey = "hn.skills." + owner;

  const [skills, setSkills] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(skillKey));
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [savedNote, setSavedNote] = useState(false);

  useEffect(() => {
    document.title = "Career Resources | HireNova";
  }, []);

  function toggleSkill(skill) {
    const lower = skill.toLowerCase();
    const next = skills.includes(lower)
      ? skills.filter((s) => s !== lower)
      : [...skills, lower];
    setSkills(next);
    localStorage.setItem(skillKey, JSON.stringify(next));
    window.dispatchEvent(new Event("hn-skills"));
    setSavedNote(true);
    setTimeout(() => setSavedNote(false), 1800);
  }

  return (
    <main className="workspace-home">
      <div className="workspace-shell">
        <section className="workspace-intro">
          <h1>Career Resources &amp; Skill Tuner</h1>
          <p className="workspace-subtitle">
            Sharpen your skill profile to power HireNova match scores and prepare for every interview round.
          </p>
        </section>

        <section className="ws-recent-card">
          <div className="ws-section-head" style={{ marginBottom: 8 }}>
            <h2>Your Active Skill Profile ({skills.length} selected)</h2>
            <div className="ws-section-actions">
              {savedNote && (
                <span style={{ color: "#0e8361", fontSize: 13, fontWeight: 600 }}>
                  ✓ Synced to Discover Jobs
                </span>
              )}
              <Link to="/dashboard" className="ws-view-more-btn">
                See matched jobs →
              </Link>
            </div>
          </div>
          <p style={{ margin: "0 0 14px", color: "#546660", fontSize: 14 }}>
            Toggle the technologies and skills you specialize in. HireNova immediately uses
            these to rank your job matches.
          </p>
          <div className="ws-skill-picker" style={{ marginBottom: 0 }}>
            {SKILL_VOCABULARY.map((skill) => {
              const active = skills.includes(skill.toLowerCase());
              return (
                <button
                  key={skill}
                  type="button"
                  className={"ws-skill-pill" + (active ? " selected" : "")}
                  onClick={() => toggleSkill(skill)}
                >
                  {active ? "✓ " : "+ "}
                  {skill}
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <div className="ws-section-head">
            <h2>Interview &amp; Career Playbooks</h2>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
              gap: 18,
            }}
          >
            {GUIDES.map((guide) => (
              <article
                key={guide.title}
                style={{
                  background: "#ffffff",
                  border: "1px solid #dce7e3",
                  borderRadius: 16,
                  padding: 22,
                  display: "grid",
                  gap: 10,
                  boxShadow: "0 3px 12px rgba(16, 44, 34, 0.04)",
                }}
              >
                <span
                  style={{
                    width: "fit-content",
                    padding: "3px 10px",
                    borderRadius: 999,
                    background: "#e6f7f0",
                    color: "#0c7556",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {guide.tag}
                </span>
                <h3 style={{ margin: 0, fontSize: 17.5, fontWeight: 750, color: "#101c19" }}>
                  {guide.title}
                </h3>
                <p style={{ margin: 0, fontSize: 14, color: "#546660", lineHeight: 1.55 }}>
                  {guide.summary}
                </p>
                <ul
                  style={{
                    margin: "4px 0 0",
                    paddingLeft: 18,
                    color: "#31443e",
                    fontSize: 13.5,
                    display: "grid",
                    gap: 6,
                  }}
                >
                  {guide.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
