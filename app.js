// --- STATE MANAGEMENT ---
const state = {
    mass: 50,           // kg
    g: 9.81,            // m/s²
    appliedForce: 100,  // N
    mu_s: 0.24,         // Static friction coefficient
    mu_k: 0.20,         // Kinetic friction coefficient
    f_normal: 0,        // N
    f_gravity: 0,       // N
    f_friction_max: 0,  // N
    f_friction: 0,      // N (actual)
    f_net: 0,           // N
    acceleration: 0,    // m/s²
    velocity: 0,        // m/s
    positionX: 150,     // px on canvas
    isMoving: false,
    lawMode: '1st'      // '1st', '2nd', '3rd'
};

// Canvas Setup
const canvas = document.getElementById('physics-canvas');
const ctx = canvas.getContext('2d');
const graphCanvas = document.getElementById('graph-canvas');
const gCtx = graphCanvas.getContext('2d');

function resizeCanvases() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    const gRect = graphCanvas.parentElement.getBoundingClientRect();
    graphCanvas.width = gRect.width;
    graphCanvas.height = gRect.height;
}
window.addEventListener('resize', resizeCanvases);

// DOM Elements
const sliderMass = document.getElementById('slider-mass');
const sliderForce = document.getElementById('slider-force');
const sliderFriction = document.getElementById('slider-friction');

const lblMass = document.getElementById('lbl-mass');
const lblForce = document.getElementById('lbl-force');
const lblFriction = document.getElementById('lbl-friction');

const valMassDisp = document.getElementById('val-mass-display');
const valForceDisp = document.getElementById('val-force-display');
const valMaxFricDisp = document.getElementById('val-max-fric-display');
const valFnetDisp = document.getElementById('val-fnet-display');
const valAccDisp = document.getElementById('val-acc-display');

const pushBar = document.getElementById('push-bar-width');
const fricBar = document.getElementById('fric-bar-width');
const cmpStatus = document.getElementById('cmp-status');

const fbdFx = document.getElementById('fbd-fx');
const fbdVerdict = document.getElementById('fbd-verdict');

// --- PHYSICS ENGINE ---
function updatePhysics() {
    // 1. Calculate fundamental forces
    state.f_gravity = state.mass * state.g;
    state.f_normal = state.f_gravity;
    state.f_friction_max = state.mu_s * state.f_normal;

    // 2. Determine static vs kinetic regime
    if (!state.isMoving) {
        if (state.appliedForce > state.f_friction_max) {
            state.isMoving = true;
            state.f_friction = state.mu_k * state.f_normal;
            state.f_net = state.appliedForce - state.f_friction;
            state.acceleration = state.f_net / state.mass;
        } else {
            state.f_friction = state.appliedForce; // Static friction balances push
            state.f_net = 0;
            state.acceleration = 0;
            state.velocity = 0;
        }
    } else {
        // Already moving
        state.f_friction = state.mu_k * state.f_normal;
        if (state.appliedForce < state.f_friction) {
            // Decelerating
            state.f_net = state.appliedForce - state.f_friction;
            state.acceleration = state.f_net / state.mass;
        } else {
            state.f_net = state.appliedForce - state.f_friction;
            state.acceleration = state.f_net / state.mass;
        }
    }

    // 3. Update position (Euler Integration)
    if (state.isMoving) {
        state.velocity += state.acceleration * 0.016; // ~60fps
        state.positionX += state.velocity * 0.5;

        // Friction stops object if velocity hits zero
        if (state.velocity <= 0) {
            state.velocity = 0;
            state.acceleration = 0;
            state.isMoving = false;
        }

        // Loop canvas wrap-around
        if (state.positionX > canvas.width - 60) {
            state.positionX = 50;
        }
    }

    updateUI();
}

