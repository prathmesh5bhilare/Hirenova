import { Routes, Route } from "react-router-dom";

import Jobs from "./JobSeeker/JobList";
import { Link } from "react-router-dom";
import Landing from "./Landing";
import ForgotPassword from "./login/Components/ForgotPassword";
import Mdashboard from "./login/Components/Mdashboard";

import SeekerSignup from "./login/Components/SeekerSignup";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Mdashboard landing={<Landing />} />} />

      <Route path="/*" element={<Mdashboard />} />

      <Route path="/Login" element={<Mdashboard />} />
      <Route path="/login" element={<Mdashboard />} />

      <Route path="/jobs" element={<><header className="hn-public-nav"><Link className="hn-logo" to="/"><img src="/hirenova-wordmark.png" alt="HireNova" width="144" height="40" style={{display:"block",width:"clamp(104px, 12vw, 144px)",height:"auto",objectFit:"contain",background:"white",borderRadius:4}} /></Link><Link to="/Login">Sign in</Link></header><main><Jobs publicView /></main></>} />

      <Route path="/Reset" element={<ForgotPassword />} />

      <Route path="/Register" element={<SeekerSignup />} />
      <Route path="/register" element={<SeekerSignup />} />
    </Routes>
  );
}
export default App;
