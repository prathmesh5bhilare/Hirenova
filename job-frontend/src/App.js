import SiteFooter from "./SiteFooter";
import { Routes, Route, useSearchParams } from "react-router-dom";

import Jobs from "./JobSeeker/JobList";
import { Link } from "react-router-dom";
import Landing from "./Landing";
import Register from "./login/Components/RegisterYup";
import ForgotPassword from "./login/Components/ForgotPassword";
import Mdashboard from "./login/Components/Mdashboard";

import SeekerSignup from "./login/Components/SeekerSignup";

function SignupRoute() {
  const [params] = useSearchParams();
  return params.get("role") === "recruiter" ? <Register /> : <SeekerSignup />;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Mdashboard landing={<Landing />} />} />

      <Route path="/*" element={<Mdashboard />} />

      <Route path="/Login" element={<Mdashboard />} />

      <Route path="/jobs" element={<><header className="hn-public-nav"><Link className="hn-logo" to="/"><img className="hn-brand-image" src="/hirenova-brand.png" alt="HireNova" /></Link><Link to="/Login">Sign in</Link></header><main><Jobs publicView /></main><SiteFooter /></>} />

      <Route path="/Reset" element={<ForgotPassword />} />

      <Route path="/Register" element={<SignupRoute />} />
      {/* <Route path="*" element={<Navigate to="/Login" />} /> */}
    </Routes>
  );
}
export default App;