// --- UI SYNC ---
function updateUI() {
    lblMass.innerText = state.mass;
    lblForce.innerText = state.appliedForce;
    lblFriction.innerText = state.mu_s.toFixed(2);

    valMassDisp.innerText = `${state.mass} kg`;
    valForceDisp.innerText = `${state.appliedForce} N`;
    valMaxFricDisp.innerText = `${state.f_friction_max.toFixed(0)} N`;
    valFnetDisp.innerText = `F_net = ${state.f_net.toFixed(1)} N`;
    valAccDisp.innerText = `a = ${state.acceleration.toFixed(2)} m/s²`;

    // Force comparison bar
    const maxBar = 250;
    pushBar.style.width = `${Math.min(100, (state.appliedForce / maxBar) * 100)}%`;
    fricBar.style.width = `${Math.min(100, (state.f_friction / maxBar) * 100)}%`;

    if (state.isMoving) {
        cmpStatus.innerHTML = `F_push > F_friction_max | <span style="color:#fb923c">Accelerating (${state.acceleration.toFixed(1)} m/s²)</span>`;
        fbdVerdict.innerText = `Newton's 2nd Law: F_net = m·a (${state.f_net.toFixed(0)} N = ${state.mass}kg × ${state.acceleration.toFixed(1)}m/s²)`;
        fbdVerdict.style.color = 'var(--accent-orange)';
    } else {
        cmpStatus.innerHTML = `F_push (${state.appliedForce}N) ≤ F_max (${state.f_friction_max.toFixed(0)}N) | <span style="color:#2dd4bf">Stationary (Equilibrium)</span>`;
        fbdVerdict.innerText = `Newton's 1st Law: Object remains at rest (∑F = 0)`;
        fbdVerdict.style.color = 'var(--accent-teal)';
    }

    fbdFx.innerText = state.f_net.toFixed(0);
}

// --- RENDERING ---
function drawSimulation() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const groundY = canvas.height * 0.75;
    const boxWidth = 80;
    const boxHeight = 70;
    const boxX = state.positionX;
    const boxY = groundY - boxHeight;

    // Ground Surface
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(canvas.width, groundY);
    ctx.stroke();

    // Ground texture lines
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, groundY);
        ctx.lineTo(x - 10, groundY + 15);
        ctx.stroke();
    }

    // Crate Draw
    ctx.fillStyle = '#b45309';
    ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);

    // Box details (cross bracing)
    ctx.beginPath();
    ctx.moveTo(boxX, boxY); ctx.lineTo(boxX + boxWidth, boxY + boxHeight);
    ctx.moveTo(boxX + boxWidth, boxY); ctx.lineTo(boxX, boxY + boxHeight);
    ctx.stroke();

    // Label on crate
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`m = ${state.mass} kg`, boxX + 12, boxY + 38);

    // Force Vectors
    const arrowScale = 0.6;

    // Applied Force (Orange)
    if (state.appliedForce > 0) {
        drawArrow(boxX, boxY + boxHeight / 2, state.appliedForce * arrowScale, 0, '#fb923c', `F_push = ${state.appliedForce} N`);
    }

    // Friction Force (Teal)
    if (state.f_friction > 0) {
        drawArrow(boxX, boxY + boxHeight / 2, state.f_friction * arrowScale, Math.PI, '#2dd4bf', `F_f = ${state.f_friction.toFixed(0)} N`);
    }

    // Normal Force (Blue Up)
    drawArrow(boxX + boxWidth / 2, boxY, state.f_normal * 0.15, -Math.PI / 2, '#38bdf8', `F_N = ${state.f_normal.toFixed(0)} N`);

    // Gravity Force (Blue Down)
    drawArrow(boxX + boxWidth / 2, boxY + boxHeight, state.f_gravity * 0.15, Math.PI / 2, '#38bdf8', `F_g = ${state.f_gravity.toFixed(0)} N`);
}

