import {useState} from "react";
import {DirectoryTable,useDirectory} from "../AdminDirectory";
const columns=["Job title","Category","Start date","End date"];
const fields=["title","category","startDate","endDate"];
function exportCsv(rows) {
  const cell=value=>{
    let text=String(value??"");
    if(/^[=+@\-\t\r]/.test(text))text="'"+text;
    return '"'+text.replace(/"/g,'""')+'"';
  };
  const lines=[columns,...rows.map(row=>fields.map(key=>row[key]))];
  const url=URL.createObjectURL(new Blob(["\ufeff"+lines.map(row=>row.map(cell).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download="HireNova-job-report.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export default function Reports() {
  const {rows,status,retry}=useDirectory("jobs");
  const [start,setStart]=useState(""),[end,setEnd]=useState(""),[page,setPage]=useState(1);
  const invalid=Boolean(start&&end&&start>end);
  const visible=invalid?[]:rows.filter(job=>(!start||job.endDate>=start)&&(!end||job.startDate<=end));
  return <main className="admin-directory"><h1>Job reports</h1><p>Review openings active during your selected dates and export the matching jobs.</p><section aria-label="Job report"><header>
    <label>From<input type="date" value={start} onChange={e=>{setStart(e.target.value);setPage(1);}}/></label>
    <label>Through<input type="date" value={end} onChange={e=>{setEnd(e.target.value);setPage(1);}}/></label>
    <button disabled={!start&&!end} onClick={()=>{setStart("");setEnd("");setPage(1);}}>Clear dates</button>
    <button className="ad-primary ad-end" disabled={status!=="ready"||!visible.length} onClick={()=>exportCsv(visible)}>Export CSV</button></header>
    <DirectoryTable rows={visible} {...{columns,page,setPage,status,retry}} empty={invalid?"Choose an end date on or after the start date.":"No openings were active during these dates."} render={job=><tr key={job._id}>{fields.map(key=><td key={key}>{job[key]||"—"}</td>)}</tr>}/></section></main>;
}
