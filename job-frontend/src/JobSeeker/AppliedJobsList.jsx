import ApplyModal from "./ApplyModal";
import { useEffect, useState } from "react";
import axios from "axios";
import Jobitem from "./Job_item";
import Config from "../config/api";

export default function AppliedJobs() {
  const [selected, setSelected] = useState(null);
  const [jobs, setJobs] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    axios.get(Config.SERVER_URL + "user/jobsApplied", {
      signal: controller.signal,
      headers: { Authorization: "Bearer " + localStorage.getItem("token") },
    }).then(({ data }) => setJobs(data.jobsApplied || [])).catch(() => {
      if (!controller.signal.aborted) setError("Could not load your applications. Refresh to try again.");
    });
    return () => controller.abort();
  }, []);

  const visible = jobs?.filter((job) =>
    (job.status || "").startsWith(status) &&
    job.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <section className="hire-jobs" aria-label="Application tracking">
      <div className="hire-filters">
        <label>Search applications<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <label>Status<select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option>Applied</option>
          <option>Shortlisted</option>
          <option>Rejected</option>
        </select></label>
      </div>
      {error && <p role="alert">{error}</p>}
      {!jobs && !error && <p role="status">Loading applications…</p>}
      {visible && <p role="status">{visible.length ? visible.length + " matching applications" : "No matching applications."}</p>}
      <div className="hire-job-grid">
        {visible?.map((job) => <Jobitem key={job._id} item={job} jobApply={setSelected} />)}
      </div>
      {selected && <ApplyModal job={selected} onOpen onClose={() => setSelected(null)} />}
    </section>
  );
}
