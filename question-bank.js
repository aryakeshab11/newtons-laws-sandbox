const ENGINEERING_QUESTIONS = [
    // --- MODULE 1: PHYS 2053 (Foundations of Equilibrium & Inertia) ---
    {
        id: 105,
        level: 'PHYS 2053 • Module 1',
        domain: 'Frictionless Inertia',
        title: "Newton's 1st Law: Zero-Friction Inertial Response (μ_s = 0.00)",
        mass: 40,
        appliedForce: 60,
        mu_s: 0.00,
        openingPrompt: "Question #105 (PHYS 2053): On a frictionless air-bearing track (μ_s = 0.00), a 40 kg mass receives a 60 N push. What happens to its velocity if you drop Applied Force back to 0 N after it starts moving?",
        mentorRubric: 'Student applies Newton’s 1st Law: with μ = 0 and F_push = 0, F_net = 0 so acceleration drops to 0 m/s² while velocity remains constant.'
    },
    {
        id: 142,
        level: 'PHYS 2053 • Module 1',
        domain: 'Static Equilibrium',
        title: "Motion & Force on a Rough Surface (Newton's 1st & 2nd Laws)",
        mass: 50,
        appliedForce: 100,
        mu_s: 0.24,
        openingPrompt: "Question #142 (PHYS 2053): A 50 kg test mass rests on a rough floor (μ_s = 0.24) under a 100 N horizontal load. Why does acceleration stay at 0 m/s², and what exact force threshold triggers breakaway?",
        mentorRubric: 'Student distinguishes self-adjusting static friction (100 N) from maximum static friction (117.7 N).'
    },
    {
        id: 176,
        level: 'PHYS 2053 • Module 1',
        domain: 'Inertial Mass Scaling',
        title: 'Doubling Mass: Separating Normal Force Growth from Inertia',
        mass: 100,
        appliedForce: 180,
        mu_s: 0.20,
        openingPrompt: "Question #176 (PHYS 2053): Compare a 50 kg crate vs. this 100 kg crate at μ_s = 0.20 with a 180 N push. How does doubling mass affect both F_max and post-breakaway acceleration?",
        mentorRubric: 'Student notes that doubling mass doubles F_max (to 196.2 N), locking the 180 N push in static equilibrium.'
    },

    // --- MODULE 2: ES 2013 (Engineering Statics & Breakaway Limits) ---
    {
        id: 218,
        level: 'ES 2013 • Statics',
        domain: 'Aerospace Ground Testing',
        title: 'Low-Friction Skid & Braking Threshold on Test Track (μ_s = 0.16)',
        mass: 95,
        appliedForce: 185,
        mu_s: 0.16,
        openingPrompt: "Question #218 (ES 2013 Statics): On a low-grip test surface (μ_s = 0.16), a 95 kg aerospace ground-support sled experiences 185 N of thrust. Calculate F_net after breakaway and explain why low μ_s alters stopping distance.",
        mentorRubric: 'Student verifies F_max ≈ 149.1 N, observes kinetic drop (μ_k ≈ 0.13), and links low μ to reduced deceleration capacity.'
    },
    {
        id: 264,
        level: 'ES 2013 • Statics',
        domain: 'Structural Rigging',
        title: 'Determining Unknown μ_s from Experimental Breakaway Force',
        mass: 75,
        appliedForce: 220,
        mu_s: 0.30,
        openingPrompt: "Question #264 (ES 2013 Statics): A 75 kg steel fixture just begins to slip when horizontal winch tension reaches ~221 N. Slide μ_s to find the exact static friction coefficient at impending motion.",
        mentorRubric: 'Student solves μ_s = F_push / (m·g) = 221 / (75 × 9.81) ≈ 0.30.'
    },
    {
        id: 312,
        level: 'ES 2013 • Statics',
        domain: 'Pipeline & Skid Design',
        title: 'High-Friction Pad Restraint Under Peak Lateral Load',
        mass: 110,
        appliedForce: 250,
        mu_s: 0.55,
        openingPrompt: "Question #312 (ES 2013 Statics): A 110 kg manifold mounted on elastomer pads (μ_s = 0.55) faces a 250 N lateral surge. Calculate the remaining static safety factor (F_max / F_push).",
        mentorRubric: 'Student computes F_max = 110 × 9.81 × 0.55 ≈ 593.5 N and determines safety factor = 593.5 / 250 ≈ 2.37.'
    },

    // --- MODULE 3: ES 2023 (Engineering Dynamics & Kinematics) ---
    {
        id: 405,
        level: 'ES 2023 • Dynamics',
        domain: 'Automation & Robotics',
        title: 'Conveyor Non-Slip Acceleration Limit for Precision Payloads',
        mass: 35,
        appliedForce: 95,
        mu_s: 0.28,
        openingPrompt: "Question #405 (ES 2023 Dynamics): A 35 kg robotic assembly rests on a belt with μ_s = 0.28. Compare net acceleration if the actuator applies 95 N vs. 120 N, and identify the breakaway boundary.",
        mentorRubric: 'Student identifies breakaway at ~96.1 N and predicts zero slip at 95 N versus sliding acceleration at 120 N.'
    },
    {
        id: 488,
        level: 'ES 2023 • Dynamics',
        domain: 'Kinetic Friction Transition',
        title: 'Constant-Velocity Cruise Maintenance After Breakaway',
        mass: 60,
        appliedForce: 150,
        mu_s: 0.25,
        openingPrompt: "Question #488 (ES 2023 Dynamics): Start the 60 kg crate moving with 150 N (μ_s = 0.25), then lower Applied Force until acceleration reaches 0.00 m/s² while moving. Why is that force lower than F_max?",
        mentorRubric: 'Student demonstrates that once moving, F_push only needs to match kinetic friction (μ_k·mg ≈ 120.7 N) rather than static F_max (147.2 N).'
    },
    {
        id: 540,
        level: 'ES 2023 • Dynamics',
        domain: 'Deceleration & Stopping',
        title: 'Kinetic Friction Deceleration When Drive Force Drops Below F_k',
        mass: 45,
        appliedForce: 40,
        mu_s: 0.32,
        openingPrompt: "Question #540 (ES 2023 Dynamics): First accelerate this 45 kg crate at 200 N, then drop Applied Force to 40 N (μ_s = 0.32). Why is F_net negative, and what direction does the acceleration vector point?",
        mentorRubric: 'Student explains that when F_push (40 N) < F_kinetic (~115.8 N), F_net is negative (~ -75.8 N), opposing velocity until the crate stops.'
    },

    // --- MODULE 4: Applied TU Engineering Systems Synthesis ---
    {
        id: 680,
        level: 'ME 3013 • Energy Systems',
        domain: 'Wind & Energy Operations',
        title: 'Heavy Nacelle Component Breakaway & Surface Conditioning',
        mass: 140,
        appliedForce: 240,
        mu_s: 0.42,
        openingPrompt: "Question #680 (Energy Systems): A 140 kg wind-turbine maintenance skid (μ_s = 0.42) is pulled with 240 N. Why does it remain locked in place, and what minimum coefficient reduction is needed to initiate motion?",
        mentorRubric: 'Student calculates F_max = 140 × 9.81 × 0.42 ≈ 576.8 N and determines μ_s must drop below ~0.175 for 240 N to move it.'
    },
    {
        id: 755,
        level: 'BME 3103 • Biomechanics',
        domain: 'Assistive Exoskeletons',
        title: 'Minimizing Peak Joint Acceleration Under Fixed Payload',
        mass: 60,
        appliedForce: 165,
        mu_s: 0.22,
        openingPrompt: "Question #755 (Biomechanics): A 60 kg assistive gait sled (μ_s = 0.22) is driven at 165 N. How much must actuator force be reduced to cap acceleration at ≤ 0.50 m/s² after breakaway?",
        mentorRubric: 'Student solves F_push = F_kinetic + m·a ≈ 106.2 N + 30 N = 136.2 N.'
    },
    {
        id: 890,
        level: 'ES 2013/2023 • Synthesis',
        domain: 'Action-Reaction Systems',
        title: "Newton's 3rd Law Actuator Kickback & Surface Shear Pairs",
        mass: 65,
        appliedForce: 190,
        mu_s: 0.22,
        openingPrompt: "Question #890 (Dynamics Synthesis): Switch to the '3rd Law: Action/Reaction' tab. With 65 kg mass and 190 N push (μ_s = 0.22), explain using separate free-body diagrams why the action and reaction forces do not cancel.",
        mentorRubric: 'Student explains that action and reaction forces act on different bodies (crate vs. actuator/floor), so they never cancel in one FBD.'
    }
];
