import { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Config from "../../config/api";
import AccountRole, { useAccountRole } from "./AccountRole";
import "./AuthPages.css";

const ROLE_COPY = {
  seeker: {
    badge: "Job Seeker Workspace",
    title: "Sign in as Job Seeker",
    subtitle: "Discover matched roles, save openings, and track every application.",
    emailLabel: "Personal email address",
    emailPlaceholder: "you@example.com",
    heroHeadline: "Find work worth applying for.",
    heroDesc:
      "Compare verified roles, skill match percentages, and live salary bands in one interactive career workspace.",
    highlights: [
      ["bi-compass", "Personalized Job Feed", "Real-time skill match scores across open roles"],
      ["bi-kanban", "Application Pipeline", "Track review, shortlist, and interview stages live"],
      ["bi-bookmark-check", "Instant One-Click Apply", "Save favorites and submit PDF resumes seamlessly"],
    ],
  },
  recruiter: {
    badge: "Recruiter Workspace",
    title: "Sign in as Recruiter",
    subtitle: "Publish openings, review candidate PDFs, and manage your shortlist.",
    emailLabel: "Recruiter work email",
    emailPlaceholder: "recruiter@company.com",
    heroHeadline: "Build the team behind your next idea.",
    heroDesc:
      "Manage job postings, filter applicants, download resumes, and move top talent into your shortlist.",
    highlights: [
      ["bi-briefcase", "Structured Job Postings", "Publish compensation ranges, skills, and deadlines"],
      ["bi-people", "Applicant Shortlisting", "Review resumes and update candidate statuses in real time"],
      ["bi-bar-chart-line", "Hiring Analytics", "Monitor applicant flow across every active opening"],
    ],
  },
  admin: {
    badge: "Admin Console",
    title: "Sign in as Administrator",
    subtitle: "Authorized administrator credentials are required to access platform controls.",
    emailLabel: "Administrator email",
    emailPlaceholder: "admin@hirenova.io",
    heroHeadline: "Govern your hiring ecosystem.",
    heroDesc:
      "Oversee user accounts, audit job listings, and monitor platform-wide hiring activity from one control plane.",
    highlights: [
      ["bi-shield-check", "Role-Isolated Access", "Strict credential verification per workspace role"],
      ["bi-speedometer2", "Platform Telemetry", "Live totals across candidates, recruiters, and jobs"],
      ["bi-sliders", "Directory Governance", "Manage accounts and listings with full audit visibility"],
    ],
  },
};

export default function Login() {
  const role = useAccountRole(true);
  const [visible, setVisible] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const recruiterTasks = new Map([
    ["jobs", "/manage-jobs"],
    ["applicants", "/manage-applicants"],
    ["reports", "/provider-report"],
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Sign in | HireNova";
  }, []);

  const copy = ROLE_COPY[role.slug] || ROLE_COPY.seeker;

  async function signIn(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setSubmitting(true);
    try {
      const { data } = await axios.post(Config.SERVER_URL + "auth/login", {
        accountRole: role.storedRole,
        email: form.get("email").trim(),
        password: form.get("password"),
      });
      dispatch({ type: "SETAUTHTOKEN", data: data.token });
      navigate(
        (role.recruiter && recruiterTasks.get(params.get("task"))) || "/dashboard",
        { replace: true }
      );
    } catch (err) {
      const status = err.response?.status;
      setError(
        status === 403
          ? err.response?.data?.message ||
              "These credentials do not match the selected role. Switch role tab and try again."
          : status === 401 || status === 422
          ? "Invalid email or password for this workspace."
          : "Could not sign in. Check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="hn-auth-page">
      <header className="hn-auth-topbar">
        <Link className="hn-auth-brand" to="/"><img src="/hirenova-wordmark.png" alt="HireNova" width="144" height="40" style={{display:"block",width:"clamp(104px, 12vw, 144px)",height:"auto",objectFit:"contain",background:"white",borderRadius:4}} />
        </Link>
        <div className="hn-auth-nav-actions">
          <Link className="hn-auth-nav-link" to="/jobs">
            Explore Jobs
          </Link>
          {!role.admin && (
            <Link className="hn-auth-nav-pill" to={"/Register?role=" + role.slug}>
              Create account
            </Link>
          )}
        </div>
      </header>

      <main className="hn-auth-main">
        <section className="hn-auth-showcase">
          <span className="hn-auth-eyebrow">
            <i className="bi bi-stars" aria-hidden="true" /> Unified HireNova Access
          </span>
          <h2>{copy.heroHeadline}</h2>
          <p>{copy.heroDesc}</p>

          <div className="hn-auth-highlights">
            {copy.highlights.map(([icon, heading, text]) => (
              <div className="hn-auth-highlight-row" key={heading}>
                <span className="hn-auth-highlight-icon">
                  <i className={"bi " + icon} aria-hidden="true" />
                </span>
                <div>
                  <strong>{heading}</strong>
                  <small>{text}</small>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="hn-auth-card" aria-label="Sign in form">
          <AccountRole
            role={role}
            disabled={submitting}
            onSwitch={() => setError("")}
          />

          <div className="hn-auth-card-head">
            <span className="hn-auth-role-tag">{copy.badge}</span>
            <h1>{copy.title}</h1>
            <p>{copy.subtitle}</p>
          </div>

          {error && (
            <div className="hn-auth-error" role="alert">
              <i className="bi bi-exclamation-circle-fill" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form className="hn-auth-form" onSubmit={signIn}>
            <label className="hn-field">
              <span className="hn-field-label">{copy.emailLabel}</span>
              <input
                type="email"
                name="email"
                placeholder={copy.emailPlaceholder}
                autoComplete="email"
                required
              />
            </label>

            <label className="hn-field">
              <span className="hn-field-label">Password</span>
              <div className="hn-pw-wrap">
                <input
                  type={visible ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="hn-pw-toggle"
                  aria-label={visible ? "Hide password" : "Show password"}
                  aria-pressed={visible}
                  onClick={() => setVisible(!visible)}
                >
                  <i className={"bi " + (visible ? "bi-eye-slash" : "bi-eye")} />
                </button>
              </div>
            </label>

            <button className="hn-auth-submit" disabled={submitting}>
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="hn-role-restriction-note">
            <i className="bi bi-lock-fill" aria-hidden="true" />
            <span>
              Role-verified sign in: only credentials registered as{" "}
              <strong>{copy.badge.replace(" Workspace", "").replace(" Console", "")}</strong>{" "}
              can access this portal.
            </span>
          </div>

          <div className="hn-auth-footer">
            <Link to={"/Reset?role=" + role.slug}>Forgot password?</Link>
            {!role.admin ? (
              <span>
                New to HireNova?{" "}
                <Link to={"/Register?role=" + role.slug}>Create an account →</Link>
              </span>
            ) : (
              <span>Restricted administrator portal</span>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
