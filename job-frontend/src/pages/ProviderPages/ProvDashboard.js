import { useEffect, useState } from "react";
import axios from "axios";
import ProviderCards from "../../Job Provider/Components/Counters/ProviderCards";
import JobsTable from "../../Job Provider/Components/Table/dashboardTable";
import Config from "../../config/api";

export default function ProvDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    document.title = "Recruiter dashboard | HireNova";
    const controller = new AbortController();
    const options = {
      signal: controller.signal,
      headers: { Authorization: "Bearer " + localStorage.getItem("token") },
    };
    setError("");
    Promise.all([
      axios.get(Config.SERVER_URL + "provider/dashboard-stats", options),
      axios.get(Config.SERVER_URL + "provider/dashboard-recents", options),
    ]).then(([stats, recent]) => {
      setDashboard({ stats: stats.data.stats, jobs: recent.data.recentJobs });
    }).catch(() => {
      if (!controller.signal.aborted) setError("Could not load your dashboard.");
    });
    return () => controller.abort();
  }, [attempt]);

  return (
    <main className="hire-jobs">
      <h1>Recruiter dashboard</h1>
      {error && <p role="alert">{error} <button type="button" onClick={() => setAttempt(attempt + 1)}>Retry</button></p>}
      {!dashboard && !error && <p role="status">Loading dashboard…</p>}
      {dashboard && <>
        <ProviderCards stats={dashboard.stats} />
        <div className="hire-table">
          {dashboard.jobs.length ? <JobsTable jobData={dashboard.jobs} /> : <p>You have no recent job postings.</p>}
        </div>
      </>}
    </main>
  );
}
