import { Link } from "react-router-dom";

const groups = [
  {
    title: "Explore",
    links: [["Find jobs", "/jobs"], ["Employers", "/#companies"], ["How it works", "/#process"]],
  },
  {
    title: "Hire",
    links: [
      ["Recruiter tools", "/#recruiters"],
      ["Post a job", "/Login?role=recruiter&task=jobs"],
      ["Create a recruiter account", "/Register?role=recruiter"],
    ],
  },
  {
    title: "Account",
    links: [["Sign in", "/Login"], ["Create an account", "/Register"], ["Reset password", "/Reset"]],
  },
];

export default function SiteFooter() {
  return (
    <footer className="hn-site-footer">
      <div className="hn-footer-inner">
        <div className="hn-footer-grid">
          <div className="hn-footer-brand">
            <Link to="/" aria-label="HireNova home">
              <img className="hn-brand-image" src="/hirenova-brand.png" alt="HireNova" />
            </Link>
            <p>Find your next role or build your next team.</p>
            <Link className="hn-footer-cta" to="/jobs">Browse jobs <span aria-hidden="true">→</span></Link>
          </div>
          {groups.map(({ title, links }) => (
            <nav key={title} aria-label={title + " links"}>
              <h2>{title}</h2>
              <ul>
                {links.map(([label, url]) => (
                  <li key={url}>{url.includes("#") ? <a href={url}>{label}</a> : <Link to={url}>{label}</Link>}</li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="hn-footer-copyright">© {new Date().getFullYear()} HireNova</p>
      </div>
    </footer>
  );
}
