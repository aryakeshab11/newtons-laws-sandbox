// scenario-media-drawer.js — Renders real-world engineering clipUrl videos, fallbacks & career context
import { SCENARIO_PRESETS } from './scenarios.js';

const FIELD_SPECS = {
    construction: {
        role: 'Structural Rigging & Heavy Lift Engineer',
        keyMetric: 'Breakaway Static Threshold (F_max = μ_s · m · g)',
        safetyFactor: '1.5× Static Load Margin'
    },
    transportation: {
        role: 'Vehicle Dynamics & Braking Systems Engineer',
        keyMetric: 'Tire-Road Traction Limit (μ_s = 0.18 Wet/Low-Grip)',
        safetyFactor: 'ABS Slip-Ratio Control'
    },
    tools: {
        role: 'Electro-Mechanical & Power Tool R&D Engineer',
        keyMetric: 'Operator Kickback Reaction (-F_push)',
        safetyFactor: 'Ergonomic Torque Damping'
    },
    robotics: {
        role: 'Industrial Automation & Controls Engineer',
        keyMetric: 'Conveyor Non-Slip Max Acceleration (a_max = μ_s · g)',
        safetyFactor: 'Zero-Parcel-Tip Profile'
    },
    renewables: {
        role: 'Wind & Solar Field Operations Engineer',
        keyMetric: 'Yaw/Tracker Static Breakaway Torque',
        safetyFactor: 'Gust Load Locking'
    },
    biomechanics: {
        role: 'Rehabilitation & Exoskeleton Design Engineer',
        keyMetric: 'Ground-Reaction Force Cushioning',
        safetyFactor: 'Joint Peak Load Reduction'
    }
};

function createDrawerElement() {
    const noteEl = document.getElementById('preset-career-note');
    if (!noteEl) return null;

    let drawer = document.getElementById('scenario-media-drawer');
    if (drawer) return drawer;

    drawer = document.createElement('div');
    drawer.id = 'scenario-media-drawer';
    drawer.style.cssText = `
        margin: 8px 0 12px 0;
        border: 1px solid #334155;
        border-radius: 8px;
        background: rgba(15, 23, 42, 0.72);
        overflow: hidden;
        font-size: 12px;
        color: #e2e8f0;
    `;

    drawer.innerHTML = `
        <div id="drawer-header" style="
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 8px 12px;
            background: rgba(30, 41, 59, 0.85);
            cursor: pointer;
            user-select: none;
        ">
            <span style="font-weight:600;color:#38bdf8;">
                <i class="fa-solid fa-film"></i> <span id="drawer-title">Field Application & Reference Clip</span>
            </span>
            <span style="font-size:11px;color:#94a3b8;">
                <span id="drawer-toggle-label">Expand Clip</span> <i id="drawer-chevron" class="fa-solid fa-chevron-down"></i>
            </span>
        </div>

        <div id="drawer-body" style="display:none;padding:12px;border-top:1px solid #334155;">
            <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:12px;align-items:center;">
                <div id="drawer-media-slot" style="
                    position: relative;
                    border-radius: 6px;
                    overflow: hidden;
                    background: #0f172a;
                    border: 1px solid #1e293b;
                    min-height: 120px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                "></div>

                <div id="drawer-meta-slot" style="display:flex;flex-direction:column;gap:6px;"></div>
            </div>
        </div>
    `;

    noteEl.insertAdjacentElement('afterend', drawer);

    const header = drawer.querySelector('#drawer-header');
    const body = drawer.querySelector('#drawer-body');
    const chevron = drawer.querySelector('#drawer-chevron');
    const toggleLabel = drawer.querySelector('#drawer-toggle-label');

    header.addEventListener('click', () => {
        const isHidden = body.style.display === 'none';
        body.style.display = isHidden ? 'block' : 'none';
        chevron.className = isHidden ? 'fa-solid fa-chevron-up' : 'fa-solid fa-chevron-down';
        toggleLabel.textContent = isHidden ? 'Hide Clip' : 'Expand Clip';
    });

    return drawer;
}

