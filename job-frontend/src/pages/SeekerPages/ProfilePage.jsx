import { useEffect, useState } from "react";
import axios from "axios";
import Config from "../../config/api";

const fields = { name: "Full name", mobile: "Mobile number", qualification: "Qualification", experience: "Experience" };
const url = Config.SERVER_URL + "user/profile";

function authOptions() {
  return { headers: { Authorization: "Bearer " + localStorage.getItem("token") } };
}

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    axios.get(url, { ...authOptions(), signal: controller.signal })
      .then(({ data }) => setProfile(data.profile))
      .catch(() => {
        if (!controller.signal.aborted) setError("Could not load your profile. Refresh to try again.");
      });
    return () => controller.abort();
  }, []);

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const changes = Object.fromEntries(Object.keys(fields).map((field) => [field, profile[field] || ""]));
      const { data } = await axios.patch(url, changes, authOptions());
      setProfile(data.profile);
      setSaved(true);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save your profile. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="hire-jobs">
      <h1>My profile</h1>
      {error && <p role="alert">{error}</p>}
      {!profile && !error && <p role="status">Loading your profile…</p>}
      {profile && (
        <form className="hire-job-card hire-profile" onSubmit={save}>
          <p>{profile.email}</p>
          {Object.entries(fields).map(([field, label]) => (
            <label key={field}>{label}
              <input value={profile[field] || ""} disabled={saving}
                required={field !== "experience"} maxLength={120}
                type={field === "mobile" ? "tel" : "text"}
                pattern={field === "mobile" ? "[0-9]{10}" : undefined}
                onChange={(event) => {
                  setSaved(false);
                  setProfile({ ...profile, [field]: event.target.value });
                }} />
            </label>
          ))}
          <button className="hire-button" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
          {saved && <p role="status">Profile saved.</p>}
        </form>
      )}
    </main>
  );
}
