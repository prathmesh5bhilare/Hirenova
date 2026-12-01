import {useState} from "react";
import {DirectoryTable,useDirectory} from "../AdminDirectory";
export default function ManageUsers({changes,onShowAddUser,onEditUser,onShowDelete}) {
  const {rows,status,retry}=useDirectory("users",changes);
  const [query,search]=useState(""),[role,filter]=useState(""),[page,setPage]=useState(1);
  const visible=rows.filter(u=>(!role||u.role===role)&&[u.name,u.email,u.mobile].some(value=>String(value??"").toLowerCase().includes(query.trim().toLowerCase())));
  return <main className="admin-directory"><h1>Manage users</h1><p>Find accounts, update their details, and manage access.</p><section aria-label="User directory"><header>
    <label>Search users<input type="search" placeholder="Name, email or mobile" value={query} onChange={e=>{search(e.target.value);setPage(1);}}/></label>
    <label>Account role<select value={role} onChange={e=>{filter(e.target.value);setPage(1);}}><option value="">All roles</option><option value="User">Job seeker</option><option value="Job Provider">Recruiter</option><option>Admin</option></select></label>
    <button className="ad-primary ad-end" onClick={()=>onShowAddUser(true)}>Add user</button></header>
    <DirectoryTable columns={["Name","Email","Mobile","Role","Created","Actions"]} rows={visible} {...{page,setPage,status,retry}} empty="No accounts match your filters." render={u=><tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td>{u.mobile||"—"}</td><td><span className="ad-pill">{({"User":"Job seeker","Job Provider":"Recruiter"})[u.role]||u.role}</span></td><td>{u.createdAt?new Date(u.createdAt).toLocaleDateString("en-IN"):"—"}</td><td><button onClick={()=>onEditUser(u)}>Edit</button> <button className="ad-danger" onClick={()=>onShowDelete(u._id)}>Delete</button></td></tr>}/></section></main>;
}
