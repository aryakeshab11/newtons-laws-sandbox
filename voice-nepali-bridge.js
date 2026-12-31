// voice-nepali-bridge.js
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
  const f_net = Math.max(0, appliedForce - f_friction_max);
  const acceleration = f_net / mass;
  const activePresetBtn = document.querySelector('.preset-btn.active');
  const presetKey = activePresetBtn?.dataset?.preset || 'construction';

  return {
    mass,
    appliedForce,
    mu_s,
    mu_k,
    f_friction_max,
    f_net,
    acceleration,
    isMoving: f_net > 0,
    scenario: SCENARIO_PRESETS[presetKey]?.label || presetKey
  };
}

export function speakNepali(text) {
  if (!('speechSynthesis' in window) || !text) return;
  window.speechSynthesis.cancel(); // Barge-in: stop previous utterance

  const utter = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const nepaliVoice =
    voices.find((v) => v.lang.toLowerCase().startsWith('ne')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('hi'));

  if (nepaliVoice) utter.voice = nepaliVoice;
  utter.lang = 'ne-NP';
  utter.rate = 0.95; // Slightly slower for natural tutoring clarity
  window.speechSynthesis.speak(utter);
}

export function startNepaliVoiceTurn({ onTranscript, onReply, onError } = {}) {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    onError?.('Speech recognition is not supported in this browser. Try Chrome.');
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'ne-NP';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = async (event) => {
    const transcript = event.results[0][0].transcript;
    onTranscript?.(transcript);

    try {
      const resp = await fetch('/api/tutor/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: transcript,
          language: 'ne',
          physicsState: getLivePhysicsSnapshot()
        })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Voice API error');

      onReply?.(data.reply, data.physicsSnapshot);
      speakNepali(data.reply);
    } catch (err) {
      onError?.(err.message);
    }
  };

  recognition.onerror = (e) => onError?.(`Mic error: ${e.error}`);
  recognition.start();
  return recognition;
}