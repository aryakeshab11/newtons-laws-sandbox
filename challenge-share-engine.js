// challenge-share-engine.js — Interactive target challenges & shareable URL state without modifying app.js
const LAB_CHALLENGES = [
    {
        id: 'acc-1-5',
        title: 'Target Acceleration: 1.50 m/s²',
        description: 'Set μ_s = 0.25, then tune Mass and Applied Force to hit a = 1.50 ± 0.05 m/s².',
        fixedMu: 0.25,
        check: (s) => Math.abs(s.mu_s - 0.25) <= 0.01 && Math.abs(s.acceleration - 1.5) <= 0.05
    },
    {
        id: 'breakaway-edge',
        title: 'Threshold Breakaway (0.10 – 0.35 m/s²)',
        description: 'With Mass = 80 kg, find the minimum push needed to just overcome static friction without exceeding a = 0.35 m/s².',
        fixedMass: 80,
        check: (s) => s.mass === 80 && s.acceleration >= 0.1 && s.acceleration <= 0.35
    },
    {
        id: 'zero-net-heavy',
        title: 'Heavy Equilibrium (∑F = 0)',
        description: 'Apply at least 180 N of force while keeping the crate completely stationary (a = 0 m/s²).',
        check: (s) => s.appliedForce >= 180 && s.acceleration === 0
    },
    {
        id: 'high-speed-sprint',
        title: 'High-Acceleration Sprint (≥ 3.50 m/s²)',
        description: 'Reach an acceleration of at least 3.50 m/s² on a rough surface (μ_s ≥ 0.15).',
        check: (s) => s.mu_s >= 0.15 && s.acceleration >= 3.5
    }
];

let currentChallengeIdx = 0;
let challengeCompleted = false;

function readSimState() {
    const mass = parseFloat(document.getElementById('slider-mass')?.value ?? 50);
    const appliedForce = parseFloat(document.getElementById('slider-force')?.value ?? 100);
    const mu_s = parseFloat(document.getElementById('slider-friction')?.value ?? 0.24);
    const accText = document.getElementById('val-acc-display')?.innerText || '';
    const acceleration = parseFloat(accText.replace(/[^0-9.-]/g, '')) || 0;
    const activePreset = document.querySelector('.preset-btn.active')?.dataset?.preset || 'construction';

    return { mass, appliedForce, mu_s, acceleration, activePreset };
}

function ensureChallengeBanner() {
    const shareBox = document.querySelector('.share-box');
    if (!shareBox) return null;

    let banner = document.getElementById('live-challenge-banner');
    if (!banner) {
        banner = document.createElement('div');
        banner.id = 'live-challenge-banner';
        banner.style.cssText = `
            margin-top: 8px;
            padding: 10px 12px;
            border-radius: 8px;
            background: rgba(15, 23, 42, 0.75);
            border: 1px solid #334155;
            font-size: 12px;
            line-height: 1.4;
            color: #e2e8f0;
        `;
        const socialRow = shareBox.querySelector('.social-activity');
        if (socialRow) {
            shareBox.insertBefore(banner, socialRow);
        } else {
            shareBox.appendChild(banner);
        }
    }
    return banner;
}

function activateChallenge(idx) {
    currentChallengeIdx = idx % LAB_CHALLENGES.length;
    challengeCompleted = false;
    const ch = LAB_CHALLENGES[currentChallengeIdx];

    if (ch.fixedMu !== undefined) {
        const sliderFric = document.getElementById('slider-friction');
        if (sliderFric) {
            sliderFric.value = ch.fixedMu;
            sliderFric.dispatchEvent(new Event('input'));
        }
    }
    if (ch.fixedMass !== undefined) {
        const sliderMass = document.getElementById('slider-mass');
        if (sliderMass) {
            sliderMass.value = ch.fixedMass;
            sliderMass.dispatchEvent(new Event('input'));
        }
    }

    const primaryBtn = document.querySelector('.share-action-btn');
    if (primaryBtn) {
        primaryBtn.innerHTML = `<i class="fa-solid fa-forward"></i> Next Challenge (${currentChallengeIdx + 1}/${LAB_CHALLENGES.length})`;
    }

    evaluateCurrentChallenge();
}

