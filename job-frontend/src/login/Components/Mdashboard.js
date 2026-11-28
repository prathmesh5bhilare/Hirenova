import { useSelector } from "react-redux";
import jwtDecode from "jwt-decode";
import AdminScreen from "../../AdminScreen";
import ProviderScreen from "../../ProviderScreen";
import JobSeekerScreen from "../../JobSeekerScreen";
import Login from "./Login";

export default function Mdashboard({ landing }) {
  const session = useSelector((state) => state.authToken);
  const token = localStorage.getItem("token");
  let role;

  if (token) {
    try {
      const claims = session.exp ? session : jwtDecode(token);
      if (claims.exp * 1000 > Date.now()) role = claims.role;
    } catch {
      role = undefined;
    }
  }

  if (role === "Admin") return <AdminScreen />;
  if (role === "Job Provider") return <ProviderScreen />;
  if (role === "User") return <JobSeekerScreen />;
  return landing || <Login />;
}
