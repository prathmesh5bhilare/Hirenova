import { NavLink, Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import jwtDecode from "jwt-decode";

const links = {
  User: [["/dashboard","briefcase","Find jobs"],["/appliedJobs","folder","Applications"],["/profile","person","My profile"]],
  "Job Provider": [["/dashboard","house","Overview"],["/manage-jobs","briefcase","My jobs"],["/manage-applicants","people","Applicants"],["/provider-report","bar-chart","Reports"]],
  Admin: [["/dashboard","house","Overview"],["/manage-users","people","Users"],["/manage-jobs","briefcase","Jobs"],["/reports","bar-chart","Reports"]]
};

export default function Navigation() {
  const account = jwtDecode(localStorage.getItem("token"));
  const dispatch = useDispatch();
  const navigate = useNavigate();
  return <nav className="nova-nav" aria-label="Workspace navigation">
    <Link className="nova-wordmark nova-brand-lockup" to="/dashboard">
      <span className="nova-brand-art">
        <img src="/hirenova-brand.png" alt="HireNova" />
      </span>
      <span className="nova-brand-tagline">Tech Recruitment Redefined</span>
    </Link>
    <div className="nova-links">{links[account.role]?.map(([path, icon, label]) =>
      <NavLink key={path} to={path}><i aria-hidden="true" className={"bi bi-" + icon} />{label}</NavLink>)}</div>
    <details className="nova-account"><summary aria-label="Account menu">{(account.userName || "Me").slice(0,1).toUpperCase()}</summary>
      <div><strong>{account.userName}</strong><Link to="/change-password">Change password</Link>
      <button onClick={() => {dispatch({type:"CLEARAUTHTOKEN"}); navigate("/");}}>Sign out</button></div>
    </details>
  </nav>;
}
