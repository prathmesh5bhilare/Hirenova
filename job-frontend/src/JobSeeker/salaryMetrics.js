function amount(value) {
  if (value == null || String(value).trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}
export function salaryBounds(job) {
  const low = amount(job.salaryMinLpa);
  const high = amount(job.salaryMaxLpa);
  if (low !== null && high !== null && high >= low) return [low, high];
  const fixed = amount(job.packageLpa);
  return fixed === null ? null : [fixed, fixed];
}
export function jobMidLpa(job) {
  const bounds = salaryBounds(job);
  return bounds ? (bounds[0] + bounds[1]) / 2 : null;
}
export function medianOfSorted(values) {
  if (!values.length) return null;
  const mid = Math.floor(values.length / 2);
  return values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
}
