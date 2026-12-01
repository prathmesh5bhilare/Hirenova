import { useEffect, useRef, useState } from "react";

const descriptions = {
  Google: "Search, cloud computing and consumer software.",
  Microsoft: "Productivity software, cloud platforms and developer tools.",
  Amazon: "E-commerce, logistics and cloud services.",
  IBM: "Enterprise computing, consulting and hybrid cloud.",
  Oracle: "Database systems and enterprise applications.",
  Cisco: "Networking and communications technology.",
  Adobe: "Creative software and digital document tools.",
  Intel: "Processors and semiconductor technology.",
  SAP: "Enterprise software for managing business operations.",
  Salesforce: "Customer relationship management software."
};

export default function CompanyStrip({ companies, jobs, onView }) {
  const [selected, select] = useState(null);
  const [paused, pause] = useState(false);
  const track = useRef(null);
  const dialog = useRef(null);
  useEffect(() => {
    if (selected) dialog.current.showModal();
  }, [selected]);
  useEffect(() => {
    if (paused || selected || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      const el = track.current;
      if (!el || el.matches(":hover") || el.contains(document.activeElement)) return;
      const end = el.scrollWidth - el.clientWidth;
      if (end > 0) el.scrollTo({ left: el.scrollLeft >= end - 2 ? 0 : el.scrollLeft + 160, behavior: "smooth" });
    }, 2200);
    return () => clearInterval(timer);
  }, [paused, selected]);
  function move(direction) {
    const el = track.current;
    const last = el.scrollWidth - el.clientWidth;
    const next = el.scrollLeft + direction * el.clientWidth * 0.7;
    const wrap = direction < 0 ? el.scrollLeft <= 1 : el.scrollLeft >= last - 1;
    el.scrollTo({ left: wrap ? (direction < 0 ? last : 0) : next,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  const roles = selected ? jobs.filter(job => job.company?.toLowerCase() === selected.name.toLowerCase()) : [];
  return <section className="hn-mnc-band">
    <header><h2>Explore top MNCs</h2><button onClick={() => pause(!paused)}>{paused ? "Resume" : "Pause"}</button></header>
    <div className="hn-logo-rail">
      <button type="button" aria-label="Previous companies" onClick={() => move(-1)}>&larr;</button>
      <div ref={track} className="hn-employer-list">{companies.map(({name, Icon, color}) =>
      <button key={name} onClick={() => select({name, Icon, color})}><Icon color={color} />{name}</button>
    )}</div>
      <button type="button" aria-label="Next companies" onClick={() => move(1)}>&rarr;</button>
    </div>
    <dialog ref={dialog} aria-labelledby="hn-company-name" onClose={() => select(null)}>
      {selected && <><button autoFocus className="hn-close-profile" onClick={() => dialog.current.close()}>Close</button>
        <h2 id="hn-company-name"><selected.Icon color={selected.color} /> {selected.name}</h2>
        <p>{descriptions[selected.name]}</p>
        <h3>Roles on HireNova ({roles.length})</h3>
        <ul>{roles.map(job => <li key={job._id}>{job.title}{job.demoEmployer && " (sample opening)"}</li>)}</ul>
        <h3>Hired student feedback</h3><p>Illustrative example: “Building a small project helped me explain my decisions in the interview.”</p>
        <h3>Employee feedback</h3><p>Illustrative example: “Regular code reviews helped me learn the team's workflow.”</p>
        <small>These examples are fictional and do not represent reviews from this employer.</small>
        <p><button onClick={() => { onView(selected.name); dialog.current.close(); }}>Show company jobs</button></p>
      </>}
    </dialog>
  </section>;
}
