import { useEffect, useRef, useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios from "axios";
import jwtDecode from "jwt-decode";
import { toast } from "react-toastify";
import Config from "../../config/api";
import "./Navigation.css";

const links = {
  User: [
    ["/dashboard", "Discover Jobs", "compass"],
    ["/companies", "Companies", "buildings"],
    ["/appliedJobs", "My Workspace", "kanban"],
    ["/salaries", "Salaries", "currency-rupee"],
    ["/resources", "Resources", "journal-richtext"],
  ],
  "Job Provider": [
    ["/dashboard", "Overview", "house"],
    ["/manage-jobs", "My Jobs", "briefcase"],
    ["/manage-applicants", "Applicants", "people"],
    ["/provider-report", "Reports", "bar-chart"],
  ],
  Admin: [
    ["/dashboard", "Overview", "house"],
    ["/manage-users", "Users", "people"],
    ["/admin-companies", "Companies", "buildings"],
    ["/manage-jobs", "Approvals", "shield-check"],
    ["/reports", "Reports", "bar-chart"],
  ],
};

function HireNovaLogoMark() {
  return (
    <span className="hn-brand-mark" aria-hidden="true">
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path
          d="M4 21L9.5 6H14L10.4 15.5H16.2L19.8 6H24.2L18.7 21H14.2L15.8 16.8H9.9L8.3 21H4Z"
          fill="#0E8361"
        />
        <path
          d="M17.2 6H24.2L22.5 10.6H15.5L17.2 6Z"
          fill="#35B88F"
        />
      </svg>
    </span>
  );
}

export default function Navigation() {
  const token = localStorage.getItem("token");
  let account = { userName: "Guest", role: "User" };
  if (token) {
    try {
      account = jwtDecode(token);
    } catch {
      account = { userName: "Guest", role: "User" };
    }
  }

  const firstName = account.userName?.trim().split(/\s+/)[0] || "Account";
  const initials = (account.userName || "HN")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [openMenu, setOpenMenu] = useState(null); // "notifications" | "messages" | "account" | null
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(1);
  const [recruiterPrompt, setRecruiterPrompt] = useState(false);
  const [inviteModal, setInviteModal] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [inviteErr, setInviteErr] = useState("");
  const navRef = useRef(null);

  useEffect(() => {
    const closeOnOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    const closeOnEsc = (e) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
        setRecruiterPrompt(false);
        setInviteModal(false);
      }
    };
    document.addEventListener("mousedown", closeOnOutside);
    document.addEventListener("keydown", closeOnEsc);
    return () => {
      document.removeEventListener("mousedown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEsc);
    };
  }, []);

  const roleLinks = links[account.role] || links.User;
  const isSeeker = account.role === "User";
  const isAdmin = account.role === "Admin";

  function handleSignOut() {
    setOpenMenu(null);
    setMobileOpen(false);
    dispatch({ type: "CLEARAUTHTOKEN" });
    navigate("/");
  }

  function handlePostJob() {
    setOpenMenu(null);
    setMobileOpen(false);
    if (account.role === "Job Provider") {
      navigate("/manage-jobs?new=1");
      return;
    }
    if (isAdmin) {
      setInviteErr("");
      setInviteModal(true);
      return;
    }
    setRecruiterPrompt(true);
  }

  async function submitAdminInvite(e) {
    e.preventDefault();
    if (inviting) return;
    const form = new FormData(e.currentTarget);
    setInviting(true);
    setInviteErr("");
    try {
      await axios.post(
        Config.SERVER_URL + "admin/add-user",
        {
          name: form.get("name").trim(),
          email: form.get("email").trim(),
          password: form.get("password"),
          mobile: form.get("mobile").trim(),
          age: Number(form.get("age")),
          gender: "Prefer not to say",
          qualification: "Graduate",
          experience: "3-7",
          role: "Admin",
        },
        { headers: { Authorization: "Bearer " + token } }
      );
      toast.success("Administrator invited & created!");
      setInviteModal(false);
    } catch (err) {
      setInviteErr(
        err.response?.data?.data?.[0]?.msg ||
          err.response?.data?.message ||
          "Could not invite administrator."
      );
    } finally {
      setInviting(false);
    }
  }

  return (
    <>
      <header className="hn-topnav" ref={navRef}>
        <div className="hn-topnav-inner">
          <div className="hn-topnav-left">
            <Link className="hn-brand-link" to="/dashboard" onClick={() => setMobileOpen(false)}>
              <img src="/hirenova-wordmark.png" alt="HireNova" width="144" height="40" style={{display:"block",width:"clamp(104px, 12vw, 144px)",height:"auto",objectFit:"contain",background:"white",borderRadius:4}} />
            </Link>
            <span className={"hn-interactive-pill" + (isAdmin ? " admin" : "")}>
              {account.role === "Job Provider"
                ? "Recruiter"
                : isAdmin
                ? "Admin"
                : "Interactive"}
            </span>
          </div>

          <nav className="hn-topnav-links" aria-label="Workspace navigation">
            {roleLinks.map(([path, label]) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  "hn-topnav-link" + (isActive ? " active" : "")
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="hn-topnav-right">
            {/* Notifications */}
            <div className="hn-icon-btn-wrap">
              <button
                type="button"
                className="hn-icon-btn"
                aria-label="Notifications"
                aria-expanded={openMenu === "notifications"}
                onClick={() =>
                  setOpenMenu(openMenu === "notifications" ? null : "notifications")
                }
              >
                <i className="bi bi-bell" />
                {unreadCount > 0 && (
                  <span className="hn-badge-dot">{unreadCount}</span>
                )}
              </button>

              {openMenu === "notifications" && (
                <div className="hn-nav-popover" role="dialog" aria-label="Notifications">
                  <div className="hn-popover-head">
                    <strong>Notifications</strong>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        className="hn-popover-clear"
                        onClick={() => setUnreadCount(0)}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="hn-popover-list">
                    <Link
                      className="hn-popover-item"
                      to={isSeeker ? "/appliedJobs" : "/dashboard"}
                      onClick={() => {
                        setUnreadCount(0);
                        setOpenMenu(null);
                      }}
                    >
                      <b>Application tracker live</b>
                      <span>
                        Check real-time recruiter updates, shortlists, and upcoming steps in your workspace.
                      </span>
                      <small>{isSeeker ? "Open My Workspace →" : "Open Dashboard →"}</small>
                    </Link>
                    <Link
                      className="hn-popover-item"
                      to={isSeeker ? "/profile" : "/manage-jobs"}
                      onClick={() => setOpenMenu(null)}
                    >
                      <b>Skill match engine ready</b>
                      <span>
                        Keep your skills updated to unlock higher precision role matching on HireNova.
                      </span>
                      <small>{isSeeker ? "Update skills →" : "Manage postings →"}</small>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Messages / Activity */}
            <div className="hn-icon-btn-wrap">
              <button
                type="button"
                className="hn-icon-btn"
                aria-label="Workspace updates"
                aria-expanded={openMenu === "messages"}
                onClick={() =>
                  setOpenMenu(openMenu === "messages" ? null : "messages")
                }
              >
                <i className="bi bi-chat-left-text" />
              </button>

              {openMenu === "messages" && (
                <div className="hn-nav-popover" role="dialog" aria-label="Recruiter activity">
                  <div className="hn-popover-head">
                    <strong>Hiring Activity</strong>
                  </div>
                  <div className="hn-popover-list">
                    <Link
                      className="hn-popover-item"
                      to={isSeeker ? "/appliedJobs" : "/manage-applicants"}
                      onClick={() => setOpenMenu(null)}
                    >
                      <b>{isSeeker ? "Track your active applications" : "Review applicant pipeline"}</b>
                      <span>
                        {isSeeker
                          ? "View resume submission statuses, interview stages, and saved roles."
                          : "Download submitted PDF resumes and update candidate shortlist statuses."}
                      </span>
                      <small>{isSeeker ? "View applications →" : "Review applicants →"}</small>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Account dropdown */}
            <div className="hn-icon-btn-wrap">
              <button
                type="button"
                className="hn-user-menu-btn"
                aria-label="Account menu"
                aria-expanded={openMenu === "account"}
                onClick={() =>
                  setOpenMenu(openMenu === "account" ? null : "account")
                }
              >
                <span className="hn-user-avatar">{initials}</span>
                <span className="hn-user-name-text">{firstName}</span>
                <i className="bi bi-chevron-down hn-user-chevron" />
              </button>

              {openMenu === "account" && (
                <div className="hn-nav-popover hn-nav-popover-sm" role="menu">
                  <div className="hn-account-head">
                    <strong>{account.userName}</strong>
                    <span>{account.role === "User" ? "Job Seeker" : account.role}</span>
                  </div>
                  {isSeeker && (
                    <>
                      <Link
                        className="hn-account-action"
                        to="/profile"
                        onClick={() => setOpenMenu(null)}
                      >
                        <i className="bi bi-person" /> My Profile
                      </Link>
                      <Link
                        className="hn-account-action"
                        to="/appliedJobs"
                        onClick={() => setOpenMenu(null)}
                      >
                        <i className="bi bi-kanban" /> My Workspace
                      </Link>
                    </>
                  )}
                  <Link
                    className="hn-account-action"
                    to="/change-password"
                    onClick={() => setOpenMenu(null)}
                  >
                    <i className="bi bi-shield-lock" /> Change Password
                  </Link>
                  <button
                    type="button"
                    className="hn-account-action hn-account-signout"
                    onClick={handleSignOut}
                  >
                    <i className="bi bi-box-arrow-right" /> Sign out
                  </button>
                </div>
              )}
            </div>

            {/* Post a Job / Invite Admin CTA */}
            <button
              type="button"
              className="hn-post-job-btn"
              onClick={handlePostJob}
            >
              {isAdmin
                ? "+ Invite Admin"
                : account.role === "Job Provider"
                ? "+ Post a Job"
                : "Post a Job"}
            </button>

            <button
              type="button"
              className="hn-mobile-toggle"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <i className={mobileOpen ? "bi bi-x-lg" : "bi bi-list"} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <div className={"hn-mobile-drawer" + (mobileOpen ? " open" : "")}>
        {roleLinks.map(([path, label, icon]) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => (isActive ? "active" : "")}
            onClick={() => setMobileOpen(false)}
          >
            <i className={"bi bi-" + icon} />
            <span>{label}</span>
          </NavLink>
        ))}
        {isSeeker && (
          <NavLink
            to="/profile"
            className={({ isActive }) => (isActive ? "active" : "")}
            onClick={() => setMobileOpen(false)}
          >
            <i className="bi bi-person" />
            <span>My Profile</span>
          </NavLink>
        )}
        <button type="button" onClick={handlePostJob}>
          <i className="bi bi-plus-circle" />
          <span>{isAdmin ? "Invite Admin" : "Post a Job"}</span>
        </button>
      </div>

      {/* Invite Admin Modal */}
      {inviteModal && (
        <div
          className="hn-recruiter-modal-backdrop"
          onClick={() => setInviteModal(false)}
        >
          <div
            className="hn-recruiter-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="hn-invite-admin-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="hn-invite-admin-title">Invite Administrator</h3>
            <p>
              Create dedicated administrator credentials for the HireNova Governance
              console.
            </p>
            {inviteErr && (
              <p style={{ color: "#b42318", fontWeight: 600 }} role="alert">
                {inviteErr}
              </p>
            )}
            <form onSubmit={submitAdminInvite} style={{ display: "grid", gap: 10 }}>
              <input
                name="name"
                placeholder="Full name"
                required
                minLength={4}
                style={{ padding: "9px 12px", borderRadius: 9, border: "1px solid #cedcd7" }}
              />
              <input
                name="email"
                type="email"
                placeholder="Admin email address"
                required
                style={{ padding: "9px 12px", borderRadius: 9, border: "1px solid #cedcd7" }}
              />
              <input
                name="password"
                type="password"
                placeholder="Temporary password (6–12 chars)"
                required
                minLength={6}
                maxLength={12}
                style={{ padding: "9px 12px", borderRadius: 9, border: "1px solid #cedcd7" }}
              />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <input
                  name="mobile"
                  type="tel"
                  pattern="[1-9][0-9]{9}"
                  placeholder="10-digit mobile"
                  required
                  style={{ padding: "9px 12px", borderRadius: 9, border: "1px solid #cedcd7" }}
                />
                <input
                  name="age"
                  type="number"
                  min={18}
                  max={60}
                  defaultValue={28}
                  required
                  style={{ padding: "9px 12px", borderRadius: 9, border: "1px solid #cedcd7" }}
                />
              </div>
              <div className="hn-recruiter-modal-actions" style={{ marginTop: 6 }}>
                <button type="submit" className="hn-btn-primary" disabled={inviting}>
                  {inviting ? "Creating…" : "Create Admin"}
                </button>
                <button
                  type="button"
                  className="hn-btn-secondary"
                  onClick={() => setInviteModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Recruiter switch prompt when Seeker clicks Post a Job */}
      {recruiterPrompt && (
        <div
          className="hn-recruiter-modal-backdrop"
          onClick={() => setRecruiterPrompt(false)}
        >
          <div
            className="hn-recruiter-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="hn-post-job-dialog-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="hn-post-job-dialog-title">Hiring with HireNova?</h3>
            <p>
              You are currently signed in as a <strong>Job Seeker</strong>. Switch to a
              Recruiter workspace to publish openings, review candidate PDFs, and manage
              your shortlist.
            </p>
            <div className="hn-recruiter-modal-actions">
              <button
                type="button"
                className="hn-btn-primary"
                onClick={() => {
                  setRecruiterPrompt(false);
                  dispatch({ type: "CLEARAUTHTOKEN" });
                  navigate("/Register?role=recruiter");
                }}
              >
                Create Recruiter Account
              </button>
              <button
                type="button"
                className="hn-btn-secondary"
                onClick={() => {
                  setRecruiterPrompt(false);
                  dispatch({ type: "CLEARAUTHTOKEN" });
                  navigate("/Login?role=recruiter");
                }}
              >
                Sign in as Recruiter
              </button>
              <button
                type="button"
                className="hn-btn-secondary"
                onClick={() => setRecruiterPrompt(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
