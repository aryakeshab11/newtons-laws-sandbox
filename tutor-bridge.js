// tutor-bridge.js — Connects the existing chat UI to askAITutor() without modifying app.js
import { SCENARIO_PRESETS } from './scenarios.js';

function getLivePhysicsSnapshot() {
    const mass = parseFloat(document.getElementById('slider-mass')?.value ?? 50);
    const appliedForce = parseFloat(document.getElementById('slider-force')?.value ?? 100);
    const mu_s = parseFloat(document.getElementById('slider-friction')?.value ?? 0.24);
    const mu_k = mu_s * 0.82;
    const g = 9.81;

    const f_gravity = mass * g;
    const f_normal = f_gravity;
    const f_friction_max = mu_s * f_normal;

    const activePresetBtn = document.querySelector('.preset-btn.active');
    const activePresetKey = activePresetBtn?.dataset?.preset || 'construction';
    const activeScenario = SCENARIO_PRESETS[activePresetKey]?.label || activePresetKey;

    const fnetText = document.getElementById('val-fnet-display')?.innerText || '';
    const accText = document.getElementById('val-acc-display')?.innerText || '';
    const f_net = parseFloat(fnetText.replace(/[^0-9.-]/g, '')) || 0;
    const acceleration = parseFloat(accText.replace(/[^0-9.-]/g, '')) || 0;

    return {
        mass,
        appliedForce,
        mu_s,
        mu_k,
        f_friction_max,
        f_friction: f_net > 0 ? mu_k * f_normal : Math.min(appliedForce, f_friction_max),
        f_net,
        acceleration,
        isMoving: acceleration > 0 || f_net > 0,
        activeScenario
    };
}

function renderChatBubble(sender, text) {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return null;

    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender === 'user' ? 'user-message' : 'ai-message'}`;
    msgDiv.innerHTML = `
        <div class="avatar"><i class="fa-solid ${sender === 'user' ? 'fa-user' : 'fa-robot'}"></i></div>
        <div class="msg-bubble">${text}</div>
    `;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return msgDiv;
}

async function handleLiveTutorSend(customText = null) {
    const userInput = document.getElementById('user-input');
    const text = (customText ?? userInput?.value ?? '').trim();
    if (!text) return;

    renderChatBubble('user', text);
    if (!customText && userInput) userInput.value = '';

    const thinkingBubble = renderChatBubble('ai', '<em>Analyzing force vectors...</em>');
    const physicsSnapshot = getLivePhysicsSnapshot();

    // Uses askAITutor from ai-tutor.js (loaded globally or imported)
    const reply = typeof window.askAITutor === 'function'
        ? await window.askAITutor(text, physicsSnapshot)
        : 'AI Tutor script is not loaded yet—check script order in index.html.';

    if (thinkingBubble) {
        const bubbleBody = thinkingBubble.querySelector('.msg-bubble');
        if (bubbleBody) bubbleBody.textContent = reply;
    }
}

function initTutorBridge() {
    // Override inline HTML handlers cleanly
    window.sendMessage = () => handleLiveTutorSend();
    window.handleInputKey = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleLiveTutorSend();
        }
    };

    const originalQuickPrompt = window.sendQuickPrompt;
    window.sendQuickPrompt = (promptText) => {
        // Let app.js apply any slider changes first if it exists, or trigger AI directly
        if (promptText.includes('200 N')) {
            const slider = document.getElementById('slider-force');
            if (slider) {
                slider.value = 200;
                slider.dispatchEvent(new Event('input'));
            }
        } else if (promptText.includes('Double')) {
            const slider = document.getElementById('slider-mass');
            if (slider) {
                slider.value = 100;
                slider.dispatchEvent(new Event('input'));
            }
        } else if (typeof originalQuickPrompt === 'function' && !window.askAITutor) {
            return originalQuickPrompt(promptText);
        }

        handleLiveTutorSend(promptText);
    };
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTutorBridge);
} else {
    initTutorBridge();
}
