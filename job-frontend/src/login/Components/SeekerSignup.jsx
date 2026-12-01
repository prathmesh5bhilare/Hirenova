import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios from "axios";
import Config from "../../config/api";
import AccountRole, { useAccountRole } from "./AccountRole";
import "./AuthPages.css";

export default function SeekerSignup() {
  const role = useAccountRole(false);
  const [profileStep, setProfileStep] = useState(false);
  const [account, setAccount] = useState({});
  const [profile, setProfile] = useState({});
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    document.title = "Create account | HireNova";
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    if (!profileStep) {
      setAccount(values);
      setProfileStep(true);
      return;
    }
    setBusy(true);
    try {
      const { data } = await axios.post(Config.SERVER_URL + "auth/register", {
        ...account,
        ...values,
        role: role.storedRole,
      });
      if (data?.token) {
        dispatch({ type: "SETAUTHTOKEN", data: data.token });
        navigate("/dashboard", { replace: true });
      } else {
        navigate("/Login?role=" + role.slug, { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.data?.[0]?.msg ||
          err.response?.data?.message ||
          "Could not create your account. Please try again."
      );
      setBusy(false);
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
          <Link className="hn-auth-nav-pill" to={"/Login?role=" + role.slug}>
            Sign in
          </Link>
        </div>
      </header>

      <main className="hn-auth-main">
        <section className="hn-auth-showcase">
          <span className="hn-auth-eyebrow">
            <i className="bi bi-rocket-takeoff" aria-hidden="true" />{" "}
            {role.recruiter ? "Recruiter Onboarding" : "Career Workspace"}
          </span>
          <h2>
            {role.recruiter
              ? "Launch your hiring pipeline in minutes."
              : "Your next role starts here."}
          </h2>
          <p>
            {role.recruiter
              ? "Create your recruiter workspace to post roles, review candidate resumes, and manage shortlists."
              : "Create your HireNova account to unlock personalized job recommendations, skill matching, and live application tracking."}
          </p>

          <div className="hn-auth-highlights">
            <div className="hn-auth-highlight-row">
              <span className="hn-auth-highlight-icon">
                <i className="bi bi-lightning-charge" aria-hidden="true" />
              </span>
              <div>
                <strong>Instant Workspace Access</strong>
                <small>Land directly on your HireNova dashboard right after signup</small>
              </div>
            </div>
            <div className="hn-auth-highlight-row">
              <span className="hn-auth-highlight-icon">
                <i className="bi bi-shield-lock" aria-hidden="true" />
              </span>
              <div>
                <strong>Role-Dedicated Credentials</strong>
                <small>Your credentials stay scoped to your chosen HireNova role</small>
              </div>
            </div>
          </div>
        </section>

        <section className="hn-auth-card" aria-label="Create account">
          <AccountRole
            role={role}
            disabled={busy || profileStep}
            onSwitch={() => setError("")}
          />

          <div className="hn-auth-card-head">
            <span className="hn-auth-role-tag">
              {role.recruiter ? "Recruiter" : "Job Seeker"} · Step {profileStep ? 2 : 1} of 2
            </span>
            <h1>{profileStep ? "Complete your profile" : "Create your account"}</h1>
            <p>
              {profileStep
                ? "Add a few quick details so we can personalize your workspace."
                : role.recruiter
                ? "Set up your recruiter credentials to get started."
                : "Set up your login credentials to get started."}
            </p>
          </div>

          {error && (
            <div className="hn-auth-error" role="alert">
              <i className="bi bi-exclamation-circle-fill" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form className="hn-auth-form" key={String(profileStep)} onSubmit={submit}>
            {!profileStep ? (
              <>
                <label className="hn-field">
                  <span className="hn-field-label">
                    {role.recruiter ? "Recruiter full name" : "Full name"}
                  </span>
                  <input
                    name="name"
                    placeholder="e.g. Prathamesh Bhilare"
                    autoComplete="name"
                    required
                    minLength={4}
                    maxLength={25}
                    defaultValue={account.name}
                  />
                </label>

                <label className="hn-field">
                  <span className="hn-field-label">
                    {role.recruiter ? "Work email" : "Email address"}
                  </span>
                  <input
                    type="email"
                    name="email"
                    placeholder={role.recruiter ? "you@company.com" : "you@example.com"}
                    autoComplete="email"
                    required
                    defaultValue={account.email}
                  />
                </label>

                <label className="hn-field">
                  <span className="hn-field-label">Password (6–12 characters)</span>
                  <div className="hn-pw-wrap">
                    <input
                      type={visible ? "text" : "password"}
                      name="password"
                      placeholder="Create a password"
                      autoComplete="new-password"
                      minLength={6}
                      maxLength={12}
                      required
                      defaultValue={account.password}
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
              </>
            ) : (
              <>
                <div className="hn-field-grid-2">
                  <label className="hn-field">
                    <span className="hn-field-label">Mobile number</span>
                    <input
                      name="mobile"
                      type="tel"
                      placeholder="10-digit number"
                      autoComplete="tel-national"
                      pattern="[1-9][0-9]{9}"
                      title="Enter a 10-digit mobile number starting with 1–9"
                      defaultValue={profile.mobile}
                      required
                    />
                  </label>

                  <label className="hn-field">
                    <span className="hn-field-label">Age</span>
                    <input
                      name="age"
                      type="number"
                      min="18"
                      max="60"
                      placeholder="18–60"
                      defaultValue={profile.age}
                      required
                    />
                  </label>
                </div>

                <label className="hn-field">
                  <span className="hn-field-label">Gender</span>
                  <select name="gender" required defaultValue={profile.gender || ""}>
                    <option value="">Select gender</option>
                    {["Female", "Male", "Other", "Prefer not to say"].map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="hn-field-grid-2">
                  <label className="hn-field">
                    <span className="hn-field-label">Highest qualification</span>
                    <select
                      name="qualification"
                      required
                      defaultValue={profile.qualification || ""}
                    >
                      <option value="">Select</option>
                      {["High School", "Diploma", "Graduate", "Post Graduate"].map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="hn-field">
                    <span className="hn-field-label">Experience (optional)</span>
                    <select name="experience" defaultValue={profile.experience || ""}>
                      <option value="">Select</option>
                      {["0-2", "3-7", "7-10", "10-50"].map((v) => (
                        <option key={v} value={v}>
                          {v} years
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </>
            )}

            <div className="hn-auth-actions-row">
              {profileStep && (
                <button
                  type="button"
                  className="hn-auth-back-btn"
                  disabled={busy}
                  onClick={(e) => {
                    setProfile(Object.fromEntries(new FormData(e.currentTarget.form)));
                    setProfileStep(false);
                    setError("");
                  }}
                >
                  Back
                </button>
              )}
              <button className="hn-auth-submit" disabled={busy}>
                {busy
                  ? "Creating account…"
                  : profileStep
                  ? "Create account & continue"
                  : "Continue"}
              </button>
            </div>
          </form>

          <div className="hn-auth-footer">
            <span>Already have an account?</span>
            <Link to={"/Login?role=" + role.slug}>Sign in →</Link>
          </div>
        </section>
      </main>
    </div>
  );
}
