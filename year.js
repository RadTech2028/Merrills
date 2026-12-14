export function seniorDate(profile, created) {
  if (profile.promoteAt) return profile.promoteAt;
  const start = new Date(created);
  const year = Number(profile.year)
    ? Number(profile.year) - 1
    : start.getFullYear() + (start.getMonth() >= 8 ? 1 : 0);
  return new Date(year, 8, 1).getTime();
}
export function promote(profile, cutoff) {
  const senior = (r) => ["Clinical IV", "Clinical V"].includes(r.term);
  const rotations = profile.rotations || [];
  return {
    ...profile,
    stage: "Senior",
    lockedBefore: cutoff,
    oldSites: rotations.filter((r) => !senior(r)),
    rotations: rotations.filter(senior),
  };
}
