<<<<<<< HEAD
Section 1: Methods & Strategy ("Why" and "How")

The Problem: Thousands of heavy-text questions induce fatigue and harsh memorization.
The Vision: Turn every question into a "Micro-Sanbox + AI Dialog + Peer Share" experience.
Retention and Focus Impact: Highlighting how visual manipuation increases conceptual retention and focus by up to 49%
    compared to traditional problem solving.

Section 2: Technical Architecture (How we are scaling across thousands of questions)

LLM Classification - AI-Tutor scans thousands of page text bank, categories by topic, tags mathamatical formulas, and extract typical learners misconceptions.

Based oncthe question variable it automatically prepares the interactive layout.

Prompt Engineering: Instead of providing answers instantly it supports discussions with example and makes learning process friendly and progressive on result oriented format.

Section 3: Breaking down the Newton's Laws Sample.
Prompt/Challenge with what question asks like if so why and what cause that to happen.
1st Law (inertial/Equilibrium): The Learner sees eqal and opposing Fpush and Ffriction vectors, dynamically showing why Fnet = 0 N and acceleration stays 0 M/S^2.

2nd Law(F=ma): Slider interaction-When the learner increases push past 120 N, friction breaks, the object accelerates, and the real-time graph plots the change.

3rd Law (Action/Reaction)- A quick toggle demonstrating equal opposite forces on the surface/pusher.

Section 4: Learners around participate together in Social & Peer-Leaning method.

Challenge a friend feature adoptation: A learner can try unique parameters and generate a shareable link or QR code and ask "Can you get this object to accelerate at exactly 2.5 m/s^2? Here's my setup!"

AI tutor Explanation Generator: After solving, Learners can generate an annotated infographic card of their experiment to share in class Discord, social or study forums.

Collaborative Discussion Boards:

Showcasing solutions and simulated trials at community benchmarks or programmes.


=======
# Newton's Laws Interactive Physics Lab & AI Socratic Tutor

An interactive, multi-modal engineering mechanics sandbox and Socratic AI tutoring platform designed for **The University of Tulsa** engineering curriculum (*PHYS 2053*, *ES 2013 Statics*, *ES 2023 Dynamics*, and applied mechanical/energy systems).

Students manipulate mass, applied force, surface friction coefficients (\(\mu_s\), \(\mu_k\)), and incline angles (θ) in real time while receiving telemetry-grounded Socratic guidance from Gemini—backed by automated math verification, misconception diagnostics, and printable mentor lab reports.

---

## Core Capabilities

* **Real-Time 1D & 2D Physics Simulation (`app.js`, `incline-ramp-engine.js`):**
  * Models self-adjusting static friction (\(F_f \le \mu_s F_N\)), breakaway thresholds, and kinetic friction transitions (\(\mu_k = 0.82\,\mu_s\)) at 60 FPS.
  * Supports inclined plane vector decomposition (θ = 0°–45°), rendering \(mg\sin\theta\), \(mg\cos\theta\), normal force (\(F_N\)), and bidirectional sliding.
* **Newton's 1st, 2nd & 3rd Law Visual Overlays (`law-mode-visualizer.js`):**
  * **1st Law (Inertia):** Equilibrium halo (\(\sum F = 0\)) and velocity motion trails.
  * **2nd Law (\(F_{\text{net}} = ma\)):** Proportional live acceleration HUD and \(F_{\text{push}}\) vs. a curve plotting.
  * **3rd Law (Action–Reaction Pairs):** Renders reaction vectors acting on the actuator (\(-F_{\text{push}}\)) and floor shear/normal surfaces.
* **Telemetry-Grounded AI Socratic Tutor (`server.js`, `ai-tutor.js`, `tutor-bridge.js`):**
  * Streams live simulation state (`mass`, `appliedForce`, `mu_s`, `f_net`, `acceleration`, `isMoving`) into Gemini so every Socratic hint references the student's exact setup.
* **AI Math Grounding & Fairness Audit (`bias-audit.js`):**
  * Audits every AI tutor response in real time against ground-truth canvas telemetry to catch numerical drift, sycophancy, condescending phrasing, or gendered career stereotyping.
* **Student Misconception Diagnostics & Mastery Tracking (`misconception-tracker.js`):**
  * Detects common mechanics pitfalls (such as static friction overestimation or normal-force vs. inertia confusion) and updates the Conceptual Mastery score dynamically.
* **1,000 Engineering Questions Hub & Industry Presets (`question-bank.js`, `scenarios.js`, `scenario-media-drawer.js`):**
  * Includes 12 progressive university engineering problems with collapsible **Mentor Rubrics** and 6 real-world engineering field presets (*Construction, Transportation, Tools & Motors, Robotics, Renewables, Biomechanics*).
* **Peer Challenge Engine & Mentor Lab Reports (`challenge-share-engine.js`, `mentor-session-report.js`):**
  * Generates interactive target-acceleration challenges, encodes simulation states into shareable URLs, and exports printable HTML/PDF session reports with full chat and audit transcripts.

---

## Modular Architecture

All extensions are built as decoupled ES modules so the core physics loop in `app.js` remains clean and maintainable:

```text
newtons-laws-sandbox/
├── index.html                   # Main multi-panel lab & tutor interface
├── styles.css                   # Dark-mode engineering dashboard styling
├── server.js                    # Express static host & /api/tutor Gemini endpoint
├── package.json                 # ES Module config & dependencies
├── app.js                       # Core 1D Euler physics loop, FBD sync & F-a graph
├── scenarios.js                 # 6 industry presets, prompts & clip paths
├── ai-tutor.js                  # Frontend API client & chat history manager
├── tutor-bridge.js              # Connects live DOM telemetry & chat UI to ai-tutor.js
├── law-mode-visualizer.js       # 1st, 2nd & 3rd Law canvas vector overlays
├── incline-ramp-engine.js       # 2D inclined plane physics & mg·sinθ / mg·cosθ vectors
├── misconception-tracker.js     # Real-time physics pitfall & mastery score engine
├── bias-audit.js                # AI math-grounding & fairness audit badge/logger
├── question-bank.js             # Multi-level TU engineering question switcher & rubrics
├── scenario-media-drawer.js     # Collapsible engineering field clip & career brief drawer
├── challenge-share-engine.js    # Interactive lab goals & shareable URL query state
└── mentor-session-report.js     # Printable HTML/PDF student & mentor lab report generator
>>>>>>> 0be222e28e956b0a8cac9331a337f3e5cacc6d19