function evaluateCurrentChallenge() {
    const banner = ensureChallengeBanner();
    if (!banner) return;

    const ch = LAB_CHALLENGES[currentChallengeIdx];
    const sim = readSimState();
    const solved = ch.check(sim);

    if (solved && !challengeCompleted) {
        challengeCompleted = true;
    }

    if (challengeCompleted || solved) {
        banner.style.borderColor = '#2dd4bf';
        banner.style.background = 'rgba(45, 212, 191, 0.12)';
        banner.innerHTML = `
            <div style="color:#2dd4bf;font-weight:700;margin-bottom:2px;">
                <i class="fa-solid fa-circle-check"></i> Challenge Solved: ${ch.title}
            </div>
            <div>Current: <strong>a = ${sim.acceleration.toFixed(2)} m/s²</strong> (m = ${sim.mass} kg, F = ${sim.appliedForce} N, μ_s = ${sim.mu_s.toFixed(2)})</div>
        `;
    } else {
        banner.style.borderColor = '#38bdf8';
        banner.style.background = 'rgba(15, 23, 42, 0.75)';
        banner.innerHTML = `
            <div style="color:#38bdf8;font-weight:700;margin-bottom:2px;">
                <i class="fa-solid fa-bullseye"></i> Active Goal: ${ch.title}
            </div>
            <div>${ch.description}</div>
            <div style="margin-top:4px;color:#94a3b8;">Live reading: <strong>a = ${sim.acceleration.toFixed(2)} m/s²</strong></div>
        `;
    }
}

async function copyShareableLabLink() {
    const sim = readSimState();
    const url = new URL(window.location.href);
    url.searchParams.set('preset', sim.activePreset);
    url.searchParams.set('mass', sim.mass);
    url.searchParams.set('force', sim.appliedForce);
    url.searchParams.set('mu', sim.mu_s.toFixed(2));
    url.searchParams.set('challenge', currentChallengeIdx);

    window.history.replaceState({}, '', url.toString());

    const secondaryBtn = document.querySelector('.share-action-btn.secondary');
    const originalHTML = secondaryBtn?.innerHTML;

    try {
        await navigator.clipboard.writeText(url.toString());
        if (secondaryBtn) {
            secondaryBtn.innerHTML = `<i class="fa-solid fa-check"></i> Copied Lab Link! (m=${sim.mass}kg, F=${sim.appliedForce}N)`;
            setTimeout(() => {
                if (secondaryBtn && originalHTML) secondaryBtn.innerHTML = originalHTML;
            }, 2600);
        }
    } catch (_) {
        const banner = ensureChallengeBanner();
        if (banner) {
            banner.innerHTML += `<div style="margin-top:6px;word-break:break-all;color:#fb923c;">Share URL: ${url.toString()}</div>`;
        }
    }
}

function restoreStateFromUrl() {
    const params = new URLSearchParams(window.location.search);
    if (!params.has('mass') && !params.has('force') && !params.has('mu')) return;

    const preset = params.get('preset');
    if (preset) {
        const presetBtn = document.querySelector(`.preset-btn[data-preset="${preset}"]`);
        presetBtn?.click();
    }

    const applyParam = (paramName, sliderId) => {
        const val = params.get(paramName);
        const slider = document.getElementById(sliderId);
        if (val !== null && slider) {
            slider.value = val;
            slider.dispatchEvent(new Event('input'));
        }
    };

    applyParam('mass', 'slider-mass');
    applyParam('force', 'slider-force');
    applyParam('mu', 'slider-friction');

    if (params.has('challenge')) {
        const idx = parseInt(params.get('challenge'), 10);
        if (!Number.isNaN(idx)) currentChallengeIdx = idx % LAB_CHALLENGES.length;
    }
}

function initChallengeShareEngine() {
    // Override the alert() stubs in app.js cleanly
    window.generateChallenge = () => activateChallenge(currentChallengeIdx + 1);
    window.shareExplainer = () => copyShareableLabLink();

    ['slider-mass', 'slider-force', 'slider-friction'].forEach((id) => {
        document.getElementById(id)?.addEventListener('input', evaluateCurrentChallenge);
    });

    restoreStateFromUrl();
    evaluateCurrentChallenge();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChallengeShareEngine);
} else {
    initChallengeShareEngine();
}
