import { SiGoogle } from "@react-icons/all-files/si/SiGoogle";
import { SiMicrosoft } from "@react-icons/all-files/si/SiMicrosoft";
import { SiAmazon } from "@react-icons/all-files/si/SiAmazon";
import { SiIbm } from "@react-icons/all-files/si/SiIbm";
import { SiOracle } from "@react-icons/all-files/si/SiOracle";
import { SiCisco } from "@react-icons/all-files/si/SiCisco";
import { SiAdobe } from "@react-icons/all-files/si/SiAdobe";
import { SiIntel } from "@react-icons/all-files/si/SiIntel";
import { SiSap } from "@react-icons/all-files/si/SiSap";
import { SiSalesforce } from "@react-icons/all-files/si/SiSalesforce";
export const employers = [
  { name: "Google", Icon: SiGoogle, color: "#2867c8" },
  { name: "Microsoft", Icon: SiMicrosoft, color: "#176f97" },
  { name: "Amazon", Icon: SiAmazon, color: "#965800" },
  { name: "IBM", Icon: SiIbm, color: "#184db5" },
  { name: "Oracle", Icon: SiOracle, color: "#b23b31" },
  { name: "Cisco", Icon: SiCisco, color: "#087d99" },
  { name: "Adobe", Icon: SiAdobe, color: "#ba2527" },
  { name: "Intel", Icon: SiIntel, color: "#006cad" },
  { name: "SAP", Icon: SiSap, color: "#116c9e" },
  { name: "Salesforce", Icon: SiSalesforce, color: "#087aaa" },
];
export function withEmployer(job) {
  if (job.company?.trim()) return { ...job, company: job.company.trim() };
  const seed = /^(?:484e4f5641524f4c4553|484e44454d4f4a4f4253)([0-9a-f]{4})$/i.exec(job._id);
  if (!seed) return job;
  const index = parseInt(seed[1], 16);
  if (index >= 50) return job;
  return { ...job, company: employers[index % employers.length].name, demoEmployer: true };
}
