import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAccountRole } from "./AccountRole";
import "./AuthPages.css";

export default function ForgotPassword() {
  const { slug } = useAccountRole(true);

  useEffect(() => {
    document.title = "Account recovery | HireNova";
  }, []);

  return (
    <div className="hn-auth-page">
      <header className="hn-auth-topbar">
        <Link className="hn-auth-brand" to="/"><img src="/hirenova-wordmark.png" alt="HireNova" width="144" height="40" style={{display:"block",width:"clamp(104px, 12vw, 144px)",height:"auto",objectFit:"contain",background:"white",borderRadius:4}} />
        </Link>
        <div className="hn-auth-nav-actions">
          <Link className="hn-auth-nav-link" to="/jobs">
            Explore Jobs
          </Link>
          <Link className="hn-auth-nav-pill" to={"/Login?role=" + slug}>
            Back to sign in
          </Link>
        </div>
      </header>

      <main className="hn-auth-main">
        <section className="hn-auth-showcase">
          <span className="hn-auth-eyebrow">
            <i className="bi bi-life-preserver" aria-hidden="true" /> Account Recovery
          </span>
          <h2>Need help getting back into HireNova?</h2>
          <p>
            For security, password resets for this installation are handled by your
            HireNova workspace administrator.
          </p>
        </section>

        <section className="hn-auth-card" aria-labelledby="password-help-title">
          <div className="hn-auth-card-head">
            <span className="hn-auth-role-tag">Support</span>
            <h1 id="password-help-title">Forgot your password?</h1>
            <p>
              Self-service email reset is disabled on this environment. Contact your
              administrator or return to the unified sign-in page.
            </p>
          </div>
          <Link
            className="hn-auth-submit"
            style={{ display: "block", textAlign: "center", textDecoration: "none" }}
            to={"/Login?role=" + slug}
          >
            Return to sign in
          </Link>
        </section>
      </main>
    </div>
  );
}
