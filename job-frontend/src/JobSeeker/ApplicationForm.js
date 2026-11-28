import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Config from "../config/api";

toast.configure();
export default function ApplicationForm({ job, changes, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const file = data.get("resume");
    if (!file || !file.name || !file.name.toLowerCase().endsWith(".pdf") || file.size > 5 * 1024 * 1024) {
      setError("Choose a PDF résumé no larger than 5 MB."); return;
    }
    data.set("providerId", job.providerId);
    data.set("jobId", job._id);
    setError(""); setBusy(true);
    try {
      await axios.post(Config.SERVER_URL + "user/apply/" + job._id, data, {
        headers: { Authorization: "Bearer " + localStorage.getItem("token") }
      });
      changes(previous => !previous);
      toast.success("Application submitted.");
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit your application. Please try again.");
      setBusy(false);
    }
  }
  return <form onSubmit={submit}><label htmlFor="apply-resume">Your résumé</label>
    <input id="apply-resume" name="resume" type="file" accept=".pdf,application/pdf" required disabled={busy} aria-describedby="resume-help" />
    <small id="resume-help">PDF up to 5 MB. The recruiter can review this file.</small>
    {error && <p role="alert">{error}</p>}
    <button className="hire-button" disabled={busy}>{busy ? "Submitting…" : "Submit application"}</button>
  </form>;
}