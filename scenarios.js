// scenarios.js — All 6 industry presets + optional animated clip paths
export const SCENARIO_PRESETS = {
    construction: {
        label: 'Construction & Heavy Lifting',
        mass: 120,
        appliedForce: 140,
        mu_s: 0.45,
        careerNote: 'Career path: Rigging & hydraulic load planning — verify breakaway friction before lifting.',
        prompt: 'In construction rigging, how does static friction compare to your 140 N push on a 120 kg load?',
        clipUrl: 'clips/construction.mp4' // Optional: add your animated clip later
    },
    transportation: {
        label: 'Transportation & Braking',
        mass: 90,
        appliedForce: 160,
        mu_s: 0.18,
        careerNote: 'Career path: Fleet safety & braking telemetry — lower μ_s sharply changes stopping distance.',
        prompt: 'On a low-grip road (μ_s = 0.18), why does higher mass demand earlier braking?',
        clipUrl: 'clips/transportation.mp4'
    },
    tools: {
        label: 'Ergonomic Tools & Motors',
        mass: 40,
        appliedForce: 110,
        mu_s: 0.30,
        careerNote: 'Career path: Power-tool & motor R&D — damp startup torque and action-reaction kickback.',
        prompt: 'How can motor housing design reduce peak reaction force felt by an operator?',
        clipUrl: 'clips/tools.mp4'
    },
    robotics: {
        label: 'Warehouse Automation & Robotics',
        mass: 35,
        appliedForce: 130,
        mu_s: 0.25,
        careerNote: 'Career path: Controls & conveyor integration — cap acceleration so parcels do not slip or tip.',
        prompt: 'What happens to conveyor slip margin if you push a 35 kg parcel past its static limit?',
        clipUrl: 'clips/robotics.mp4'
    },
    renewables: {
        label: 'Renewable Energy & Field Maintenance',
        mass: 80,
        appliedForce: 175,
        mu_s: 0.35,
        careerNote: 'Career path: Wind/solar O&M — balance gust loads and rotational inertia during servicing.',
        prompt: 'Compare F_net before and after overcoming static resistance on this turbine/tracker model.',
        clipUrl: 'clips/renewables.mp4'
    },
    biomechanics: {
        label: 'Biomechanics & Assistive Hardware',
        mass: 60,
        appliedForce: 95,
        mu_s: 0.22,
        careerNote: 'Career path: Rehab & exoskeleton prototyping — cushion ground-reaction peaks across joints.',
        prompt: 'Which slider change lowers peak acceleration most without dropping payload mass to zero?',
        clipUrl: 'clips/biomechanics.mp4'
    }
};