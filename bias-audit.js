// bias-audit.js — Real-time Math Grounding, Anti-Sycophancy & Fairness Audit for Students & Mentors
const auditLog = [];

const BIAS_AND_TONE_CHECKS = [
    {
        id: 'ability-condescension',
        label: 'Supportive Tone',
        pattern: /\b(obviously|trivial|as i already said|easy enough|basic mistake|simply put)\b/i,
        warning: 'Condescending phrasing detected; feedback should critique the physics model, not student ability.'
    },
    {
        id: 'gender-stereotype',
        label: 'Inclusive Career Framing',
        pattern: /\b(he will|his tools|manpower|workman|craftsman|mankind|guys)\b/i,
        warning: 'Gendered career terminology detected; use gender-neutral engineering terms (e.g., operator, technician, team).'
    }
];

function getGroundTruthTelemetry() {
    const mass = parseFloat(document.getElementById('slider-mass')?.value ?? 50);
    const appliedForce = parseFloat(document.getElementById('slider-force')?.value ?? 100);
    const mu_s = parseFloat(document.getElementById('slider-friction')?.value ?? 0.24);
    const fnetText = document.getElementById('val-fnet-display')?.innerText || '';
    const accText = document.getElementById('val-acc-display')?.innerText || '';

    const f_net = parseFloat(fnetText.replace(/[^0-9.-]/g, '')) || 0;
    const acceleration = parseFloat(accText.replace(/[^0-9.-]/g, '')) || 0;
    const f_max = mu_s * mass * 9.81;

    return { mass, appliedForce, mu_s, f_max, f_net, acceleration, isMoving: acceleration > 0 };
}

function auditAiResponse(text, truth) {
    const flags = [];

    // 1. Tone & Career Stereotype Checks
    for (const rule of BIAS_AND_TONE_CHECKS) {
        if (rule.pattern.test(text)) {
            flags.push({ type: 'fairness', label: rule.label, detail: rule.warning });
        }
    }

    // 2. Anti-Sycophancy / Equilibrium Contradiction Check
    const claimsMovingWhenStationary =
        !truth.isMoving && /\b(crate is accelerating|currently accelerating|moving forward)\b/i.test(text);
    const claimsStationaryWhenMoving =
        truth.isMoving && /\b(remains at rest|completely stationary|not moving)\b/i.test(text);

    if (claimsMovingWhenStationary || claimsStationaryWhenMoving) {
        flags.push({
            type: 'grounding',
            label: 'State Sync Mismatch',
            detail: `AI text conflicts with live motion state (${truth.isMoving ? 'Moving' : 'Stationary'}).`
        });
    }

    // 3. Numerical Grounding Check (checks if F_net cited in N contradicts live F_net)
    const fnetMention = text.match(/f_?net\s*(?:=|is|of)?\s*(-?\d+(?:\.\d+)?)\s*n/i);
    if (fnetMention) {
        const citedFnet = parseFloat(fnetMention[1]);
        if (Math.abs(citedFnet - truth.f_net) > 2.0) {
            flags.push({
                type: 'math',
                label: 'Math Drift Detected',
                detail: `AI cited F_net = ${citedFnet} N, but live simulation F_net = ${truth.f_net.toFixed(1)} N.`
            });
        }
    }

    const entry = {
        timestamp: new Date().toISOString(),
        telemetrySnapshot: truth,
        passed: flags.length === 0,
        flags
    };
    auditLog.push(entry);
    return entry;
}

function attachAuditBadge(bubbleEl, auditResult) {
    if (!bubbleEl || bubbleEl.querySelector('.ai-audit-pill')) return;

    const pill = document.createElement('div');
    pill.className = 'ai-audit-pill';
    pill.style.cssText = `
        margin-top: 8px;
        padding-top: 6px;
        border-top: 1px solid rgba(148, 163, 184, 0.2);
        font-size: 11px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        color: ${auditResult.passed ? '#2dd4bf' : '#fbbf24'};
    `;

    if (auditResult.passed) {
        pill.innerHTML = `
            <span><i class="fa-solid fa-shield-check"></i> Math & Fairness Audit: <strong>Verified</strong></span>
            <span style="color:#64748b;">F_net=${auditResult.telemetrySnapshot.f_net.toFixed(0)}N</span>
        `;
    } else {
        const summary = auditResult.flags.map((f) => f.label).join(' • ');
        pill.title = auditResult.flags.map((f) => f.detail).join('\n');
        pill.innerHTML = `
            <span><i class="fa-solid fa-triangle-exclamation"></i> Mentor Review Flag: <strong>${summary}</strong></span>
            <span style="color:#94a3b8;text-decoration:underline;cursor:help;">Details</span>
        `;
    }

    bubbleEl.appendChild(pill);
}

function injectMentorAuditExportButton() {
    const diagBox = document.querySelector('.diagnostic-box');
    if (!diagBox || document.getElementById('mentor-audit-btn')) return;

    const btn = document.createElement('button');
    btn.id = 'mentor-audit-btn';
    btn.type = 'button';
    btn.style.cssText = `
        margin-top: 10px;
        width: 100%;
        padding: 7px 10px;
        border-radius: 6px;
        border: 1px solid #334155;
        background: rgba(30, 41, 59, 0.8);
        color: #cbd5e1;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
    `;
    btn.innerHTML = `<i class="fa-solid fa-file-shield"></i> Export Mentor AI Ethics & Math Audit (.json)`;

    btn.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(auditLog, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mentor-audit-log-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    });

    diagBox.appendChild(btn);
}

function initBiasAudit() {
    window.getMentorAuditReport = () => [...auditLog];
    injectMentorAuditExportButton();

    const chatContainer = document.getElementById('chat-messages');
    if (!chatContainer) return;

    const processNode = (node) => {
        if (node.nodeType !== 1 || !node.classList.contains('ai-message')) return;
        const bubble = node.querySelector('.msg-bubble');
        if (!bubble) return;

        // Wait briefly if tutor-bridge is still streaming/replacing "Analyzing force vectors..."
        const checkReady = () => {
            const rawText = bubble.textContent.trim();
            if (!rawText || rawText.includes('Analyzing force vectors')) {
                setTimeout(checkReady, 250);
                return;
            }
            const truth = getGroundTruthTelemetry();
            const result = auditAiResponse(rawText, truth);
            attachAuditBadge(bubble, result);
        };
        checkReady();
    };

    const observer = new MutationObserver((mutations) => {
        mutations.forEach((m) => m.addedNodes.forEach(processNode));
    });
    observer.observe(chatContainer, { childList: true });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBiasAudit);
} else {
    initBiasAudit();
}
