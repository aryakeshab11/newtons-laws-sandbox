// incline-ramp-engine.js — 2D Inclined Plane Physics & Vector Decomposition (θ = 0° to 45°)
const inclineState = {
    angleDeg: 0,
    sPosition: 140, // distance along ramp in px
    velocity: 0,
    isMoving: false,
    g: 9.81
};

function computeInclinePhysics() {
    const mass = parseFloat(document.getElementById('slider-mass')?.value ?? 50);
    const appliedForce = parseFloat(document.getElementById('slider-force')?.value ?? 100);
    const mu_s = parseFloat(document.getElementById('slider-friction')?.value ?? 0.24);
    const mu_k = mu_s * 0.82;
    const rad = (inclineState.angleDeg * Math.PI) / 180;

    const f_gravity = mass * inclineState.g;
    const f_g_perp = f_gravity * Math.cos(rad);      // mg cos(θ)
    const f_g_parallel = f_gravity * Math.sin(rad);  // mg sin(θ) pulls down-slope
    const f_normal = f_g_perp;
    const f_friction_max = mu_s * f_normal;

    // Net driving force along the ramp (positive = up-ramp, negative = down-ramp)
    const f_drive = appliedForce - f_g_parallel;

    let f_friction = 0;
    let f_net = 0;
    let acceleration = 0;

    if (!inclineState.isMoving) {
        if (Math.abs(f_drive) > f_friction_max) {
            inclineState.isMoving = true;
            const dir = Math.sign(f_drive);
            f_friction = -dir * (mu_k * f_normal);
            f_net = f_drive + f_friction;
            acceleration = f_net / mass;
        } else {
            f_friction = -f_drive; // Static friction balances net drive up to F_max
            f_net = 0;
            acceleration = 0;
            inclineState.velocity = 0;
        }
    } else {
        const dir = inclineState.velocity !== 0 ? Math.sign(inclineState.velocity) : Math.sign(f_drive);
        f_friction = -dir * (mu_k * f_normal);
        f_net = f_drive + f_friction;
        acceleration = f_net / mass;
    }

    // Integrate motion along ramp
    if (inclineState.isMoving) {
        const prevVel = inclineState.velocity;
        inclineState.velocity += acceleration * 0.016;
        inclineState.sPosition += inclineState.velocity * 0.5;

        // Stop cleanly if velocity crosses zero and driving force cannot overcome static friction
        if (prevVel !== 0 && Math.sign(inclineState.velocity) !== Math.sign(prevVel) && Math.abs(f_drive) <= f_friction_max) {
            inclineState.velocity = 0;
            acceleration = 0;
            f_net = 0;
            inclineState.isMoving = false;
        }
    }

    return {
        mass,
        appliedForce,
        mu_s,
        angleDeg: inclineState.angleDeg,
        rad,
        f_gravity,
        f_g_perp,
        f_g_parallel,
        f_normal,
        f_friction_max,
        f_friction,
        f_net,
        acceleration,
        isMoving: inclineState.isMoving
    };
}

function syncInclineDOM(p) {
    const valMaxFric = document.getElementById('val-max-fric-display');
    const valFnet = document.getElementById('val-fnet-display');
    const valAcc = document.getElementById('val-acc-display');
    const cmpStatus = document.getElementById('cmp-status');
    const fbdFx = document.getElementById('fbd-fx');
    const fbdVerdict = document.getElementById('fbd-verdict');

    if (valMaxFric) valMaxFric.innerText = `${p.f_friction_max.toFixed(0)} N`;
    if (valFnet) valFnet.innerText = `F_net = ${p.f_net.toFixed(1)} N`;
    if (valAcc) valAcc.innerText = `a = ${p.acceleration.toFixed(2)} m/s²`;
    if (fbdFx) fbdFx.innerText = p.f_net.toFixed(1);

    if (cmpStatus) {
        cmpStatus.innerHTML = `θ = ${p.angleDeg}° | mg·sinθ = ${p.f_g_parallel.toFixed(0)}N | F_N = ${p.f_normal.toFixed(0)}N`;
    }

    if (fbdVerdict) {
        if (p.isMoving) {
            const dirLabel = p.velocity >= 0 ? 'Up-Ramp' : 'Sliding Down-Ramp';
            fbdVerdict.innerText = `Incline 2nd Law (${dirLabel}): F_net = F_push - mg·sinθ ± F_f = ${p.f_net.toFixed(1)} N`;
            fbdVerdict.style.color = '#fb923c';
        } else {
            fbdVerdict.innerText = `Incline Equilibrium (θ=${p.angleDeg}°): Static friction holds |F_push - mg·sinθ| ≤ ${p.f_friction_max.toFixed(0)} N`;
            fbdVerdict.style.color = '#2dd4bf';
        }
    }
}

function drawVector(ctx, x1, y1, len, angle, color, label, dashed = false) {
    const safeLen = Math.max(12, Math.abs(len));
    const dirAngle = len >= 0 ? angle : angle + Math.PI;
    const x2 = x1 + Math.cos(dirAngle) * safeLen;
    const y2 = y1 + Math.sin(dirAngle) * safeLen;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.5;
    if (dashed) ctx.setLineDash([4, 4]);

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);

    const head = 7;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(dirAngle - Math.PI / 6), y2 - head * Math.sin(dirAngle - Math.PI / 6));
    ctx.lineTo(x2 - head * Math.cos(dirAngle + Math.PI / 6), y2 - head * Math.sin(dirAngle + Math.PI / 6));
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText(label, x2 + 6, y2 + 4);
    ctx.restore();
}

