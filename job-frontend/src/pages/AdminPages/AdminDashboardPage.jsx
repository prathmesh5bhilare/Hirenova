import { useEffect, useState } from "react";
import axios from "axios";
import AdminCards from "../../components/dashboard/Counters/AdminCards";
import JobsTable from "../../components/dashboard/Tables/JobsTable";
import UserTable from "../../components/dashboard/Tables/UserTable";
import Config from "../../config/api";

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const options = {
      signal: controller.signal,
      headers: { Authorization: "Bearer " + localStorage.getItem("token") },
    };
    document.title = "Admin dashboard | HireNova";
    setError("");
    Promise.all([
      axios.get(Config.SERVER_URL + "admin/dashboard-stats", options),
      axios.get(Config.SERVER_URL + "admin/dashboard-recents", options),
    ]).then(([stats, recent]) => {
      setDashboard({ ...recent.data, stats: stats.data.stats });
    }).catch(() => {
      if (!controller.signal.aborted) setError("Could not load the dashboard.");
    });
    return () => controller.abort();
  }, [attempt]);

  return (
    <main className="hire-jobs">
      <h1>Admin dashboard</h1>
      {error && <p role="alert">{error} <button type="button" onClick={() => setAttempt(attempt + 1)}>Retry</button></p>}
      {!dashboard && !error && <p role="status">Loading dashboard…</p>}
      {dashboard && <>
        <AdminCards stats={dashboard.stats} />
        <div className="hire-table">
          {dashboard.recentUsers.length ? <UserTable usersData={dashboard.recentUsers} /> : <p>No recent users.</p>}
        </div>
        <div className="hire-table">
          {dashboard.recentJobs.length ? <JobsTable jobData={dashboard.recentJobs} /> : <p>No recent jobs.</p>}
        </div>
      </>}
    </main>
  );
}
