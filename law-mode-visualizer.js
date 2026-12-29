// law-mode-visualizer.js — Renders Newton's 1st, 2nd, and 3rd Law overlays on #physics-canvas
const lawState = {
    mode: '1st', // '1st' | '2nd' | '3rd'
    ghostTrail: []
};

function readCurrentPhysics() {
    const mass = parseFloat(document.getElementById('slider-mass')?.value ?? 50);
    const appliedForce = parseFloat(document.getElementById('slider-force')?.value ?? 100);
    const mu_s = parseFloat(document.getElementById('slider-friction')?.value ?? 0.24);
    const mu_k = mu_s * 0.82;
    const g = 9.81;

    const f_normal = mass * g;
    const f_friction_max = mu_s * f_normal;
    const fnetText = document.getElementById('val-fnet-display')?.innerText || '';
    const accText = document.getElementById('val-acc-display')?.innerText || '';

    const f_net = parseFloat(fnetText.replace(/[^0-9.-]/g, '')) || 0;
    const acceleration = parseFloat(accText.replace(/[^0-9.-]/g, '')) || 0;
    const isMoving = acceleration > 0 || f_net > 0;
    const f_friction = isMoving ? mu_k * f_normal : Math.min(appliedForce, f_friction_max);

    return { mass, appliedForce, mu_s, f_normal, f_friction_max, f_friction, f_net, acceleration, isMoving };
}