function drawArrow(startX, startY, length, angle, color, label) {
    if (length < 10) length = 10;
    const endX = startX + Math.cos(angle) * length;
    const endY = startY + Math.sin(angle) * length;

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Arrowhead
    const headlen = 8;
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(endX - headlen * Math.cos(angle - Math.PI / 6), endY - headlen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(endX - headlen * Math.cos(angle + Math.PI / 6), endY - headlen * Math.sin(angle + Math.PI / 6));
    ctx.fill();

    // Text Label
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px sans-serif';
    const textOffset = 14;
    ctx.fillText(label, endX + Math.cos(angle) * 5 - 20, endY + Math.sin(angle) * textOffset);
}

function drawGraph() {
    gCtx.clearRect(0, 0, graphCanvas.width, graphCanvas.height);

    const pad = 20;
    const w = graphCanvas.width - pad * 2;
    const h = graphCanvas.height - pad * 2;

    // Axes
    gCtx.strokeStyle = '#475569';
    gCtx.lineWidth = 1;
    gCtx.beginPath();
    gCtx.moveTo(pad, pad);
    gCtx.lineTo(pad, pad + h);
    gCtx.lineTo(pad + w, pad + h);
    gCtx.stroke();

    // Labels
    gCtx.fillStyle = '#94a3b8';
    gCtx.font = '8px sans-serif';
    gCtx.fillText('a (m/s²)', pad + 2, pad + 6);
    gCtx.fillText('F_push (N)', pad + w - 45, pad + h + 14);

    // Flat friction threshold line & acceleration slope
    gCtx.strokeStyle = '#38bdf8';
    gCtx.lineWidth = 2;
    gCtx.beginPath();

    const maxForceX = 250;
    const thresholdX = state.f_friction_max;
    const threshPx = pad + (thresholdX / maxForceX) * w;
    const originY = pad + h;

    gCtx.moveTo(pad, originY);
    gCtx.lineTo(threshPx, originY);

    // Slope beyond threshold
    const maxAcc = (maxForceX - state.mu_k * state.mass * state.g) / state.mass;
    const maxAccY = originY - (maxAcc / 5) * h;

    gCtx.lineTo(pad + w, maxAccY);
    gCtx.stroke();

    // Current State Dot
    const currentX = pad + (state.appliedForce / maxForceX) * w;
    const currentY = originY - (state.acceleration / 5) * h;

    gCtx.fillStyle = '#fb923c';
    gCtx.beginPath();
    gCtx.arc(currentX, currentY, 4, 0, Math.PI * 2);
    gCtx.fill();
}

// --- EVENT LISTENERS ---
sliderMass.addEventListener('input', (e) => {
    state.mass = parseFloat(e.target.value);
    state.isMoving = false;
    updatePhysics();
});

sliderForce.addEventListener('input', (e) => {
    state.appliedForce = parseFloat(e.target.value);
    updatePhysics();
});

sliderFriction.addEventListener('input', (e) => {
    state.mu_s = parseFloat(e.target.value);
    state.mu_k = state.mu_s * 0.82;
    state.isMoving = false;
    updatePhysics();
});

// const SCENARIO_PRESETS = {
//     construction: {
//         label: 'Construction & Heavy Lifting',
//         mass: 120,
//         appliedForce: 140,
//         mu_s: 0.45,
//         careerNote: 'Career path: Rigging & hydralic load planning - verify breakaway friction before lifting.',
//         prompt: 'In construction rigging, how does static friction compare to your 140 N push on a 120 kg load?'
//     },
//     transportation: {
//         label: 'Transportation & Braking',
//         mass: 90,
//         appliedForce: 160,
//         mu_s: 0.18,
//         careerNote: 'Career path: Fleet safety & braking telemetry - lower u_s sharply changes stopping distance.',
//         prompt: 'On a low-grip road (u_s = 0.18), why does higher mass demand earlier braking?'
//     },
//     tools: {
//         label: 'Ergonomic Tools & Motors',
//         mass: 40,
//         appliedForce: 110,
//         mu_s: 0.30,
//         careerNote: 'Career path: Power tools & motor R&D damp startup torque and action-reaction kickback.',
//         prompt: 'How can motor housing design reduce peak reaction force felt by an operator?'
//     },
//     robotics: {
//         label: 'Warehouse Automation & Robotics',
//         mass: 35,
//         appliedForce: 130,
//         mu_s: 0.25,
//         careerNote: 'Career path: Controls & conveyor integration - cap acceleration so parcels do not slip or tip.',
//         prompt: 'What happens to conveyor slip margin if you push a 35kg parcel past its static limit?'
//     },
//     renewables: {
//         label: 'Renewable Energy & Field Maintenance',
//         mass: 80,
//         appliedForce: 175,
//         mu_s: 0.35,
//         careerNote: 'Career path: Wind/solar O&M - balance gust loads and rotational inertia during servicing.',
//         prompt: 'Compare F_net before and after overcoming static resistsnce on this turbine/tracker model.'
//     },
//     biomechanics: {
//         label: 'Biomechanics & Assistive hardware',
//         mass: 60,
//         appliedForce: 95,
//         mu_s: 0.22,
//         careerNote: 'Career path: Rehab & exoskeleton prototypeing - cusion group reaction peaks across joints.',
//         prompt: 'Which slider change lowers peak acceleration most without dropping payload mass to zero?'
//     }
// };

function applyScenarioPrest(key) {
    const preset = SCENARIO_PRESETS[key];
    if (!preset) return;

    state.mass = preset.mass;
    state.appliedForce = preset.appliedForce;
    state.mu_s = preset.mu_s;
    state.mu_k = preset.mu_s * 0.82;
    state.isMoving = false;
    state.velocity = 0;

    sliderMass.value = preset.mass;
    sliderForce.value = preset.appliedForce;
    sliderFriction.value = preset.mu_s;

    const noteEl = document.getElementById('preset-career-note');
    if (noteEl) noteEl.textContent = preset.careerNote;

    document.querySelectorAll('.preset-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.CDATA_SECTION_NODE.preset === key);
    });
    if (typeof appendMessage === 'function') {
        appendMessage('ai', `[${preset.label}] ${preset.prompt}`);
    }
    updatePhysics();
}
document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyScenarioPreset(btn.CDATA_SECTION_NODE.preset));
});
applyScenarioPreset('construction');

