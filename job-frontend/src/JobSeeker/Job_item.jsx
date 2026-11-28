import { employers } from "./employers";
import "./HireNovaSeeker.css";

/* colour palette for letter avatars */
const PALETTE = [
  { bg: "#fce4ec", color: "#c62828" },
  { bg: "#e3f2fd", color: "#1565c0" },
  { bg: "#e8f5e9", color: "#2e7d32" },
  { bg: "#fff3e0", color: "#e65100" },
  { bg: "#f3e5f5", color: "#6a1b9a" },
  { bg: "#e0f7fa", color: "#00695c" },
  { bg: "#fce4ec", color: "#ad1457" },
  { bg: "#e8eaf6", color: "#283593" },
];

function avatarStyle(name = "") {
  const idx = (name.charCodeAt(0) || 0) % PALETTE.length;
  return PALETTE[idx];
}

export default function Jobitem({ item, jobApply }) {
  const [role, city] = (item.title || "").split(/ - (?=[^-]+$)/);
  const location = item.location || city;
  const company = item.company || "";
  const letter = (company || role || "J").charAt(0).toUpperCase();
  const style = avatarStyle(letter);
  const brand = employers.find(entry => entry.name.toLowerCase() === company.toLowerCase());
  const Logo = brand?.Icon;
  const posted = new Date(item.createdAt);
  const tags = [item.category, item.workMode].filter(Boolean);

  return (
    <article className="hn-job-card hn-compact-card" onClick={() => jobApply(item)}>
      <div className="hn-card-top">
        <span className="hn-company-avatar" style={{ background: style.bg, color: style.color }} aria-hidden="true">{Logo ? <Logo color={brand.color} size={30} /> : letter}</span>
        <div>
          <h3 className="hn-job-title">{role}</h3>
          <p className="hn-job-meta">{[company, location, item.demoEmployer && "Demo opening"].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      <div className="hn-card-details">
        {tags.map(tag => <span key={tag} className="hn-board-tag">{tag}</span>)}
        {item.createdAt && Number.isFinite(posted.getTime()) && (
          <small>Posted {posted.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</small>
        )}
      </div>
      <div className="hn-card-bottom">
        <span className="hn-salary">{item.packageLpa != null ? "₹" + item.packageLpa + " LPA" : "Salary undisclosed"}</span>
        {item.status ? (
          <span
            className={`hn-status-badge ${
              item.status === "Shortlisted" ? "hn-shortlisted" : "hn-applied"
            }`}
          >
            {item.status === "Shortlisted" ? (
              <>Shortlisted <i className="bi bi-heart-fill"></i></>
            ) : (
              item.status
            )}
          </span>
        ) : (
          <button
            className="hn-view-btn"
            onClick={(e) => { e.stopPropagation(); jobApply(item); }}
          >
            View job <i className="bi bi-arrow-right"></i>
          </button>
        )}
      </div>
    </article>
  );
}
