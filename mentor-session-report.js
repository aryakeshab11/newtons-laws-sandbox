// mentor-session-report.js — Generates a printable/downloadable Student & Mentor Lab Portfolio Report
function gatherSessionData() {
    const activeQuestion = typeof window.getActiveQuestion === 'function'
        ? window.getActiveQuestion()
        : { id: 142, level: 'PHYS 2053', domain: 'Statics & Friction', title: 'Motion & Force on a Rough Surface', mentorRubric: 'N/A' };

    const mass = parseFloat(document.getElementById('slider-mass')?.value ?? 50);
    const appliedForce = parseFloat(document.getElementById('slider-force')?.value ?? 100);
    const mu_s = parseFloat(document.getElementById('slider-friction')?.value ?? 0.24);
    const fnetText = document.getElementById('val-fnet-display')?.innerText || 'F_net = 0 N';
    const accText = document.getElementById('val-acc-display')?.innerText || 'a = 0.0 m/s²';
    const masteryScore = document.querySelector('.diagnostic-score .score-num')?.innerText || '70%';
    const diagnosticSummary = document.getElementById('pitfall-text')?.innerText || '';
    const activePreset = document.querySelector('.preset-btn.active')?.innerText || 'Construction';

    const auditEntries = typeof window.getMentorAuditReport === 'function'
        ? window.getMentorAuditReport()
        : [];
    const passedAudits = auditEntries.filter((a) => a.passed).length;

    const transcript = [];
    document.querySelectorAll('#chat-messages .message').forEach((msgEl) => {
        const role = msgEl.classList.contains('user-message') ? 'Student' : 'AI Socratic Tutor';
        const bubble = msgEl.querySelector('.msg-bubble');
        if (!bubble) return;

        // Clone to strip out the inline audit pill text from the main message body
        const clone = bubble.cloneNode(true);
        const pill = clone.querySelector('.ai-audit-pill');
        const auditStatus = pill ? pill.textContent.trim() : '';
        if (pill) pill.remove();

        transcript.push({
            role,
            text: clone.textContent.trim(),
            auditStatus
        });
    });

    return {
        generatedAt: new Date().toLocaleString(),
        institution: 'The University of Tulsa — College of Engineering & Computer Science',
        activeQuestion,
        activePreset,
        telemetry: { mass, appliedForce, mu_s, fnetText, accText },
        masteryScore,
        diagnosticSummary,
        auditStats: {
            total: auditEntries.length,
            passed: passedAudits,
            flagged: auditEntries.length - passedAudits
        },
        transcript
    };
}

function buildReportHTML(data) {
    const chatRows = data.transcript
        .map(
            (m) => `
            <div class="msg ${m.role === 'Student' ? 'student' : 'tutor'}">
                <div class="msg-meta">
                    <strong>${m.role}</strong>
                    ${m.auditStatus ? `<span class="audit-tag">${m.auditStatus}</span>` : ''}
                </div>
                <p>${m.text.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>
            </div>`
        )
        .join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>TU Engineering Mechanics Lab Report — Question #${data.activeQuestion.id}</title>
<style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; max-width: 820px; margin: 32px auto; padding: 0 20px; line-height: 1.5; }
    header { border-bottom: 3px solid #002d72; padding-bottom: 14px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; }
    h1 { font-size: 20px; margin: 0 0 4px 0; color: #002d72; }
    .sub { font-size: 12px; color: #475569; margin: 0; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px; }
    .card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; background: #f8fafc; }
    .card h3 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; margin: 0 0 6px 0; }
    .card .val { font-size: 16px; font-weight: 700; color: #0f172a; }
    .rubric { border-left: 4px solid #0d9488; background: #f0fdfa; padding: 12px 14px; border-radius: 6px; margin-bottom: 20px; font-size: 13px; }
    .msg { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 14px; margin-bottom: 10px; }
    .msg.student { background: #eff6ff; border-color: #bfdbfe; }
    .msg.tutor { background: #f8fafc; }
    .msg-meta { display: flex; justify-content: space-between; font-size: 11px; color: #475569; margin-bottom: 4px; }
    .audit-tag { color: #0f766e; font-weight: 600; }
    .msg p { margin: 0; font-size: 13px; }
    @media print { .no-print { display: none; } body { margin: 0; } }
</style>
</head>
<body>
    <header>
        <div>
            <h1>Newton's Laws Interactive Lab — Session Verification</h1>
            <p class="sub">${data.institution}</p>
        </div>
        <div style="text-align:right;font-size:12px;color:#475569;">
            <div><strong>Generated:</strong> ${data.generatedAt}</div>
            <div><strong>Industry Context:</strong> ${data.activePreset}</div>
        </div>
    </header>

    <div class="rubric">
        <div><strong>Active Problem:</strong> #${data.activeQuestion.id} [${data.activeQuestion.level}] — ${data.activeQuestion.title}</div>
        <div style="margin-top:4px;"><strong>Mentor Rubric:</strong> ${data.activeQuestion.mentorRubric}</div>
    </div>

    <div class="grid">
        <div class="card">
            <h3>Final Simulation State</h3>
            <div class="val">${data.telemetry.fnetText} | ${data.telemetry.accText}</div>
            <div style="font-size:12px;color:#475569;margin-top:4px;">m = ${data.telemetry.mass} kg, F = ${data.telemetry.appliedForce} N, μ_s = ${data.telemetry.mu_s}</div>
        </div>
        <div class="card">
            <h3>Conceptual Mastery</h3>
            <div class="val">${data.masteryScore}</div>
            <div style="font-size:12px;color:#475569;margin-top:4px;">${data.diagnosticSummary}</div>
        </div>
        <div class="card">
            <h3>AI Math & Ethics Audit</h3>
            <div class="val">${data.auditStats.passed} / ${data.auditStats.total} Verified</div>
            <div style="font-size:12px;color:#475569;margin-top:4px;">Mentor Review Flags: ${data.auditStats.flagged}</div>
        </div>
    </div>

    <h2 style="font-size:15px;color:#002d72;margin-bottom:10px;">Socratic Dialogue & Verification Log</h2>
    ${chatRows || '<p style="font-size:13px;color:#64748b;">No chat messages recorded in this session.</p>'}

    <div class="no-print" style="margin-top:24px;text-align:center;">
        <button onclick="window.print()" style="padding:10px 18px;background:#002d72;color:#fff;border:none;border-radius:6px;font-weight:600;cursor:pointer;">
            Print / Save as PDF for Mentor Review
        </button>
    </div>
</body>
</html>`;
}

function injectSessionReportButton() {
    const shareBox = document.querySelector('.share-box');
    if (!shareBox || document.getElementById('export-mentor-report-btn')) return;

    const btn = document.createElement('button');
    btn.id = 'export-mentor-report-btn';
    btn.type = 'button';
    btn.className = 'share-action-btn secondary';
    btn.style.marginTop = '6px';
    btn.innerHTML = `<i class="fa-solid fa-file-contract"></i> Export Student & Mentor Lab Report (.html / PDF)`;

    btn.addEventListener('click', () => {
        const data = gatherSessionData();
        const html = buildReportHTML(data);
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `TU-Mechanics-Lab-Q${data.activeQuestion.id}-${Date.now()}.html`;
        a.click();
        URL.revokeObjectURL(url);
    });

    const socialRow = shareBox.querySelector('.social-activity');
    if (socialRow) {
        shareBox.insertBefore(btn, socialRow);
    } else {
        shareBox.appendChild(btn);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectSessionReportButton);
} else {
    injectSessionReportButton();
}
