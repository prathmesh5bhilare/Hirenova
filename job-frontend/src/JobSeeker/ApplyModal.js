import { Modal } from "react-bootstrap";
import jwtDecode from "jwt-decode";
import ApplicationForm from "./ApplicationForm";
import {
  CompanyAvatar,
  cleanJobTitle,
  computeSkillMatch,
  extractJobSkills,
  formatSalaryRange,
} from "./Job_item";

export default function ApplyModal({ job, onOpen, onClose, publicView, onSignIn, changes }) {
  const token = localStorage.getItem("token");
  let profileSkills = [];
  if (token) {
    try {
      const account = jwtDecode(token);
      const owner = account.userId || account.email || account.userName || "guest";
      const stored = JSON.parse(localStorage.getItem("hn.skills." + owner));
      if (Array.isArray(stored)) profileSkills = stored;
    } catch {
      profileSkills = [];
    }
  }

  const company = job.company || "Employer";
  const title = cleanJobTitle(job.title || "");
  const skills = extractJobSkills(job);
  const match = computeSkillMatch(skills, profileSkills);
  const salary = formatSalaryRange(job);

  return (
    <Modal
      show={onOpen}
      onHide={onClose}
      centered
      scrollable
      size="lg"
      aria-labelledby="job-profile-title"
      contentClassName="hn-detail"
    >
      <Modal.Header closeButton>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <CompanyAvatar company={company} size="lg" />
          <div>
            <p style={{ display: "flex", alignItems: "center", gap: 6, margin: "0 0 2px" }}>
              <span>{company}</span>
              {job.verified !== false && Boolean(job.company) && (
                <i className="bi bi-patch-check-fill hn-verified-icon" aria-label="Verified employer" />
              )}
              {match !== null && (
                <span className="hn-match-chip">{match}% Skill Match</span>
              )}
            </p>
            <Modal.Title id="job-profile-title" style={{ fontWeight: 750, color: "#101c19" }}>
              {title}
            </Modal.Title>
          </div>
        </div>
      </Modal.Header>

      <Modal.Body>
        {!job.applyDirect && (
          <>
            <dl className="hn-facts">
              <div>
                <dt>Location</dt>
                <dd>{[job.location, job.workMode].filter(Boolean).join(" · ") || "Undisclosed"}</dd>
              </div>
              <div>
                <dt>Annual Package</dt>
                <dd>{salary}</dd>
              </div>
              <div>
                <dt>Employment &amp; Experience</dt>
                <dd>
                  {[job.employmentType || "Full-time", job.experienceRange].filter(Boolean).join(" · ")}
                </dd>
              </div>
              <div>
                <dt>Category</dt>
                <dd>{job.category || "Engineering"}</dd>
              </div>
            </dl>

            {skills.length > 0 && (
              <section>
                <h3>Key Skills &amp; Stack</h3>
                <div className="listing-tags" style={{ marginBottom: 0 }}>
                  {skills.map((s) => {
                    const matched = profileSkills.includes(s.toLowerCase());
                    return (
                      <span
                        key={s}
                        style={
                          matched
                            ? {
                                background: "#e6f7f0",
                                borderColor: "#9fd8c1",
                                color: "#0b6b50",
                                fontWeight: 600,
                              }
                            : undefined
                        }
                      >
                        {matched ? "✓ " : ""}
                        {s}
                      </span>
                    );
                  })}
                </div>
              </section>
            )}

            <section>
              <h3>About the role</h3>
              <p className="hn-description">{job.description}</p>
            </section>

            <section>
              <h3>Application window</h3>
              <p>
                {job.startDate} to {job.endDate}
              </p>
            </section>
          </>
        )}

        <section className="hn-apply-area">
          <h3>{job.status ? "Your application" : "Apply for this role"}</h3>
          {job.status ? (
            <p style={{ fontWeight: 600, color: "#0e7a57" }}>{job.status}</p>
          ) : publicView ? (
            <>
              <p>Apply from your job seeker workspace using a PDF résumé.</p>
              <button className="hire-button" onClick={onSignIn}>
                {localStorage.getItem("token") ? "Continue to workspace" : "Sign in to apply"}
              </button>
            </>
          ) : (
            <ApplicationForm job={job} onClose={onClose} changes={changes} />
          )}
        </section>
      </Modal.Body>
    </Modal>
  );
}
