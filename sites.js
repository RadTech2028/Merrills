// Add a verified photo path, address and guide IDs when the facility supplies them.
// Each routine is a projection key from the guide, such as "elbow/lateral".
export default {
  "Garnet Middletown": {
    name: "Garnet Health Medical Center",
    town: "Middletown, NY",
    routines: [],
  },
  "Garnet Catskill": {
    name: "Garnet Health Medical Center – Catskills",
    town: "Harris, NY",
    routines: [],
  },
  "St. Luke": { name: "Montefiore St. Luke’s Cornwall", town: "Newburgh, NY", routines: [] },
  "Bon Secours": {
    name: "Bon Secours Community Hospital",
    town: "Port Jervis, NY",
    routines: [],
  },
  "CR Monroe": {
    name: "Crystal Run Healthcare",
    town: "Monroe, NY",
    offsite: true,
    routines: [],
  },
  "Lenox Hill Monroe": {
    name: "Lenox Hill Radiology",
    town: "Monroe, NY",
    offsite: true,
    routines: [],
  },
  "CR Newburgh": {
    name: "Crystal Run Healthcare",
    town: "Newburgh, NY",
    offsite: true,
    routines: [],
  },
  VA: { name: "Castle Point VA Hospital", town: "Wappingers Falls, NY", offsite: true, routines: [] },
  POB: { name: "Garnet Middletown · POB", town: "Middletown, NY", note: "Outpatient building connected to the hospital", destination: "Garnet Health Medical Center, Middletown, NY", offsite: true, routines: [] },
};
