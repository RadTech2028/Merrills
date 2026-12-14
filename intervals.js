const day = 86400000;
export const intervals = {
  Again: 600000,
  Hard: day,
  Good: 3 * day,
  Easy: 7 * day,
};
// Rebuild old and overflowed dates from the original review timestamp.
export function bounded(row) {
  if (!row?.value || !Number.isFinite(row.time)) return null;
  const interval = Object.hasOwn(intervals, row.value.label)
    ? intervals[row.value.label]
    : 7 * day;
  const time = row.time > Date.now() + 60000 ? 0 : row.time;
  return { time, value: { ...row.value, interval, due: time + interval } };
}
