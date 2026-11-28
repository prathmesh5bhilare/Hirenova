import { Modal } from "react-bootstrap";
import ApplicationForm from "./ApplicationForm";

export default function ApplyModal({job, onOpen, onClose, publicView, onSignIn, changes}) {
  return <Modal show={onOpen} onHide={onClose} centered scrollable size="lg" aria-labelledby="job-profile-title" contentClassName="hn-detail">
    <Modal.Header closeButton><div><p>{job.company || "Employer"}</p>
      <Modal.Title id="job-profile-title">{job.title}</Modal.Title></div></Modal.Header>
    <Modal.Body>
      <dl className="hn-facts">
        <div><dt>Location</dt><dd>{job.location || "Undisclosed"}</dd></div>
        <div><dt>Annual package</dt><dd>{job.packageLpa != null ? "₹" + job.packageLpa + " lakh" : "Undisclosed"}</dd></div>
        <div><dt>Category</dt><dd>{job.category}</dd></div>
      </dl>
      <section><h3>About the role</h3><p className="hn-description">{job.description}</p></section>
      <section><h3>Application window</h3><p>{job.startDate} to {job.endDate}</p></section>
      <section className="hn-apply-area"><h3>{job.status ? "Your application" : "Apply for this role"}</h3>
        {job.status ? <p>{job.status}</p> : publicView
          ? <><p>Apply from your job seeker workspace using a PDF résumé.</p><button className="hire-button" onClick={onSignIn}>{localStorage.getItem("token") ? "Continue to workspace" : "Sign in to apply"}</button></>
          : <ApplicationForm job={job} onClose={onClose} changes={changes} />}
      </section>
    </Modal.Body>
  </Modal>;
}