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
  { name: "Google", Icon: SiGoogle, color: "#2867c8", bg: "#eaf1fe" },
  { name: "Microsoft", Icon: SiMicrosoft, color: "#176f97", bg: "#e8f4fa" },
  { name: "Amazon", Icon: SiAmazon, color: "#965800", bg: "#fdf3e3" },
  { name: "IBM", Icon: SiIbm, color: "#184db5", bg: "#eaf0fd" },
  { name: "Oracle", Icon: SiOracle, color: "#b23b31", bg: "#fdeceb" },
  { name: "Cisco", Icon: SiCisco, color: "#087d99", bg: "#e6f6fa" },
  { name: "Adobe", Icon: SiAdobe, color: "#ba2527", bg: "#fdebec" },
  { name: "Intel", Icon: SiIntel, color: "#006cad", bg: "#e6f3fc" },
  { name: "SAP", Icon: SiSap, color: "#116c9e", bg: "#e7f3fa" },
  { name: "Salesforce", Icon: SiSalesforce, color: "#087aaa", bg: "#e6f5fb" },
];

const brandPalettes = [
  { bg: "#0e7a57", fg: "#ffffff" },
  { bg: "#f6b26b", fg: "#1c1308" },
  { bg: "#ffdd2d", fg: "#1952b3" },
  { bg: "#174f80", fg: "#ffffff" },
  { bg: "#4e7ae6", fg: "#ffffff" },
  { bg: "#7c3aed", fg: "#ffffff" },
  { bg: "#0d8279", fg: "#ffffff" },
];

export function getCompanyBadgeStyle(company = "Hiring team") {
  const lower = company.toLowerCase();
  if (lower.includes("greenleaf")) return { bg: "#0b6e4f", fg: "#ffffff", glyph: "leaf" };
  if (lower.includes("novapay")) return { bg: "#f7b56b", fg: "#1b140d", glyph: "N" };
  if (lower.includes("flipkart")) return { bg: "#ffde3b", fg: "#1559c7", glyph: "f" };
  const match = employers.find((e) => e.name.toLowerCase() === lower);
  if (match) return { bg: match.bg || "#e7f4ef", fg: match.color, Icon: match.Icon };
  let hash = 0;
  for (let i = 0; i < company.length; i += 1) {
    hash = (hash * 31 + company.charCodeAt(i)) >>> 0;
  }
  const palette = brandPalettes[hash % brandPalettes.length];
  return { ...palette, glyph: company.trim().slice(0, 1).toUpperCase() || "H" };
}

export function withEmployer(job) {
  if (job.company?.trim()) return { ...job, company: job.company.trim() };
  const seed = /^(?:484e4f5641524f4c4553|484e44454d4f4a4f4253)([0-9a-f]{4})$/i.exec(job._id);
  if (!seed) return job;
  const index = parseInt(seed[1], 16);
  if (index >= 50) return job;
  return { ...job, company: employers[index % 10].name, demoEmployer: true };
}
