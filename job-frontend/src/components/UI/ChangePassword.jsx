import { useState } from "react";
import axios from "axios";
import Config from "../../config/api";
import styles from "./Changepassword.module.css";

export default function ChangePassword() {
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const [error,setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form=event.currentTarget;
    const {current,next,confirm}=Object.fromEntries(new FormData(form));
    setNotice("");setError("");
    if(next!==confirm){setError("The new passwords must match.");return;}
    setBusy(true);
    try {
      await axios.post(Config.SERVER_URL+"auth/change-password",{current,next},{headers:{Authorization:"Bearer "+localStorage.getItem("token")}});
      form.reset();setNotice("Your password has been updated.");
    } catch(err){setError(err.response?.data?.message || "Couldn’t update your password. Please try again.");}
    finally{setBusy(false);}
  }
  return <main className={styles.page}><section className={styles.panel}>
    <span className={styles.icon} aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></svg></span>
    <h1>Change password</h1><p>Enter your current password and choose a new one for your HireNova account.</p>
    <form onSubmit={submit}><label>Current password<input name="current" type="password" autoComplete="current-password" required/></label>
    <label>New password<input name="next" type="password" minLength={6} maxLength={12} autoComplete="new-password" required aria-describedby="pw-rule"/></label><small id="pw-rule">Use 6–12 characters.</small>
    <label>Confirm new password<input name="confirm" type="password" autoComplete="new-password" required/></label>
    {error && <div role="alert">{error}</div>}{notice && <div role="status">{notice}</div>}<button disabled={busy}>{busy?"Updating…":"Update password"}</button></form>
  </section></main>;
}
