import HomePhoto from "./HomePhoto";
import "./HomeReference.css";
import { jobMidLpa, medianOfSorted } from "./JobSeeker/salaryMetrics";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Config from "./config/api";
import { withEmployer } from "./JobSeeker/employers";
import "./PublicOverview.css";

const companies = [["Google","google","https://www.google.com/about/careers/applications/"],["Microsoft","microsoft","https://careers.microsoft.com/"],["Amazon","amazon","https://www.amazon.jobs/"],["Apple","apple","https://www.apple.com/careers/"],["TCS","tcs","https://www.tcs.com/careers"]];
const distinct = values => [...new Set(values.filter(Boolean))].sort();

export default function PublicOverview() {
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState("loading");
  useEffect(() => {
    const controller = new AbortController();
    axios.get(Config.SERVER_URL + "user/public-jobs", {signal: controller.signal})
      .then(({data}) => {setJobs((data.jobs || []).map(withEmployer)); setStatus("ready");})
      .catch(() => {if (!controller.signal.aborted) setStatus("error");});
    return () => controller.abort();
  }, []);
  const ready = status === "ready";
  const locations = distinct(jobs.map(job => job.location));
  const sectors = distinct(jobs.map(job => job.category)).map(name => ({
    name, count: jobs.filter(job => job.category === name).length
  })).sort((a,b) => b.count - a.count);
  const salaries = jobs.map(jobMidLpa).filter(value => value > 0).sort((a,b) => a-b);
  const median = medianOfSorted(salaries);
  const metrics = [[jobs.length,"Open positions","Public job listings"],[distinct(jobs.map(job => job.company?.toLowerCase())).length,"Hiring companies","Named employers in the listings"],[median === null ? "—" : "₹" + Number(median.toFixed(1)) + " LPA","Median annual package","Across disclosed annual packages"],[locations.length,"Hiring locations","Locations listed by employers"]];
  return <div className="public-overview">
    <section className="po-hero"><div><span className="po-pill">▥ &nbsp; Hiring market overview</span>
      <h1>The interactive talent platform driven by <em>real data.</em></h1>
      <p>Discover open roles, compare salaries and connect with hiring teams. Find your next opportunity or build your team with HireNova.</p>
      <form action="/jobs"><i className="bi bi-search" aria-hidden="true"/><input name="role" type="search" aria-label="Job title" placeholder="Search by job title…"/><select name="location" aria-label="Location"><option value="">All locations</option>{locations.map(city => <option key={city}>{city}</option>)}</select><button>Search jobs →</button></form>
    </div><figure><HomePhoto /><figcaption>Active job openings<strong>{ready ? jobs.length : "—"}</strong></figcaption><div className="po-photo-tag">Hiring locations <b>{ready ? locations.length : "—"}</b></div></figure></section>
    <section id="market"><h2>HireNova by the numbers</h2><p className="po-caption" role="status">{ready ? "Calculated from the current public job listings." : status === "loading" ? "Loading market data…" : "Market data is temporarily unavailable."}</p>
    <div className="po-metrics">{metrics.map(([value,label,note],index) => <article key={label}><span aria-hidden="true" className="po-metric-icon">{index===2 ? "₹" : <i className={"bi bi-"+["briefcase","building","","geo-alt"][index]}/>}</span><strong>{ready ? value : "—"}</strong><b>{label}</b><small>{note}</small></article>)}</div></section>
    <section className="po-lower"><div><h3>Trending sectors &amp; job volume</h3><div className="po-sectors">{sectors.slice(0,4).map(({name,count}) => <Link key={name} to={"/jobs?category="+encodeURIComponent(name)}>{name}<small>{count} {count===1?"opening":"openings"} →</small></Link>)}{ready && !sectors.length && <p>No sectors listed yet.</p>}</div></div>
    <div><h3>Explore leading employers</h3><div className="po-brands">{companies.map(([name,icon,url]) => <a key={icon} href={url}><img src={"/employers/"+icon+".ico"} alt=""/>{name}</a>)}</div><div className="po-paths"><Link to="/jobs">Looking for a role? →</Link><Link to="/Register?role=recruiter">Hiring talent? →</Link></div></div></section>
  </div>;
}