function renderFallbackBlueprint(mediaSlot, presetKey, preset, spec) {
    const fMax = (preset.mu_s * preset.mass * 9.81).toFixed(0);
    mediaSlot.innerHTML = `
        <div style="padding:12px;text-align:left;width:100%;">
            <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.06em;color:#38bdf8;margin-bottom:4px;">
                <i class="fa-solid fa-compass-drafting"></i> Interactive Field Schematic (${presetKey})
            </div>
            <div style="font-size:12px;font-weight:700;color:#f8fafc;margin-bottom:6px;">
                ${preset.label}
            </div>
            <div style="font-size:11px;color:#94a3b8;line-height:1.45;">
                • Load: <strong style="color:#e2e8f0;">${preset.mass} kg</strong> | Push: <strong style="color:#fb923c;">${preset.appliedForce} N</strong><br>
                • Breakaway Threshold: <strong style="color:#2dd4bf;">${fMax} N</strong> (μ_s = ${preset.mu_s})<br>
                • Clip Slot: <code style="color:#cbd5e1;">${preset.clipUrl}</code>
            </div>
        </div>
    `;
}

function updateScenarioDrawer(presetKey) {
    const drawer = createDrawerElement();
    const preset = SCENARIO_PRESETS[presetKey];
    if (!drawer || !preset) return;

    const spec = FIELD_SPECS[presetKey] || {
        role: 'Applied Mechanics Engineer',
        keyMetric: 'Net Force & Friction Threshold',
        safetyFactor: 'Standard Operating Margin'
    };

    const titleEl = drawer.querySelector('#drawer-title');
    const mediaSlot = drawer.querySelector('#drawer-media-slot');
    const metaSlot = drawer.querySelector('#drawer-meta-slot');

    if (titleEl) titleEl.textContent = `${preset.label} — Field Clip & Career Brief`;

    // Attempt to load clipUrl video; seamlessly fall back to engineering schematic card if .mp4 isn't added yet
    mediaSlot.innerHTML = '';
    const video = document.createElement('video');
    video.src = preset.clipUrl;
    video.controls = true;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.style.cssText = 'width:100%;max-height:150px;object-fit:cover;display:block;';

    video.addEventListener('error', () => {
        renderFallbackBlueprint(mediaSlot, presetKey, preset, spec);
    });
    mediaSlot.appendChild(video);

    metaSlot.innerHTML = `
        <div style="font-size:11px;color:#38bdf8;font-weight:700;">
            <i class="fa-solid fa-briefcase"></i> ${spec.role}
        </div>
        <div style="font-size:11px;color:#cbd5e1;">
            <strong>Primary Design Check:</strong> ${spec.keyMetric}
        </div>
        <div style="font-size:11px;color:#94a3b8;">
            <strong>Engineering Standard:</strong> ${spec.safetyFactor}
        </div>
        <button id="drawer-ask-tutor-btn" type="button" style="
            margin-top: 4px;
            padding: 6px 10px;
            border-radius: 6px;
            border: 1px solid #0284c7;
            background: rgba(2, 132, 199, 0.2);
            color: #e0f2fe;
            font-size: 11px;
            font-weight: 600;
            cursor: pointer;
            text-align: left;
        ">
            <i class="fa-solid fa-robot"></i> Explore This Career Scenario with AI Tutor
        </button>
    `;

    metaSlot.querySelector('#drawer-ask-tutor-btn')?.addEventListener('click', () => {
        if (typeof window.sendQuickPrompt === 'function') {
            window.sendQuickPrompt(preset.prompt);
        }
    });
}

function initScenarioMediaDrawer() {
    createDrawerElement();

    const presetButtons = document.querySelectorAll('.preset-btn');
    presetButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            updateScenarioDrawer(btn.dataset.preset);
        });
    });

    const initialPreset = document.querySelector('.preset-btn.active')?.dataset?.preset || 'construction';
    updateScenarioDrawer(initialPreset);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScenarioMediaDrawer);
} else {
    initScenarioMediaDrawer();
}