function renderInclineScene(canvas, ctx, p) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const baseStartX = 60;
    const baseStartY = canvas.height * 0.84;
    const rampLen = Math.min(canvas.width - 110, 560);
    const rad = p.rad;

    // Wrap crate position along ramp bounds
    if (inclineState.sPosition > rampLen - 90) inclineState.sPosition = 40;
    if (inclineState.sPosition < 20) inclineState.sPosition = rampLen - 110;

    const topX = baseStartX + Math.cos(rad) * rampLen;
    const topY = baseStartY - Math.sin(rad) * rampLen;

    // 1. Draw Wedge / Ramp Triangle
    ctx.save();
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(baseStartX, baseStartY);
    ctx.lineTo(topX, topY);
    ctx.lineTo(topX, baseStartY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Angle arc indicator
    ctx.strokeStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(baseStartX, baseStartY, 46, -rad, 0);
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`θ = ${p.angleDeg}°`, baseStartX + 54, baseStartY - 8);
    ctx.restore();

    // 2. Draw Rotated Crate on Ramp
    const s = inclineState.sPosition;
    const contactX = baseStartX + Math.cos(rad) * s;
    const contactY = baseStartY - Math.sin(rad) * s;
    const boxW = 76;
    const boxH = 64;

    ctx.save();
    ctx.translate(contactX, contactY);
    ctx.rotate(-rad);

    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, -boxH, boxW, boxH);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, -boxH, boxW, boxH);

    // Cross bracing
    ctx.beginPath();
    ctx.moveTo(0, -boxH);
    ctx.lineTo(boxW, 0);
    ctx.moveTo(boxW, -boxH);
    ctx.lineTo(0, 0);
    ctx.stroke();

    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`m = ${p.mass} kg`, 10, -boxH / 2 + 4);
    ctx.restore();

    // 3. Draw 2D Force Vectors from Crate Center of Mass
    const cx = contactX + Math.cos(rad) * (boxW / 2) - Math.sin(rad) * (boxH / 2);
    const cy = contactY - Math.sin(rad) * (boxW / 2) - Math.cos(rad) * (boxH / 2);

    const upRampAngle = -rad;
    const downRampAngle = Math.PI - rad;
    const normalAngle = -Math.PI / 2 - rad;
    const perpDownAngle = Math.PI / 2 - rad;

    // Applied Push (Up-ramp, Orange)
    if (p.appliedForce > 0) {
        drawVector(ctx, cx, cy, p.appliedForce * 0.55, upRampAngle, '#fb923c', `F_push = ${p.appliedForce}N`);
    }

    // Normal Force (Perpendicular out of ramp, Sky Blue)
    drawVector(ctx, cx, cy, p.f_normal * 0.14, normalAngle, '#38bdf8', `F_N = ${p.f_normal.toFixed(0)}N`);

    // Total Gravity (Straight down, Slate/Blue)
    drawVector(ctx, cx, cy, p.f_gravity * 0.14, Math.PI / 2, '#94a3b8', `F_g = ${p.f_gravity.toFixed(0)}N`);

    // Gravity Components (Dashed Yellow/Purple)
    drawVector(ctx, cx, cy, p.f_g_parallel * 0.55, downRampAngle, '#facc15', `mg·sinθ = ${p.f_g_parallel.toFixed(0)}N`, true);
    drawVector(ctx, cx, cy, p.f_g_perp * 0.14, perpDownAngle, '#c084fc', `mg·cosθ = ${p.f_g_perp.toFixed(0)}N`, true);

    // Friction Vector (Teal)
    if (Math.abs(p.f_friction) > 0.5) {
        const fricAngle = p.f_friction >= 0 ? upRampAngle : downRampAngle;
        drawVector(ctx, cx, cy, Math.abs(p.f_friction) * 0.55, fricAngle, '#2dd4bf', `F_f = ${Math.abs(p.f_friction).toFixed(0)}N`);
    }
}

function injectInclineControl() {
    const controlsContainer = document.querySelector('.controls-container');
    if (!controlsContainer || document.getElementById('slider-incline')) return;

    const group = document.createElement('div');
    group.className = 'control-group';
    group.innerHTML = `
        <label>Ramp Angle (θ): <span id="lbl-incline">0</span>°</label>
        <input type="range" id="slider-incline" min="0" max="45" step="1" value="0">
    `;

    const comparisonBox = controlsContainer.querySelector('.force-comparison');
    if (comparisonBox) {
        controlsContainer.insertBefore(group, comparisonBox);
    } else {
        controlsContainer.appendChild(group);
    }

    const slider = document.getElementById('slider-incline');
    const lbl = document.getElementById('lbl-incline');

    slider?.addEventListener('input', (e) => {
        inclineState.angleDeg = parseFloat(e.target.value);
        inclineState.isMoving = false;
        inclineState.velocity = 0;
        if (lbl) lbl.innerText = inclineState.angleDeg;
    });

    ['slider-mass', 'slider-friction'].forEach((id) => {
        document.getElementById(id)?.addEventListener('input', () => {
            inclineState.isMoving = false;
            inclineState.velocity = 0;
        });
    });
}

function initInclineEngine() {
    const canvas = document.getElementById('physics-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    injectInclineControl();

    function inclineLoop() {
        if (inclineState.angleDeg > 0) {
            const p = computeInclinePhysics();
            syncInclineDOM(p);
            renderInclineScene(canvas, ctx, p);
        }
        requestAnimationFrame(inclineLoop);
    }
    requestAnimationFrame(inclineLoop);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInclineEngine);
} else {
    initInclineEngine();
}
