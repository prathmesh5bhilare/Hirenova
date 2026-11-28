import WorkplaceStories from "./WorkplaceStories";
import { useState } from "react";
import { Link } from "react-router-dom";

const employers = [
  ["Google", "google", "https://www.google.com/about/careers/applications/"],
  ["Microsoft", "microsoft", "https://careers.microsoft.com/"],
  ["Amazon", "amazon", "https://www.amazon.jobs/"],
  ["Apple", "apple", "https://www.apple.com/careers/"],
  ["Tata Consultancy Services", "tcs", "https://www.tcs.com/careers"]
];

const journeys = {
  seeker: [
    ["Discover a role", "Compare openings by title, city, category and annual package."],
    ["Send your application", "Choose a role and submit your résumé directly to the recruiter."],
    ["Follow your progress", "See application and shortlist decisions in your workspace."]
  ],
  recruiter: [
    ["Publish an opening", "Give candidates the role, location, pay and application deadline."],
    ["Review candidates", "Open the applicant list for each job and review submitted résumés."],
    ["Make a decision", "Shortlist or update applicants and track activity on your dashboard."]
  ]
};

export default function Landing() {
  const [role,setRole] = useState("seeker");
  return <div className="hn-home">
    <header><Link className="hn-logo" to="/"><img className="hn-brand-image" src="/hirenova-brand.png" alt="HireNova" /></Link><Link to="/jobs">Explore jobs</Link><a href="#recruiters">For recruiters</a><a href="#process">How it works</a><Link className="hn-login" to="/Login">Sign in</Link></header>
    <main><section className="hn-hero">
      <div><h1>Great teams start with the right people.</h1>
        <p>A hiring workspace for finding your next role, meeting applicants and keeping every application in view.</p>
        <div className="hn-actions"><Link className="hire-button" to="/jobs">Explore openings</Link><Link to="/Register?role=recruiter">Hire for my team →</Link></div>
      </div>
      <WorkplaceStories />
    </section>
    <section className="hn-companies" id="companies">
      <h2>Explore global tech employers</h2>
      <p>Browse openings on official company careers sites.</p>
      <div className="hn-global-employers">{employers.map(([name, icon, url]) =>
        <a key={icon} href={url}><img src={"/employers/" + icon + ".ico"} alt="" width="32" height="32" /><strong>{name}</strong><span aria-hidden="true">↗</span></a>
      )}</div>
      <h2>HireNova demo companies</h2><p>Browse openings from the fictional employers in the HireNova demo.</p>
      <div>{["Aster Finch","Pine Orbit","Copper Vale","Mango Grid","Mint Harbour","Saffron Peak","Coral Grove","Cedar Pixel","Indigo Fern","Juniper Arc"].map(company =>
        <Link key={company} to={"/jobs?company=" + encodeURIComponent(company)}>
          <span aria-hidden="true">{company.split(" ").map(word => word[0]).join("")}</span>{company}
        </Link>)}</div>
    </section>
    <section className="hn-benefits"><h2>Why hire with HireNova?</h2><div>
      <article><h3>Clear job details</h3><p>Publish the location, annual package and deadline so candidates can judge fit before applying.</p></article>
      <article><h3>One shortlist per opening</h3><p>Review résumés alongside the job they were submitted for, then update the candidate’s status.</p></article>
      <article><h3>Updates candidates can see</h3><p>Applicants can revisit their dashboard to check the latest decision.</p></article>
    </div></section>
    <section id="workspaces"><h2>Choose your workspace</h2><div className="hn-panels">
      <article><h3>For job seekers</h3><p>Search openings, compare packages and see where your applications stand.</p><Link to="/Login?role=seeker">Seeker sign in →</Link></article>
      <article><h3>For hiring teams</h3><p>Publish openings, review résumés and move candidates to your shortlist.</p><Link to="/Login?role=recruiter">Recruiter sign in →</Link></article>
      <article><h3>For admins</h3><p>Review platform statistics, manage users and oversee job listings.</p><Link to="/Login?role=admin">Admin sign in →</Link></article>
    </div></section>
    <section id="recruiters" className="hn-employers">
      <h2>Recruiter tools</h2>
      <p>Choose a task to open it after signing in.</p>
      <div className="hn-feature-grid">
        {[
          ["Manage job postings","Create or edit roles with a location, annual package and deadline.","jobs"],
          ["Review applicants","Read submitted résumés and decide who moves to your shortlist.","applicants"],
          ["Hiring reports","Review hiring activity in your recruiter reports workspace.","reports"]
        ].map(([title, detail, task]) => <article key={task}><h3>{title}</h3><p>{detail}</p>
          <Link to={"/Login?role=recruiter&task=" + task}>{title} →</Link></article>)}
      </div>
      <Link className="hire-button" to="/Register?role=recruiter">Create a recruiter account</Link>
    </section>
    <section id="process"><h2>How HireNova works</h2><div className="hn-switch">{["seeker","recruiter"].map(value => <button key={value} aria-pressed={role===value} onClick={()=>setRole(value)}>{value==="seeker"?"Finding a job":"Hiring a team"}</button>)}</div>
      <ol className="hn-steps">{journeys[role].map(([title,description])=><li key={title}><h3>{title}</h3><p>{description}</p></li>)}</ol>
    </section></main><footer><strong><img className="hn-brand-image" src="/hirenova-brand.png" alt="HireNova" /></strong><a href="#workspaces">Explore workspaces ↑</a></footer></div>;
}