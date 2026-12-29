const KIT = `${import.meta.env.BASE_URL || "/inmobiliaria/"}arch-kit`;

function render(file) {
  return { jpg: `${KIT}/${file}` };
}

function plan(file) {
  return { svg: `${KIT}/${file}`, jpg: `${KIT}/${file}` };
}

export const MEDIA = {
  elevation: render("tower_elevation_9x16.jpg"),
  tower: render("kf_01_tower.jpg"),
  cutaway: render("kf_02_cutaway.jpg"),
  living: render("kf_03_living_fireplace.jpg"),
  spa: render("kf_04_spa_bathroom.jpg"),
  terrace: render("kf_05_terrace.jpg"),
  rooftop: render("kf_06_rooftop.jpg"),
  facade: render("kf_07_facade.jpg"),
  plan2a: plan("floorplan_2a.svg"),
  plan2a137: plan("floorplan_2a_137.svg"),
  plan3a: plan("floorplan_3a.svg"),
  plan3b: plan("floorplan_3b.svg"),
  planE138: plan("floorplan_e_138.svg"),
  plan4a305: plan("floorplan_4a_305.svg"),
  plan4a272: plan("floorplan_4a_272.svg"),
  plan4a269: plan("floorplan_4a_269.svg"),
  plan4a195: plan("floorplan_4a_195.svg"),
  rooftopPlan: plan("floorplan_rooftop.svg"),
};

function unitFor(floor) {
  if (floor === 24) {
    return {
      typology: "rooftop",
      unit: "Lounge",
      m2: null,
      layout: "rooftopLayout",
      view: "viewRooftop",
      orientation: "S",
      interior: MEDIA.rooftop,
      cutaway: MEDIA.rooftop,
      cadImage: MEDIA.rooftopPlan,
    };
  }
  if (floor === 23) {
    return {
      typology: "tipo3b",
      unit: "2301",
      m2: 157,
      layout: "layout3",
      view: "viewLiving",
      orientation: "S",
      interior: MEDIA.living,
      cutaway: MEDIA.facade,
      cadImage: MEDIA.plan3b,
    };
  }
  if (floor === 22) {
    return {
      typology: "tipo2a",
      unit: "2202",
      m2: 123,
      layout: "layout2a",
      view: "viewTerrace",
      orientation: "S",
      interior: MEDIA.terrace,
      cutaway: MEDIA.cutaway,
      cadImage: MEDIA.plan2a,
    };
  }
  if (floor === 21) {
    return {
      typology: "tipo4a",
      unit: "2103",
      m2: 195,
      layout: "layout4a",
      view: "viewTerrace",
      orientation: "SW",
      interior: MEDIA.terrace,
      cutaway: MEDIA.cutaway,
      cadImage: MEDIA.plan4a195,
    };
  }
  if (floor === 20) {
    return {
      typology: "tipo4a",
      unit: "2003",
      m2: 269,
      layout: "layout4a",
      view: "viewTerrace",
      orientation: "SW",
      interior: MEDIA.terrace,
      cutaway: MEDIA.cutaway,
      cadImage: MEDIA.plan4a269,
    };
  }
  if (floor >= 18) {
    return {
      typology: "tipo4a",
      unit: `${floor}03`,
      m2: 272,
      layout: "layout4aDep",
      view: "viewLiving",
      orientation: "SW",
      interior: MEDIA.living,
      cutaway: MEDIA.cutaway,
      cadImage: MEDIA.plan4a272,
    };
  }
  if (floor === 17) {
    return {
      typology: "tipo4a",
      unit: "1703",
      m2: 305,
      layout: "layout4aDep",
      view: "viewLiving",
      orientation: "SW",
      interior: MEDIA.living,
      cutaway: MEDIA.cutaway,
      cadImage: MEDIA.plan4a305,
    };
  }
  const slot = floor % 4;
  if (slot === 0) {
    return {
      typology: "tipo3a",
      unit: `${floor}04`,
      m2: 165,
      layout: "layout3",
      view: "viewCutaway",
      orientation: "SE",
      interior: MEDIA.cutaway,
      cutaway: MEDIA.facade,
      cadImage: MEDIA.plan3a,
    };
  }
  if (slot === 2) {
    return {
      typology: "tipoE",
      unit: `${floor}02`,
      m2: 138,
      layout: "layout3",
      view: "viewLiving",
      orientation: "S",
      interior: MEDIA.living,
      cutaway: MEDIA.facade,
      cadImage: MEDIA.planE138,
    };
  }
  return {
    typology: "tipo3b",
    unit: `${floor}01`,
    m2: 157,
    layout: "layout3",
    view: "viewLiving",
    orientation: "S",
    interior: MEDIA.living,
    cutaway: MEDIA.facade,
    cadImage: MEDIA.plan3b,
  };
}

export const FLOORS = Array.from({ length: 24 }, (_, i) => {
  const n = i + 1;
  return { n, ...unitFor(n) };
});

export const SIGNATURES = [
  { typology: "tipo4a", floor: 17 },
  { typology: "tipo3b", floor: 11 },
  { typology: "tipo3a", floor: 12 },
  { typology: "tipo2a", floor: 22 },
];

export function floorByNumber(n) {
  return FLOORS.find((floor) => floor.n === n) || FLOORS[9];
}

export function areaLabel(floor, dict) {
  if (floor.m2 == null) return dict.rooftopArea;
  return `${floor.m2} m²`;
}
