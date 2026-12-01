import { useSearchParams } from "react-router-dom";

export function useAccountRole(includeAdmin = false) {
  const [params, setParams] = useSearchParams();
  const recruiter = params.get("role") === "recruiter";
  const admin = includeAdmin && params.get("role") === "admin";
  return {
    recruiter,
    admin,
    includeAdmin,
    slug: admin ? "admin" : recruiter ? "recruiter" : "seeker",
    storedRole: admin ? "Admin" : recruiter ? "Job Provider" : "User",
    choose(value) {
      setParams({ role: value }, { replace: true });
    },
  };
}

const ROLE_META = {
  seeker: { label: "Job Seeker", icon: "bi-person-badge" },
  recruiter: { label: "Recruiter", icon: "bi-briefcase" },
  admin: { label: "Admin", icon: "bi-shield-check" },
};

export default function AccountRole({ role, disabled, onSwitch }) {
  const items = role.includeAdmin
    ? ["seeker", "recruiter", "admin"]
    : ["seeker", "recruiter"];

  return (
    <fieldset
      className={"hn-role-tabs" + (items.length === 2 ? " two-cols" : "")}
      disabled={disabled}
    >
      <legend className="visually-hidden">Account role</legend>
      {items.map((value) => {
        const meta = ROLE_META[value];
        return (
          <button
            key={value}
            type="button"
            aria-pressed={role.slug === value}
            onClick={() => {
              role.choose(value);
              onSwitch?.(value);
            }}
          >
            <i className={"bi " + meta.icon} aria-hidden="true" />
            <span>{meta.label}</span>
          </button>
        );
      })}
    </fieldset>
  );
}