function drawOverlayArrow(ctx, startX, startY, length, angle, color, label, dashed = false) {
    const safeLen = Math.max(12, length);
    const endX = startX + Math.cos(angle) * safeLen;
    const endY = startY + Math.sin(angle) * safeLen;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.5;
    if (dashed) ctx.setLineDash([5, 4]);

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Arrowhead
    const head = 7;
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(endX - head * Math.cos(angle - Math.PI / 6), endY - head * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(endX - head * Math.cos(angle + Math.PI / 6), endY - head * Math.sin(angle + Math.PI / 6));
    ctx.fill();

    // Label
    ctx.font = 'bold 10px sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(label, endX - 24, endY + (Math.sin(angle) >= 0 ? 14 : -8));
    ctx.restore();
}

function detectCrateBounds(ctx, canvas) {
    // Matches groundY = canvas.height * 0.75 and boxHeight = 70 in app.js
    const groundY = canvas.height * 0.75;
    const boxWidth = 80;
    const boxHeight = 70;
    const boxY = groundY - boxHeight;

    // Sample horizontal band along the crate to locate its current X position
    const sampleY = Math.floor(boxY + boxHeight * 0.5);
    let boxX = 150;
    try {
        const row = ctx.getImageData(0, sampleY, canvas.width, 1).data;
        for (let x = 0; x < canvas.width - boxWidth; x++) {
            const idx = x * 4;
            // Crate fill in app.js is #b45309 -> R:180, G:83, B:9
            if (row[idx] > 160 && row[idx + 1] > 65 && row[idx + 1] < 105 && row[idx + 2] < 30) {
                boxX = x;
                break;
            }
        }
    } catch (_) {
        // Fallback if canvas is tainted
    }

    return { boxX, boxY, boxWidth, boxHeight, groundY };
}

function renderLawOverlay(canvas, ctx) {
    const p = readCurrentPhysics();
    const { boxX, boxY, boxWidth, boxHeight, groundY } = detectCrateBounds(ctx, canvas);

    ctx.save();

    if (lawState.mode === '1st') {
        // 1st Law: Inertia & Equilibrium Ring + Motion Trail
        if (p.isMoving) {
            lawState.ghostTrail.push({ x: boxX, y: boxY });
            if (lawState.ghostTrail.length > 10) lawState.ghostTrail.shift();
        } else {
            lawState.ghostTrail = [];
        }

        lawState.ghostTrail.forEach((pt, i) => {
            const alpha = ((i + 1) / lawState.ghostTrail.length) * 0.22;
            ctx.strokeStyle = `rgba(45, 212, 191, ${alpha.toFixed(2)})`;
            ctx.lineWidth = 2;
            ctx.strokeRect(pt.x, pt.y, boxWidth, boxHeight);
        });

        // Equilibrium halo when F_net === 0
        if (!p.isMoving) {
            ctx.strokeStyle = '#2dd4bf';
            ctx.setLineDash([6, 4]);
            ctx.lineWidth = 2;
            ctx.strokeRect(boxX - 6, boxY - 6, boxWidth + 12, boxHeight + 12);
            ctx.setLineDash([]);
            ctx.fillStyle = '#2dd4bf';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('INERTIA: ∑F = 0 (At Rest)', boxX - 18, boxY - 14);
        }
    }

    if (lawState.mode === '2nd') {
        // 2nd Law: F_net = m · a HUD Banner & Proportional Acceleration Vector
        const barW = Math.min(240, Math.max(0, p.acceleration * 45));
        ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
        ctx.fillRect(14, 14, 275, 48);
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(14, 14, 275, 48);

        ctx.fillStyle = '#fb923c';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(`2nd Law: a = F_net / m = ${p.f_net.toFixed(1)}N / ${p.mass}kg = ${p.acceleration.toFixed(2)} m/s²`, 22, 33);

        ctx.fillStyle = '#334155';
        ctx.fillRect(22, 42, 240, 8);
        ctx.fillStyle = '#fb923c';
        ctx.fillRect(22, 42, barW, 8);
    }

    if (lawState.mode === '3rd') {
        // 3rd Law: Action–Reaction Force Pairs (Pusher & Ground Surface)
        const scale = 0.55;

        // 1. Reaction force pushed back onto the actuator/hand (left of crate)
        if (p.appliedForce > 0) {
            ctx.fillStyle = '#64748b';
            ctx.fillRect(boxX - 18, boxY + 18, 14, 34); // Actuator block
            drawOverlayArrow(
                ctx,
                boxX - 18,
                boxY + boxHeight / 2,
                p.appliedForce * scale,
                Math.PI,
                '#f43f5e',
                `Reaction on Pusher: -${p.appliedForce} N`,
                true
            );
        }

        // 2. Reaction shear force exerted by crate onto the ground (below groundY)
        if (p.f_friction > 0) {
            drawOverlayArrow(
                ctx,
                boxX + boxWidth / 2,
                groundY + 12,
                p.f_friction * scale,
                0,
                '#a855f7',
                `Crate on Ground: +${p.f_friction.toFixed(0)} N`,
                true
            );
        }

        // 3. Reaction downward force on ground (-F_N)
        drawOverlayArrow(
            ctx,
            boxX + boxWidth / 2 + 14,
            groundY + 6,
            p.f_normal * 0.14,
            Math.PI / 2,
            '#38bdf8',
            `Crate on Floor: -${p.f_normal.toFixed(0)} N`,
            true
        );
    }

    ctx.restore();
}

function injectLawSwitcherUI(canvas) {
    const parent = canvas.parentElement;
    if (!parent || document.getElementById('law-mode-bar')) return;

    if (getComputedStyle(parent).position === 'static') {
        parent.style.position = 'relative';
    }

    const bar = document.createElement('div');
    bar.id = 'law-mode-bar';
    bar.style.cssText = `
        position: absolute;
        top: 12px;
        right: 12px;
        display: flex;
        gap: 6px;
        background: rgba(15, 23, 42, 0.85);
        padding: 5px;
        border-radius: 8px;
        border: 1px solid #334155;
        z-index: 10;
    `;

    const modes = [
        { id: '1st', label: '1st Law: Inertia' },
        { id: '2nd', label: '2nd Law: F = ma' },
        { id: '3rd', label: '3rd Law: Pairs' }
    ];

    modes.forEach((m) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = m.label;
        btn.dataset.law = m.id;
        btn.style.cssText = `
            padding: 5px 10px;
            font-size: 11px;
            font-weight: 600;
            border-radius: 6px;
            border: 1px solid transparent;
            cursor: pointer;
            background: ${lawState.mode === m.id ? '#0284c7' : 'transparent'};
            color: #f8fafc;
        `;

        btn.addEventListener('click', () => {
            lawState.mode = m.id;
            bar.querySelectorAll('button').forEach((b) => {
                b.style.background = b.dataset.law === m.id ? '#0284c7' : 'transparent';
            });
        });

        bar.appendChild(btn);
    });

    parent.appendChild(bar);
}

function initLawVisualizer() {
    const canvas = document.getElementById('physics-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    injectLawSwitcherUI(canvas);

    function overlayLoop() {
        renderLawOverlay(canvas, ctx);
        requestAnimationFrame(overlayLoop);
    }
    requestAnimationFrame(overlayLoop);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLawVisualizer);
} else {
    initLawVisualizer();
}
