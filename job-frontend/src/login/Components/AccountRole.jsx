import { useSearchParams } from "react-router-dom";

export function useAccountRole(includeAdmin = false) {
  const [params, setParams] = useSearchParams();
  const recruiter = params.get("role") === "recruiter";
  return {
    recruiter, admin: includeAdmin && params.get("role") === "admin", includeAdmin,
    slug: includeAdmin && params.get("role") === "admin" ? "admin" : recruiter ? "recruiter" : "seeker",
    storedRole: includeAdmin && params.get("role") === "admin" ? "Admin" : recruiter ? "Job Provider" : "User",
    choose(value) { setParams({role: value}, {replace: true}); }
  };
}

export default function AccountRole({role, disabled}) {
  return <fieldset className="hn-switch" disabled={disabled}>
    <legend className="visually-hidden">Account type</legend>
    {(role.includeAdmin ? ["seeker","recruiter","admin"] : ["seeker","recruiter"]).map(value =>
      <button key={value} type="button" aria-pressed={role.slug === value}
        onClick={() => role.choose(value)}>{value === "seeker" ? "Job seeker" : value === "admin" ? "Admin" : "Recruiter"}</button>
    )}
  </fieldset>;
}