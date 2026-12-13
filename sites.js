// Keep assignment keys stable for saved student rotations.
// Routine entries are projection keys such as "elbow/lateral".
function facility(name, town, slug, offsite = false) {
  return {
    name,
    town: town + ", NY",
    photo: "images/sites/" + slug + ".webp",
    offsite,
    routines: [],
  };
}

export default {
  "Garnet Middletown": facility("Garnet Health Medical Center", "Middletown", "garnet-middletown"),
  "Garnet Catskill": facility("Garnet Health Medical Center – Catskills", "Harris", "garnet-harris"),
  "St. Luke": facility("Montefiore St. Luke’s Cornwall", "Newburgh", "st-lukes"),
  "Bon Secours": facility("Bon Secours Community Hospital", "Port Jervis", "bon-secours"),
  "Good Samaritan": facility("Good Samaritan Hospital", "Suffern", "good-samaritan"),
  "Vassar Brothers": facility("Vassar Brothers Medical Center", "Poughkeepsie", "vassar"),
  VA: facility("Castle Point VA Hospital", "Wappingers Falls", "castle-point", true),
  "Cornerstone Newburgh": facility("Cornerstone Family Healthcare", "Newburgh", "cornerstone", true),
  "CR Monroe": facility("Crystal Run Healthcare", "Monroe", "cr-monroe", true),
  "CR Newburgh": facility("Crystal Run Healthcare", "Newburgh", "cr-newburgh", true),
  "Hudson Valley Imaging": facility("Hudson Valley Imaging", "New Windsor", "hudson-valley", true),
  "Lenox Hill Monroe": facility("Lenox Hill Radiology", "Monroe", "lenox-monroe", true),
  "Lenox Hill New City": facility("Lenox Hill Radiology", "New City", "lenox-new-city", true),
  "Lenox Hill Newburgh": facility("Lenox Hill Radiology", "Newburgh", "lenox-newburgh", true),
  "Lenox Hill Suffern": facility("Lenox Hill Radiology", "Suffern", "lenox-suffern", true),
  POB: {
    ...facility("Garnet Middletown · POB", "Middletown", "garnet-pob", true),
    note: "Outpatient building connected to the hospital",
    destination: "Garnet Health Medical Center, Middletown, NY",
  },
};