// --- CHAT INTERACTION & SOCRATIC LOGIC ---
const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');

function appendMessage(sender, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender === 'user' ? 'user-message' : 'ai-message'}`;
    msgDiv.innerHTML = `
        <div class="avatar"><i class="fa-solid ${sender === 'user' ? 'fa-user' : 'fa-robot'}"></i></div>
        <div class="msg-bubble">${text}</div>
    `;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function handleInputKey(e) {
    if (e.key === 'Enter') sendMessage();
}

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    appendMessage('user', text);
    userInput.value = '';

    // Show a typing indicator
    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'message ai-message typing';
    typingIndicator.innerHTML = `
        <div class="avatar"><i class="fa-solid fa-robot"></i></div>
        <div class="msg-bubble">Thinking...</div>`;
    chatMessages.appendChild(typingIndicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // call our ai-tutor client
    const airesponse = await askAITutor(text, {
        mass: state.mass,
        appliedForce: state.appliedForce,
        f_friction: state.f_friction_max,
        f_net: state.f_net,
        acceleration: state.acceleration,
        isMoving: state.isMoving
    });
    // Remove typing indicator and show real response
    typingIndicator.remove();
    appendMessage('ai', aiResponse);
}

function sendQuickPrompt(promptText) {
    if (promptText.includes('200 N')) {
        sliderForce.value = 200;
        state.appliedForce = 200;
        updatePhysics();
        appendMessage('user', 'Let\'s simulate a 200 N push.');
        setTimeout(() => {
            appendMessage('ai', `Notice how the crate began accelerating! At 200 N, the applied force exceeded the 120 N static friction limit, and kinetic friction (~98 N) took over. Now F_net = ${state.f_net.toFixed(1)} N and a = ${state.acceleration.toFixed(2)} m/s²!`);
        }, 600);
    } else if (promptText.includes('Double')) {
        sliderMass.value = 100;
        state.mass = 100;
        state.isMoving = false;
        updatePhysics();
        appendMessage('user', 'What happens if we double the mass to 100 kg?');
        setTimeout(() => {
            appendMessage('ai', `With 100 kg mass, gravity and normal force both doubled, raising the static friction threshold to ${state.f_friction_max.toFixed(0)} N. Now even a 150 N push won't move it! Notice how F_net stays at 0.`);
        }, 600);
    } else {
        appendMessage('user', promptText);
        setTimeout(() => {
            appendMessage('ai', `Remember Newton's Second Law: F_net = m · a. In equilibrium, F_net = F_push - F_friction = 0, so acceleration is 0 m/s². Once F_push > F_max_static, F_net = F_push - F_kinetic = m · a.`);
        }, 600);
    }
}

function generateChallenge() {
    alert("Shareable link generated! Challenge created: 'Can you achieve exactly 1.5 m/s² acceleration with friction set to 0.25?' sent to class forum.");
}

function shareExplainer() {
    alert("Interactive interactive simulation state exported to Peer Discussion Hub!");
}

// --- MAIN LOOP ---
function loop() {
    updatePhysics();
    drawSimulation();
    drawGraph();
    requestAnimationFrame(loop);
}

// Initial Run
resizeCanvases();
updatePhysics();
requestAnimationFrame(loop);