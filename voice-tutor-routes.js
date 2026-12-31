// voice-tutor-routes.js
import { Router } from 'express';
import { tutorRateLimiter,  logTokenUsage } from './rate-limit-and-usage.js';
export function createVoiceTutorRouter({ genAI, model = 'gemini-2.5-flash' }) {
  const router = Router();

  router.post('/voice', tutorRateLimiter, async (req, res) => {
    try {
      const {
        message,
        physicsState = {},
        chatHistory = [],
        language = 'ne'
      } = req.body;

      if (!message || !message.trim()) {
        return res.status(400).json({ error: 'Message is required.' });
      }

      const isNepali = language === 'ne';

      const systemInstruction = isNepali
        ? `तपाईं न्युटनका नियमहरू (Newton's Laws) सिकाउने एक अनुभवी, धैर्यशील र सहयोगी भौतिकशास्त्र गुरु (Socratic Tutor) हुनुहुन्छ।
विद्यार्थीसँग स्वाभाविक, सम्मानजनक (तपाईं) र सरल नेपाली भाषामा (देवनागरी लिपिमा) कुरा गर्नुहोस्—अतिरिक्त औपचारिक वा रोबोटिक अनुवाद जस्तो नलागोस्।
नियमहरू:
- एक पटकमा २–३ छोटो वाक्यमा उत्तर दिनुहोस् ताकि सुन्न र बुझ्न सजिलो होस्।
- मुख्य भौतिकशास्त्रका शब्दहरू नेपालीमा प्रयोग गर्नुहोस् (जस्तै: घर्षण बल, प्रवेग, जडत्व, नेट बल) र आवश्यक भए कोष्ठकमा चिह्न/इकाइ राख्नुहोस् (जस्तै: F_net, μ_s, m/s²)।
- सीधा उत्तर नदिनुहोस्; अन्त्यमा सधैं एउटा सोच्न लगाउने प्रश्न सोध्नुहोस्।
- तल दिइएको हालको सिमुलेसन मानहरू (telemetry) मात्र प्रयोग गर्नुहोस्; आफ्नो तर्फबाट गलत संख्या नबनाउनुहोस्।

हालको सिमुलेसन अवस्था (Live Telemetry):
- पिण्ड (Mass): ${physicsState.mass ?? 0} kg
- लगाइएको बल (Applied Force): ${physicsState.appliedForce ?? 0} N
- स्थैतिक घर्षण गुणांक (μ_s): ${physicsState.mu_s ?? 0}
- गतिक घर्षण गुणांक (μ_k): ${physicsState.mu_k?.toFixed?.(2) ?? 0}
- अधिकतम स्थैतिक घर्षण (F_f_max): ${physicsState.f_friction_max?.toFixed?.(1) ?? 0} N
- नेट बल (F_net): ${physicsState.f_net?.toFixed?.(1) ?? 0} N
- प्रवेग (Acceleration): ${physicsState.acceleration?.toFixed?.(2) ?? 0} m/s²
- गति अवस्था: ${physicsState.isMoving ? 'चलिरहेको छ (Moving)' : 'स्थिर छ (Stationary)'}`
        : `You are a Socratic physics tutor teaching Newton's Laws. Keep replies to 2–3 concise sentences grounded strictly in the live telemetry below, and end with one guiding question.
Mass: ${physicsState.mass ?? 0} kg | Force: ${physicsState.appliedForce ?? 0} N | μ_s: ${physicsState.mu_s ?? 0} | F_net: ${physicsState.f_net?.toFixed?.(1) ?? 0} N | a: ${physicsState.acceleration?.toFixed?.(2) ?? 0} m/s²`;

      const textResponse = await genAI.models.generateContent({
        model,
        contents: [
          ...chatHistory.slice(-6).map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.text }]
          })),
          { role: 'user', parts: [{ text: message }] }
        ],
        config: { systemInstruction }
      });
      logTokenUsage({
        route: '/api/tutor/voice',
        language,
        model,
        usageMetadata: textResponse.usageMetadata
      });

      const replyText = textResponse.text?.trim() || '';

      return res.json({
        reply: replyText,
        response: replyText,
        language,
        physicsSnapshot: physicsState
      });
    } catch (err) {
      console.error('[/api/tutor/voice] Error:', err);
      return res.status(500).json({ error: 'Voice tutor request failed.' });
    }
  });

  return router;
}