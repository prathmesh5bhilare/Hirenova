import AccountRole, { useAccountRole } from "./AccountRole";
import { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Config from "../../config/api";

export default function Login() {
  const role = useAccountRole(true);
  const [visible, setVisible] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const recruiterTasks = new Map([["jobs","/manage-jobs"],["applicants","/manage-applicants"],["reports","/provider-report"]]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Sign in | HireNova";
  }, []);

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
      navigate((role.recruiter && recruiterTasks.get(params.get("task"))) || "/dashboard", { replace: true });
    } catch (err) {
      const status = err.response?.status;
      setError(status === 403 ? "This account belongs to the other workspace. Switch account type and try again." : status === 401 || status === 422
        ? "Check your email and password, then try again."
        : "Could not sign in. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="hn-auth-scene">
      <div className="hn-public-nav">
      <Link className="hire-brand" to="/"><img className="hn-brand-image" src="/hirenova-brand.png" alt="HireNova" /></Link>
      <Link to="/jobs">Explore jobs →</Link></div>
      <div className="hn-auth-columns">
        <section className="hn-auth-intro"><h2>{role.admin ? "Manage your hiring platform." : role.recruiter ? "Build the team behind your next idea." : "Find work worth applying for."}</h2>
        <p>{role.admin ? "Review platform activity and manage accounts and listings." : role.recruiter ? "Publish a role, review résumés and manage your shortlist in one workspace." : "Compare roles, locations and annual packages. Sign in when you find the right opening."}</p>
        <Link to="/jobs">Browse the job board →</Link></section>
      <form className="hire-job-card hire-profile" onSubmit={signIn}>
        <AccountRole role={role} disabled={submitting} />
        <h1>{role.admin ? "Admin sign in" : role.recruiter ? "Recruiter sign in" : "Job seeker sign in"}</h1>
        <p>{role.admin ? "Use your administrator account to continue." : role.recruiter ? "Manage your openings and review applicants." : "Find your next role and track your applications."}</p>
        {error && <p role="alert">{error}</p>}
        <label>{role.recruiter ? "Work email" : "Email address"}<input type="email" name="email" autoComplete="email" required /></label>
        <label>Password<input type={visible ? "text" : "password"} name="password" autoComplete="current-password" required /></label>
        <button className="hn-text" type="button" aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? "Hide password" : "Show password"}</button>
        <button className="hire-button" disabled={submitting}>{submitting ? "Signing in…" : "Sign in"}</button>
        <Link to="/Reset">Forgot password?</Link>
        {!role.admin && <Link to={"/Register?role=" + role.slug}>Create an account</Link>}
      </form></div>
    </main>
  );
}
