import {useEffect,useState} from "react";
import axios from "axios";
import Config from "../../config/api";
import "./AdminDirectory.css";

export function useDirectory(resource,refresh) {
  const [rows,setRows]=useState([]);
  const [status,setStatus]=useState("loading");
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    const stop=new AbortController();
    setStatus("loading");
    axios.get(Config.SERVER_URL+"admin/"+resource,{signal:stop.signal,headers:{Authorization:"Bearer "+localStorage.getItem("token")}})
      .then(({data})=>{if(!stop.signal.aborted){setRows(data[resource]);setStatus("ready");}})
      .catch(()=>{if(!stop.signal.aborted)setStatus("error");});
    return ()=>stop.abort();
  },[resource,refresh,attempt]);
  return {rows,status,retry:()=>retry(n=>n+1)};
}
export function DirectoryTable({columns,rows,page,setPage,render,status,retry,empty}) {
  const last=Math.max(1,Math.ceil(rows.length/5));
  const current=Math.min(page,last);
  if(status==="loading")return <p className="ad-message" role="status">Loading records…</p>;
  if(status==="error")return <div className="ad-message" role="alert">Couldn’t load records. <button onClick={retry}>Try again</button></div>;
  if(!rows.length)return <p className="ad-message" role="status">{empty}</p>;
  return <><div className="ad-scroll"><table><thead><tr>{columns.map(c=><th scope="col" key={c}>{c}</th>)}</tr></thead>
    <tbody>{rows.slice((current-1)*5,current*5).map(render)}</tbody></table></div>
    <footer><span>{(current-1)*5+1}–{Math.min(current*5,rows.length)} of {rows.length}</span><div>
    <button disabled={current===1} onClick={()=>setPage(current-1)}>Previous</button> <button disabled={current===last} onClick={()=>setPage(current+1)}>Next</button></div></footer></>;
}
