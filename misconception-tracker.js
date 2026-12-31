// misconception-tracker.js — Detects common Newton's Laws misconceptions & updates Diagnostic UI
const diagnosticState = {
    masteryScore: 70,
    verifiedConcepts: new Set(),
    activeAlertType: 'neutral'
};

const MISCONCEPTION_RULES = [
    {
        id: 'static-max-myth',
        pattern: /(friction is always|always 120|max friction|friction is higher than push|pushes backward harder)/i,
        title: 'Pitfall Detected: Static Friction Overestimation',
        message: 'Static friction is self-adjusting—it only matches F_push up to F_max, never exceeding F_push to push a stationary crate backward.',
        delta: -5
    },
    {
        id: 'mass-inertia-confusion',
        pattern: /(heavier means more inertia only|gravity pulls sideways|mass stops it without friction)/i,
        title: 'Pitfall Detected: Mass vs. Friction Confusion',
        message: 'On a horizontal surface, higher mass increases Normal Force (F_N = mg), which raises F_max = μ_s·F_N—not just inertia.',
        delta: -4
    },
    {
        id: 'equilibrium-verified',
        pattern: /(balance|equal|oppose|zero net|f_net is 0|matches|cancel)/i,
        title: 'Key Concept Verified: Static Equilibrium',
        message: 'Student identified that static friction matches applied force up to its threshold, keeping ∑F = 0 and a = 0.',
        delta: +8
    },
    {
        id: 'kinetic-drop-verified',
        pattern: /(kinetic|drops|less friction|once moving|overcome|breakaway)/i,
        title: 'Key Concept Verified: Static-to-Kinetic Transition',
        message: 'Student recognized that once F_push > F_max, friction drops to kinetic friction (μ_k < μ_s), producing net acceleration.',
        delta: +10
    }
];

function renderDiagnosticCard(status, title, message) {
    const box = document.getElementById('pitfall-box');
    const textEl = document.getElementById('pitfall-text');
    const scoreEl = document.querySelector('.diagnostic-score .score-num');
    if (!box || !textEl) return;

    const strongEl = box.querySelector('strong');
    const iconEl = box.querySelector('i');

    box.className = status === 'warning'
        ? 'pitfall-alert alert-warning'
        : 'pitfall-alert alert-good';

    if (status === 'warning') {
        box.style.borderColor = '#f59e0b';
        box.style.background = 'rgba(245, 158, 11, 0.12)';
        if (iconEl) iconEl.className = 'fa-solid fa-triangle-exclamation';
    } else {
        box.style.borderColor = '';
        box.style.background = '';
        if (iconEl) iconEl.className = 'fa-solid fa-circle-check';
    }

    if (strongEl) strongEl.textContent = `${title}:`;
    textEl.textContent = message;

    diagnosticState.masteryScore = Math.max(0, Math.min(100, diagnosticState.masteryScore));
    if (scoreEl) scoreEl.textContent = `${diagnosticState.masteryScore}%`;
}

function evaluateChatInput(text) {
    for (const rule of MISCONCEPTION_RULES) {
        if (rule.pattern.test(text)) {
            if (!diagnosticState.verifiedConcepts.has(rule.id)) {
                diagnosticState.verifiedConcepts.add(rule.id);
                diagnosticState.masteryScore += rule.delta;
            }
            renderDiagnosticCard(
                rule.delta < 0 ? 'warning' : 'good',
                rule.title,
                rule.message
            );
            return;
        }
    }
}

function evaluateSliderExperiment() {
    const mass = parseFloat(document.getElementById('slider-mass')?.value ?? 50);
    const force = parseFloat(document.getElementById('slider-force')?.value ?? 100);
    const mu = parseFloat(document.getElementById('slider-friction')?.value ?? 0.24);
    const fMax = mu * mass * 9.81;

    if (mu === 0 && force > 0 && !diagnosticState.verifiedConcepts.has('frictionless-test')) {
        diagnosticState.verifiedConcepts.add('frictionless-test');
        diagnosticState.masteryScore += 7;
        renderDiagnosticCard(
            'good',
            'Experiment Verified: Frictionless Surface (μ_s = 0)',
            `With zero friction, any non-zero push (${force} N) immediately creates net force and acceleration (Newton's 1st & 2nd Laws).`
        );
    } else if (force > 0 && force <= fMax && !diagnosticState.verifiedConcepts.has('sub-threshold-test')) {
        diagnosticState.verifiedConcepts.add('sub-threshold-test');
        diagnosticState.masteryScore += 6;
        renderDiagnosticCard(
            'good',
            'Experiment Verified: Sub-Threshold Force',
            `F_push (${force} N) ≤ F_max (${fMax.toFixed(0)} N). Static friction matches ${force} N exactly, so F_net remains 0 N.`
        );
    }
}

function initMisconceptionTracker() {
    renderDiagnosticCard(
        'good',
        'Diagnostic Ready',
        'Adjust sliders or explain your reasoning in the AI Tutor chat to verify Newton’s Laws mastery.'
    );

    ['slider-mass', 'slider-force', 'slider-friction'].forEach((id) => {
        document.getElementById(id)?.addEventListener('change', evaluateSliderExperiment);
    });

    // Observe new user messages appended to #chat-messages without touching app.js
    const chatContainer = document.getElementById('chat-messages');
    if (chatContainer) {
        const observer = new MutationObserver((mutations) => {
            for (const m of mutations) {
                m.addedNodes.forEach((node) => {
                    if (node.nodeType === 1 && node.classList.contains('user-message')) {
                        const msgText = node.querySelector('.msg-bubble')?.textContent || '';
                        evaluateChatInput(msgText);
                    }
                });
            }
        });
        observer.observe(chatContainer, { childList: true });
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMisconceptionTracker);
} else {
    initMisconceptionTracker();
}
