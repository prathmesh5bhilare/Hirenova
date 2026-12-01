import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import jwtDecode from "jwt-decode";
import Config from "../../config/api";
import { SKILL_VOCABULARY } from "../../JobSeeker/Job_item";
import "./WorkspaceHome.css";

const fields = {
  name: "Full name",
  mobile: "Mobile number",
  qualification: "Highest qualification",
  experience: "Experience (years)",
};
const url = Config.SERVER_URL + "user/profile";

function authOptions() {
  return { headers: { Authorization: "Bearer " + localStorage.getItem("token") } };
}

export default function ProfilePage() {
  const token = localStorage.getItem("token");
  const account = token ? jwtDecode(token) : {};
  const owner = account.userId || account.email || account.userName || "guest";
  const skillKey = "hn.skills." + owner;

  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(skillKey));
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.title = "My Profile | HireNova";
    const controller = new AbortController();
    axios
      .get(url, { ...authOptions(), signal: controller.signal })
      .then(({ data }) => setProfile(data.profile))
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Could not load your profile. Refresh to try again.");
        }
      });
    return () => controller.abort();
  }, []);

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const changes = Object.fromEntries(
        Object.keys(fields).map((field) => [field, profile[field] || ""])
      );
      const { data } = await axios.patch(url, changes, authOptions());
      setProfile(data.profile);
      setSaved(true);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save your profile. Try again.");
    } finally {
      setSaving(false);
    }
  }

  function toggleSkill(skill) {
    const lower = skill.toLowerCase();
    const next = skills.includes(lower)
      ? skills.filter((s) => s !== lower)
      : [...skills, lower];
    setSkills(next);
    localStorage.setItem(skillKey, JSON.stringify(next));
    window.dispatchEvent(new Event("hn-skills"));
  }

  return (
    <main className="workspace-home">
      <div className="workspace-shell">
        <section className="workspace-intro">
          <h1>My Profile</h1>
          <p className="workspace-subtitle">
            Keep your personal details and technical skills up to date for better job matches.
          </p>
        </section>

        {error && (
          <div className="ws-empty-state" role="alert">
            <p>{error}</p>
          </div>
        )}
        {!profile && !error && (
          <div className="ws-empty-state" role="status">
            <p>Loading your profile…</p>
          </div>
        )}

        {profile && (
          <div className="workspace-content-grid" style={{ gridTemplateColumns: "1.15fr 1fr" }}>
            <form
              className="ws-recent-card"
              onSubmit={save}
              style={{ display: "grid", gap: 14 }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, paddingBottom: 12, borderBottom: "1px solid #ebf1ef" }}>
                <span
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #0e8361 0%, #104e3b 100%)",
                    color: "#fff",
                    fontWeight: 800,
                    fontSize: 18,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {(profile.name || "U").slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <strong style={{ display: "block", fontSize: 16 }}>{profile.name}</strong>
                  <span style={{ fontSize: 13.5, color: "#546660" }}>{profile.email}</span>
                </div>
              </div>

              {Object.entries(fields).map(([field, label]) => (
                <label className="hn-field" key={field} style={{ display: "grid", gap: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#21342e" }}>
                    {label}
                  </span>
                  <input
                    value={profile[field] || ""}
                    disabled={saving}
                    required={field !== "experience"}
                    maxLength={120}
                    type={field === "mobile" ? "tel" : "text"}
                    pattern={field === "mobile" ? "[0-9]{10}" : undefined}
                    style={{
                      border: "1px solid #cedcd7",
                      borderRadius: 10,
                      padding: "9px 12px",
                      fontSize: 14.5,
                    }}
                    onChange={(event) => {
                      setSaved(false);
                      setProfile({ ...profile, [field]: event.target.value });
                    }}
                  />
                </label>
              ))}

              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4 }}>
                <button
                  type="submit"
                  className="hn-card-btn-primary"
                  disabled={saving}
                  style={{ padding: "10px 18px" }}
                >
                  {saving ? "Saving…" : "Save profile"}
                </button>
                {saved && (
                  <span role="status" style={{ color: "#0e8361", fontWeight: 600, fontSize: 13.5 }}>
                    ✓ Profile saved
                  </span>
                )}
              </div>
            </form>

            <aside className="ws-recent-card">
              <h2>Skills for Job Matching</h2>
              <p style={{ fontSize: 13.5, color: "#546660", margin: "0 0 14px" }}>
                Selected skills power the match percentage badges on your Discover Jobs feed.
              </p>
              <div className="ws-skill-picker">
                {SKILL_VOCABULARY.slice(0, 16).map((skill) => {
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
              <Link to="/dashboard" className="ws-recent-all-btn">
                Return to Discover Jobs →
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
