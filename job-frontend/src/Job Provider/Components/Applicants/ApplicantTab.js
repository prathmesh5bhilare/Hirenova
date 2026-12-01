import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Config from "../../../config/api";
import styles from "./ApplicantTab.module.css";

export default function ApplicantTab() {
  const [jobs,setJobs] = useState([]);
  const [state,setState] = useState("loading");
  const [query,setQuery] = useState("");
  const [page,setPage] = useState(1);
  const [attempt,setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState("loading");
    axios.get(Config.SERVER_URL+"provider/jobs", {signal:controller.signal, headers:{Authorization:"Bearer "+localStorage.getItem("token")}})
      .then(({data}) => {if (!controller.signal.aborted) {setJobs(data.jobs);setState("ready");}})
      .catch(() => {if (!controller.signal.aborted) setState("error");});
    return () => controller.abort();
  },[attempt]);
  const filtered = jobs.filter(job => job.title.toLowerCase().includes(query.trim().toLowerCase()));
  const pages = Math.ceil(filtered.length/5);
  return <main className={styles.page}><h1>Applicants</h1><p>Choose a job to review its applicants and shortlist.</p>
    <section className={styles.panel} aria-labelledby="openings-heading"><header><h2 id="openings-heading">Your job openings</h2>
      {jobs.length>0 && <input type="search" value={query} aria-label="Search by job title" placeholder="Search by job title" onChange={e=>{setQuery(e.target.value);setPage(1);}}/>}</header>
      {state!=="ready" ? <div className={styles.empty} role="status">{state==="loading"?"Loading your openings…":<><h3>Couldn’t load your openings</h3><button onClick={()=>setAttempt(attempt+1)}>Try again</button></>}</div>
      : !filtered.length ? <div className={styles.empty}><span className={styles.icon} aria-hidden="true">♧</span>
        <h3>{jobs.length?"No matching openings":"Your applicants will appear here"}</h3>
        <p>{jobs.length?"Try another job title.":"Post your first opening. When candidates apply, you can review their résumés and build your shortlist here."}</p>
        {jobs.length?<button onClick={()=>setQuery("")}>Clear search</button>:<Link className={styles.primary} to="/manage-jobs?new=1">Post a job</Link>}</div>
      : <><ul>{filtered.slice((page-1)*5,page*5).map(job=><li key={job._id}><div><strong>{job.title}</strong><small>{[job.location,job.category].filter(Boolean).join(" · ")}</small></div>
      <div className={styles.actions}><Link to={"/manage-applicants/"+job._id}>View applicants</Link><Link to={"/view-shortlists/"+job._id}>Shortlist</Link></div></li>)}</ul>
      {pages>1 && <footer><button disabled={page===1} onClick={()=>setPage(page-1)}>Previous</button> Page {page} of {pages} <button disabled={page===pages} onClick={()=>setPage(page+1)}>Next</button></footer>}</>}
    </section></main>;
}
