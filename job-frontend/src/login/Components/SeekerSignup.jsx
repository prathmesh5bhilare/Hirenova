import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Config from "../../config/api";
import WorkplaceStories from "../../WorkplaceStories";

export default function SeekerSignup() {
  const [profileStep, setProfileStep] = useState(false);
  const [account, setAccount] = useState({});
  const [profile, setProfile] = useState({});
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    if (!profileStep) {
      setAccount(values);
      setProfileStep(true);
      return;
    }
    setBusy(true);
    try {
      await axios.post(Config.SERVER_URL + "auth/register", {...account, ...values, role:"User"});
      navigate("/Login?role=seeker", {replace:true});
    } catch (err) {
      setError(err.response?.data?.data?.[0]?.msg || "Could not create your account. Please try again.");
      setBusy(false);
    }
  }

  return <main className="hn-seeker-signup">
    <header className="hn-public-nav"><Link to="/"><img className="hn-brand-image" src="/hirenova-brand.png" alt="HireNova" /></Link><Link to="/Register?role=recruiter">Hiring? Recruiter signup →</Link></header>
    <div className="hn-signup-grid"><section className="hn-signup-story"><h2>Your next role starts here.</h2><WorkplaceStories /></section>
    <section className="hn-signup-form"><small>Job seeker · Step {profileStep ? 2 : 1} of 2</small>
      <h1>{profileStep ? "Build your profile" : "Create your account"}</h1>
      <form key={String(profileStep)} onSubmit={submit}>
        {!profileStep ? <>
          <label>Full name<input name="name" autoComplete="name" required minLength={4} maxLength={25} defaultValue={account.name} /></label>
          <label>Email address<input type="email" name="email" autoComplete="email" required defaultValue={account.email} /></label>
          <label>Password<input type={visible ? "text" : "password"} name="password" autoComplete="new-password" minLength={6} maxLength={12} required defaultValue={account.password} aria-describedby="pw-help" /></label>
          <small id="pw-help">Use 6–12 characters.</small>
          <button className="hn-text" type="button" onClick={() => setVisible(!visible)}>{visible ? "Hide password" : "Show password"}</button>
        </> : <>
          <label>Mobile number<input name="mobile" type="tel" autoComplete="tel-national" pattern="[1-9][0-9]{9}" title="Enter a 10-digit mobile number starting with 1–9" defaultValue={profile.mobile} required /></label>
          <label>Age<input name="age" type="number" min="18" max="60" defaultValue={profile.age} required /></label>
          {Object.entries({gender:["Female","Male","Other","Prefer not to say"],qualification:["High School","Diploma","Graduate","Post Graduate"],experience:["0-2","3-7","7-10","10-50"]}).map(([name, choices]) =>
            <label key={name}>{({gender:"Gender",qualification:"Highest qualification",experience:"Years of experience (optional)"})[name]}
              <select name={name} required={name !== "experience"} defaultValue={profile[name] || ""}><option value="">Select</option>{choices.map(value => <option key={value}>{value}</option>)}</select>
            </label>)}
        </>}
        {error && <p role="alert">{error}</p>}
        <div className="hn-actions">{profileStep && <button type="button" className="hn-text" disabled={busy} onClick={e => {setProfile(Object.fromEntries(new FormData(e.currentTarget.form)));setProfileStep(false);setError("");}}>Back</button>}
        <button className="hire-button" disabled={busy}>{busy ? "Creating account…" : profileStep ? "Create account" : "Continue"}</button></div>
      </form><p>Already registered? <Link to="/Login?role=seeker">Sign in</Link></p>
    </section></div></main>;
}