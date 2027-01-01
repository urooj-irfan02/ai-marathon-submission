/**
 * Official finalized evaluation results for Hackverse Segment 1 (AI Hackathon).
 * Public-safe module: intentionally excludes student emails and secrets.
 */

export type ResultStatus = "verified" | "pending" | "incomplete";

export interface ScoreBreakdown {
  problem: number;
  ai: number;
  prototype: number;
  alignment: number;
  security: number;
}

export interface HackathonResultEntry {
  ref: string;
  studentName: string;
  domain: string;
  projectTitle: string;
  status: ResultStatus;
  rank: number | null;
  total: number | null;
  scores: ScoreBreakdown | null;
  badgeLabel: string;
  liveStatus: string;
  checkedHow: string;
  summary: string;
  worked: string[];
  improvements: string[];
  /** Detailed technical evidence tucked inside a collapsible toggle for judges/devs. */
  reviewNote: string;
  highlights?: string[];
  demoUrl?: string;
  repoUrl?: string;
  priorityCheck?: boolean;
}

export interface RubricCriterion {
  key: keyof ScoreBreakdown;
  label: string;
  shortLabel: string;
  maxMarks: number;
  description: string;
}

export const HACKVERSE_RESULTS_META = {
  eventTitle: "Hackverse",
  segmentTitle: "Segment 1: AI Hackathon (Solo)",
  eventDate: "22 December 2026",
  statusLabel: "Official Final Results",
  totalEntries: 20,
  phase2Complete: 18,
  verifiedCount: 18,
  pendingCount: 0,
  incompleteCount: 2,
  maxScore: 100,
  announcementUrl: "/events/hackverse/results",
} as const;

export const HACKATHON_RUBRIC: RubricCriterion[] = [
  {
    key: "problem",
    label: "Problem & Real-World Impact",
    shortLabel: "Problem",
    maxMarks: 20,
    description:
      "How important and real the problem is, especially for people in Pakistan or university students.",
  },
  {
    key: "ai",
    label: "Real AI Features",
    shortLabel: "AI Features",
    maxMarks: 25,
    description:
      "Whether the app actually uses real AI (not just simple keywords or pre-written replies) in a smart, safe way.",
  },
  {
    key: "prototype",
    label: "Working App & Reliability",
    shortLabel: "Working App",
    maxMarks: 25,
    description:
      "Whether the app actually works smoothly in its live link, code, or demo video (a live link was not required).",
  },
  {
    key: "alignment",
    label: "Originality & Plan Match",
    shortLabel: "Originality",
    maxMarks: 15,
    description:
      "Whether the final project matched the student's Phase 1 idea and brought something fresh and creative.",
  },
  {
    key: "security",
    label: "Honesty, Safety & Clarity",
    shortLabel: "Honesty & Safety",
    maxMarks: 15,
    description:
      "Whether secret keys are kept safe, descriptions match what was really built, and safety warnings are clear.",
  },
];

export const VERIFIED_RESULTS: HackathonResultEntry[] = [
  {
    ref: "HV-HK-79M2D8",
    studentName: "Muhammad Hamza Irshad",
    domain: "Cybersecurity, Safety & Trust",
    projectTitle: "Scam Radar",
    status: "verified",
    rank: 1,
    total: 93,
    scores: { problem: 18, ai: 24, prototype: 24, alignment: 13, security: 14 },
    badgeLabel: "1st Place",
    liveStatus: "Live app + source code",
    checkedHow: "Tested live + source code",
    summary:
      "A digital safety app where users paste suspicious texts, emails, QR codes, or screenshots to check if they are online scams and learn why.",
    worked: [
      "Flagged a fake Roman Urdu EasyPaisa OTP scam accurately and highlighted the exact trick phrases.",
      "Correctly marked a normal university class reminder as safe (0/100).",
      "Generated explanations in both English and Urdu using real live AI.",
      "Also checks website links and QR codes safely without opening dangerous sites, and includes 24 automated tests.",
    ],
    improvements: [
      "Several other students also picked phishing detection, so originality lost 2 points.",
      "One minor browser security warning appeared when the page first loaded (did not affect scanning).",
    ],
    reviewNote:
      "Code (28 files, 2,964 lines) and live test: POST /api/scan returned HTTP 200 (Gemini 3.1 Flash-Lite). Roman Urdu EasyPaisa OTP scam flagged as Likely Scam / Phishing with exact phrase highlights (shared/scan.js maps >=70 to Likely Scam; the 59 reading was captured mid-animation on the easing gauge); normal DBMS message scored 0/100 (Looks OK); Urdu report mode worked. Includes jsQR, tldts URL parsing, prompt-injection defense, CSP headers, and 24 tests. Minor: 1 CSP inline-script console error on load.",
    highlights: [
      "Catches fake SMS, screenshots, links & QR codes",
      "Explains scams in both English and Urdu",
      "Works live with zero sign-in required",
      "Most reliable, thoroughly tested build",
    ],
    demoUrl: "https://scam-radar.determinedblueberry16.chatgpt.site/",
  },
  {
    ref: "HV-HK-CDNGHP",
    studentName: "Abdul Samad",
    domain: "Education & EdTech",
    projectTitle: "Viva Boss Fight",
    status: "verified",
    rank: 2,
    total: 92,
    scores: { problem: 18, ai: 23, prototype: 22, alignment: 15, security: 14 },
    badgeLabel: "2nd Place (Tie-break)",
    liveStatus: "Live app + source code",
    checkedHow: "Tested live + source code",
    summary:
      "A fun game that turns oral exam (viva) practice into a boss battle. Students paste their topic or notes and fight an AI examiner.",
    worked: [
      "Highest originality score (15/15): unique game idea every university student can relate to.",
      "Live AI wrote real multiple-choice questions on the spot from our test topic (Operating Systems deadlocks).",
      "Three examiner personalities (Prof. Chill, Dr. Strict, The Dean of Doom), combo damage, and microphone voice answers.",
      "If you give a weak final answer, the examiner automatically asks a follow-up question. Includes 16 automated tests and zero errors.",
    ],
    improvements: [
      "Awarded 2nd place on tie-break (both 2nd and 3rd scored 92/100) because the app is publicly live with source code and zero errors.",
      "The submitted GitHub link showed Page Not Found (code was checked through the uploaded ZIP instead).",
      "The Start button slightly overlaps the examiner cards on smaller laptop screens.",
    ],
    reviewNote:
      "Code (28 non-UI files, 3,331 lines) and live test: 0 console errors. OS Deadlocks generated real AI MCQs via Gemini 3.5 Flash-Lite SSE streaming (_serverFn HTTP 200), Zod validation, randomized MCQ order, server-enforced follow-up rule on weak answers, browser speech recognition, and 16 unit/routing tests. GitHub link returned HTTP 404 (source verified via ZIP). Built with Lovable (disclosed).",
    highlights: [
      "Most creative idea in the hackathon (15/15)",
      "Turns viva prep into a boss-battle game",
      "Real live AI questions + voice answer mode",
      "Fast, error-free public app with 16 tests",
    ],
    demoUrl: "https://viva-viva-exam-arena.lovable.app/",
  },
  {
    ref: "HV-HK-D5AWHK",
    studentName: "Huba Mamnoon",
    domain: "Healthcare & Wellbeing",
    projectTitle: "LifeLine ID",
    status: "verified",
    rank: 3,
    total: 92,
    scores: { problem: 20, ai: 24, prototype: 19, alignment: 15, security: 14 },
    badgeLabel: "3rd Place (Tie-break)",
    liveStatus: "Live inside Google AI Studio",
    checkedHow: "Tested live in Google AI Studio",
    summary:
      "An emergency QR medical card that lets doctors quickly see a patient's allergies, blood group, and medicine conflicts when the patient cannot speak.",
    worked: [
      "Highest real-world impact score (20/20): genuinely life-saving idea tailored to Pakistan's hospitals and prescriptions.",
      "Live AI scanned sample Pakistani medicines (like Augmentin, Panadol, Brufen, Aspirin) and upgraded the warnings from 5 to 7 real conflict alerts.",
      "Safety rule passed live: when asked about a vaccine not in the patient's file, the AI replied 'Not recorded' instead of guessing.",
      "QR code stores only a safe lookup ID (no private medical data) and logs every time someone views the card.",
    ],
    improvements: [
      "Placed 3rd on tie-break (same 92/100 score as 2nd) because no downloadable source code or GitHub link was uploaded.",
      "AI responses took 35+ seconds to finish, and one emergency chat question returned an error message instead of an answer.",
      "Public visitors must sign into Google AI Studio to access the app, and one label on the QR card slightly cut off on laptop width.",
    ],
    reviewNote:
      "Verified live on Cloud Run (HTTP 200) via signed-in Google AI Studio: /api/gemini/emergency-summary and /api/gemini/medicine-conflicts ran real Gemini calls (5 preloaded flags -> 7 live clinical flags covering Augmentin/Penicillin allergy, duplicate Paracetamol/Aspirin, NSAIDs+asthma/HTN). Emergency Chat passed 'Not recorded' guardrail for tetanus shot; 'blood group and allergies' returned an intermittent HTML fallback error. QR wallet card and Access Log worked live; minor clipping at 1065px width.",
    highlights: [
      "Best real-world healthcare problem (20/20)",
      "Finds real Pakistani medicine conflicts live",
      "Refuses to guess missing medical history",
      "Privacy-safe QR card with access log",
    ],
    demoUrl:
      "https://ai.studio/apps/4b5ef2a0-c542-4d78-9866-572e853e6385?fullscreenApplet=true",
  },
  {
    ref: "HV-HK-DHA3X2",
    studentName: "Taha Imran",
    domain: "Healthcare & Wellbeing",
    projectTitle: "DawaCheck",
    status: "verified",
    rank: 4,
    total: 88,
    scores: { problem: 20, ai: 22, prototype: 20, alignment: 14, security: 12 },
    badgeLabel: "Finalist (Top Impact)",
    liveStatus: "Full GitHub code + partial live UI",
    checkedHow: "GitHub code + live browser",
    summary:
      "A medicine safety helper for families and elderly patients that checks boxes for duplicate ingredients, allergies, expiry dates, and fake-packaging warning signs.",
    worked: [
      "Tied highest real-world impact score (20/20): prevents accidental double-dosing and supports both English and Urdu (right-to-left).",
      "Complete backend code on GitHub includes 3 real AI tools (box reader, diary summary, packaging checker) plus official OpenFDA drug recall lookups.",
      "Includes a 20-medicine Pakistani reference list (like Panadol, Disprin, Loprin) and strict safety warnings never to replace a doctor.",
      "All images, Urdu mode, medicine search, and fake-medicine checklist worked smoothly in our browser check.",
    ],
    improvements: [
      "The student also posted a Netlify web link, but only the front design was uploaded there (the AI diary summary button shows an error on that link).",
      "One extra drug-lookup feature in the backend code was not connected to the screens yet.",
      "The submission form left a blank template note ('[model/OCR tool name]') unedited, and there are no automated tests.",
    ],
    reviewNote:
      "Re-evaluated without live-backend penalty. Public GitHub repo (23 files, 8,190 lines, committed 12:45 PKT inside build window) holds Express + 3 @google/genai (gemini-helium, store: false) endpoints (/api/scan-medicine, /api/summarize-diary, /api/check-authenticity), OpenFDA/RxNorm routes, and 20 Pakistani medicine records. Live browser confirmed images loaded, Urdu RTL toggle worked, 'aspirin' search worked; voluntary Netlify deploy serves static files only (/api/* returns HTTP 404). /api/free/drug-lookup unused in UI.",
    demoUrl: "https://dawa-check.netlify.app",
    repoUrl: "https://github.com/taha-git-10/Dawa-check.git",
  },
  {
    ref: "HV-HK-6EVJVF",
    studentName: "Kamran Hussain",
    domain: "Education & EdTech",
    projectTitle: "Edge Gallery",
    status: "verified",
    rank: 5,
    total: 86,
    scores: { problem: 19, ai: 18, prototype: 21, alignment: 14, security: 14 },
    badgeLabel: "Finalist",
    liveStatus: "Live app + source code",
    checkedHow: "Tested live + source code",
    summary:
      "An offline-friendly study workspace built for students with poor or unreliable internet, offering math help, document summaries, quizzes, and flashcards.",
    worked: [
      "Solves a very real problem for students without constant internet access.",
      "Math Assistant solved '2x + 6 = 14' correctly to x = 4 offline, with a graph, hint, and step-by-step explanation.",
      "Very honest writeup clearly explaining which features work offline using built-in rules versus optional AI models.",
      "Includes code support for connecting local AI (Ollama) or cloud AI (OpenAI/Gemini) if the student adds their own key.",
    ],
    improvements: [
      "Built-in offline chat ('Explain binary search') showed a pre-written study note instead of thinking dynamically, and displayed raw math code formatting.",
      "The live website has no AI API key set up, so real AI chat requires the user to add their own key or install Ollama locally.",
      "The submitted slides link was private and asked for permission.",
    ],
    reviewNote:
      "Code (26 files, 11,327 lines) and live test: polished dashboard, zero error banners. Math Assistant solved '2x + 6 = 14' to x = 4 via mathjs; AI Chat ('Explain binary search') matched a hardcoded STEM ontology template in src/lib/ai-engine.ts (lines 392-432) with raw LaTeX ($O(\\log n)$). Includes unpdf extraction, Sobel image analysis, IndexedDB, Drizzle schema, optional Ollama (localhost:11434), and /api/ai/cloud (serverConfigured: false live). Google Slides repo link returned HTTP 401.",
    demoUrl: "https://offlineailearningfin.vercel.app/",
  },
  {
    ref: "HV-HK-GYC9BN",
    studentName: "Arham",
    domain: "Cybersecurity, Safety & Trust",
    projectTitle: "TrustGuard",
    status: "verified",
    rank: 6,
    total: 84,
    scores: { problem: 17, ai: 20, prototype: 21, alignment: 12, security: 14 },
    badgeLabel: "Finalist",
    liveStatus: "Live app + source code",
    checkedHow: "Tested live + source code",
    summary:
      "A clean, easy-to-use phishing checker where people paste suspicious messages or upload screenshots to get a clear risk level and safety advice.",
    worked: [
      "Real live AI worked cleanly on the first try (0 errors), flagging our fake bank message as HIGH RISK with 3 clear warning signs.",
      "Supports both text and screenshot uploads, light and dark mode, and safe coding practices that protect the secret API key on the server.",
      "Very clean, minimal codebase with honest documentation.",
    ],
    improvements: [
      "Fewer features than the top phishing entry (Scam Radar): no QR code scanner, no website-link breakdown, no Urdu option, and no automated tests.",
      "Overlaps closely with several other phishing submissions.",
    ],
    reviewNote:
      "Code (4 files, 536 lines) and live test (0 console errors): POST /.netlify/functions/analyze-threat returned HTTP 200 from OpenAI gpt-4.1-mini with HIGH RISK, summary, and 3 warning signs. Includes MIME/size validation, anti-prompt-injection system prompt, textContent XSS safety, and no-store/nosniff headers.",
    demoUrl: "https://storied-concha-920744.netlify.app/#how-it-works",
  },
  {
    ref: "HV-HK-4BH526",
    studentName: "Adina Sajid",
    domain: "Healthcare & Wellbeing",
    projectTitle: "MindEase",
    status: "verified",
    rank: 7,
    total: 68,
    scores: { problem: 18, ai: 15, prototype: 10, alignment: 13, security: 12 },
    badgeLabel: "Could Not Test Live",
    liveStatus: "AI Studio preview was blank",
    checkedHow: "AI Studio code view only",
    summary:
      "A daily mental wellness hub for students to log their mood, follow calming breathing exercises, track small habits, and chat with a supportive AI helper.",
    worked: [
      "Thoughtful, relatable problem for stressed students with clear reminders that it is not a replacement for a real doctor or therapist.",
      "Code view inside Google AI Studio confirmed real server-side AI chat code was set up.",
    ],
    improvements: [
      "The preview window inside Google AI Studio stayed completely blank, so we could not test the breathing orb, mood tracker, or AI chat live.",
      "No ZIP file, GitHub link, or demo video was uploaded as a backup.",
    ],
    reviewNote:
      "Inspected inside signed-in Google AI Studio: Code/assistant view confirmed server.ts and Gemini Helium build log for server-side streaming AI wellness companion endpoints plus localStorage persistence. Runtime preview iframe stayed blank and no ZIP/video was uploaded.",
    demoUrl:
      "https://ai.studio/apps/a94fe146-9e26-43dd-bd0d-85bde5a13d3f?fullscreenApplet=true",
  },
  {
    ref: "HV-HK-KBNGXB",
    studentName: "Ayesha Arif",
    domain: "Cybersecurity, Safety & Trust",
    projectTitle: "Cyber Safe AI",
    status: "verified",
    rank: 8,
    total: 66,
    scores: { problem: 17, ai: 18, prototype: 10, alignment: 12, security: 9 },
    badgeLabel: "Could Not Test Live",
    liveStatus: "AI Studio preview was blank",
    checkedHow: "AI Studio code view only",
    summary:
      "A digital safety assistant built to analyze suspicious scam messages and links and teach users how to protect their accounts in simple words.",
    worked: [
      "Code view inside Google AI Studio confirmed real server-side AI setup plus Google Safe Browsing link-check integration.",
      "Clear goal of explaining scams in simple language instead of just showing a warning.",
    ],
    improvements: [
      "The preview window inside Google AI Studio stayed blank, and no ZIP or demo video was uploaded, so we could not test it working.",
      "The Phase 2 writeup accidentally left copy-pasted ChatGPT button text at the very end.",
    ],
    reviewNote:
      "Inspected inside signed-in Google AI Studio: Code/assistant view confirmed server.ts integrating @google/genai and Google Safe Browsing v4 (requires GEMINI_API_KEY and GOOGLE_SAFE_BROWSING_API_KEY). Runtime preview iframe stayed blank; Phase 2 text ended with unedited prompt-suggestion chips.",
    demoUrl:
      "https://ai.studio/apps/e07f71da-8eed-4ec6-8c44-d9222b3c2284?fullscreenApplet=true",
  },
  {
    ref: "HV-HK-RF3UAU",
    studentName: "Muhammad Fahad",
    domain: "FinTech & Economic Inclusion",
    projectTitle: "Meezan Bank Clone",
    status: "verified",
    rank: 9,
    total: 61,
    scores: { problem: 12, ai: 11, prototype: 17, alignment: 10, security: 11 },
    badgeLabel: "Video Reviewed (No Code)",
    liveStatus: "2-minute Android video watched",
    checkedHow: "Demo video watched",
    summary:
      "An Android mobile banking app modeled after Meezan Bank, featuring face-scan login, money transfers, a vehicle finance helper, and a Qibla compass.",
    worked: [
      "Live face-detection mesh actually appeared on the student's face in the video and logged him in ('Face Recognized: MUHAMMAD FAHAD').",
      "Real money transfer worked: sending PKR 20,000 updated his balance (57,280 to 37,280) and showed on the second account (Fatima Yaseen: 130,720).",
      "Included a Vehicle Finance Assistant with 12 cars and 1 motorcycle, a working Qibla compass, and a star-rating feedback screen.",
    ],
    improvements: [
      "No source code or app file (APK/ZIP) was submitted, so we could not check whether the assistant uses real AI or pre-written answers, or whether face login truly checks who the person is.",
      "Copies an existing bank's brand and layout instead of solving a brand-new problem.",
      "Math bug spotted in the video: 30% down payment on a Rs. 159,000 bike was shown as Rs. 30,000 instead of Rs. 47,700.",
    ],
    reviewNote:
      "Downloaded and reviewed 02:01 Android demo video frame-by-frame (93.7 MB, 954x2176, Dec 22, 2026). Verified live Google ML Kit face landmark mesh login, real two-account PKR 20,000 transfer (57,280 -> 37,280; Fatima Yaseen 130,720), Vehicle Finance Assistant catalog (12 cars + 1 bike), Qibla compass, and feedback screen. No source code/ZIP/APK submitted; 30% of Rs. 159,000 displayed as Rs. 30,000.",
    demoUrl:
      "https://drive.google.com/file/d/1Vas8exq1xXrlFYZ8ePHF7PyXS4cvhQRw/view?usp=drivesdk",
  },
  {
    ref: "HV-HK-HVWYR5",
    studentName: "Rehmat Aqeel Tamimi",
    domain: "FinTech & Economic Inclusion",
    projectTitle: "Rehmat Airline",
    status: "verified",
    rank: 10,
    total: 57,
    scores: { problem: 17, ai: 2, prototype: 14, alignment: 11, security: 13 },
    badgeLabel: "No AI Built Yet",
    liveStatus: "Working app code (no AI)",
    checkedHow: "Source code + live UI",
    summary:
      "A visual flight-booking prototype with an interactive 3D airplane cabin and seat picker, designed to help first-time flyers book with confidence.",
    worked: [
      "Strong, clear problem for first-time flyers and Urdu/Roman Urdu speakers in Pakistan.",
      "Very honest writeup clearly admitting that the AI booking assistant is planned for the next step and not built yet.",
      "Uploaded ZIP contains a real working login/database backend (safe password storage and prevents double-booking seats) plus a 3D airplane visual.",
    ],
    improvements: [
      "No AI feature is built into the app yet, which cost most of the AI points (2/25).",
      "The extra Netlify website link only hosts the front screen without the backend, so signup/login gives an error there (not penalized since live links were optional).",
    ],
    reviewNote:
      "Re-evaluated without Netlify deployment penalty. ZIP includes Flask + SQLite app.py (Werkzeug password hashing, double-booking UNIQUE guard) + Three.js 3D plane/seat UI. Voluntary Netlify deploy serves static HTML only (/api/signup and /api/login return HTTP 404). Honest disclosure: no AI model, API, or RAG implemented yet.",
    demoUrl: "https://sprightly-sherbet-c2b739.netlify.app",
  },
  {
    ref: "HV-HK-2FF8W8",
    studentName: "Syeda Tahama",
    domain: "Cybersecurity, Safety & Trust",
    projectTitle: "THREATLYTICS",
    status: "verified",
    rank: 11,
    total: 51,
    scores: { problem: 16, ai: 2, prototype: 9, alignment: 11, security: 13 },
    badgeLabel: "No AI Built Yet",
    liveStatus: "Frontend code only (preview blank)",
    checkedHow: "AI Studio code view only",
    summary:
      "A browser-based scam and phishing link checker with a practice quiz and simple plain-English explanations.",
    worked: [
      "Very honest writeup clearly explaining that the app checks messages using simple browser rules right now, with real machine learning planned later.",
      "Good goal of making safety warnings easy for everyday users to read.",
    ],
    improvements: [
      "No real AI or machine-learning backend exists yet (checked inside Google AI Studio).",
      "The preview window stayed blank and no ZIP or demo video was uploaded, so we could not test the interface.",
    ],
    reviewNote:
      "Inspected inside signed-in Google AI Studio: Code view confirmed Vite frontend only (no server.ts, netlify.toml present). Runtime preview stayed blank. Matches honest writeup stating client-side rules run today while FastAPI + Scikit-learn + MongoDB are planned next.",
    demoUrl:
      "https://ai.studio/apps/14356453-592c-410b-b15d-4ec124e7f8a3?fullscreenApplet=true",
  },
  {
    ref: "HV-HK-CSRDS2",
    studentName: "Bahisht Ayaz",
    domain: "Healthcare & Wellbeing",
    projectTitle: "Food Share",
    status: "verified",
    rank: 12,
    total: 48,
    scores: { problem: 17, ai: 5, prototype: 8, alignment: 11, security: 7 },
    badgeLabel: "Missing API Key / Security Risk",
    liveStatus: "Source code + 37s video",
    checkedHow: "Source code + demo video",
    summary:
      "A platform idea to connect restaurants, wedding halls, and households with extra food to nearby charities so edible meals do not go to waste.",
    worked: [
      "Meaningful, impactful problem for fighting hunger and reducing food waste in Pakistan.",
      "Well-written AI prompt instructions that tell the assistant not to invent fake charity names and to remind users about food safety.",
      "Recorded a 37-second demo video showing the website design running on a computer.",
    ],
    improvements: [
      "The AI connection is not set up: the code still contains a placeholder text instead of a real key.",
      "If a real AI key were pasted into that file, anyone visiting the website could see and steal it (keys must live on a private server, not in browser files).",
    ],
    reviewNote:
      "Verified via 5-file ZIP and 00:37 Awesome Screenshot video (local FoodShare/index.html). js/ai.js sends Gemini requests directly from the browser with placeholder 'PASTE_YOUR_NEW_GEMINI_API_KEY_HERE', model 'gemini-3.8-flash', and no backend server.",
    demoUrl:
      "https://www.awesomescreenshot.com/video/59377893?key=3db743945505f90ea1d85b89aff51305",
  },
  {
    ref: "HV-HK-WNZ92V",
    studentName: "Anosha Rashid",
    domain: "Education & EdTech",
    projectTitle: "Education and EduTech Pro",
    status: "verified",
    rank: 13,
    total: 47,
    scores: { problem: 16, ai: 1, prototype: 10, alignment: 7, security: 13 },
    badgeLabel: "No AI Built Yet",
    liveStatus: "School portal (preview blank)",
    checkedHow: "AI Studio code view only",
    summary:
      "A full school and college management portal with separate dashboards for students, teachers, and admins, course tracking, and certificates.",
    worked: [
      "Very honest disclosure confirming that the finished website does not use live AI features.",
      "Strong standard web security setup inside the code (password protection and login checks).",
    ],
    improvements: [
      "Big change from Phase 1: Phase 1 promised an AI tutor that explains hard topics and writes MCQs, while Phase 2 is a regular non-AI portal.",
      "The AI Studio preview window stayed blank and no ZIP or video was uploaded.",
    ],
    reviewNote:
      "Inspected inside signed-in Google AI Studio: React 19 + Express + SQLite LMS with scrypt hashing, Bearer sessions, and HMAC CSRF. Both student writeup and AI Studio summary explicitly confirm zero runtime LLM/RAG/ML (@google/genai is unused template boilerplate). Preview iframe stayed blank.",
    demoUrl:
      "https://ai.studio/apps/c357e9c1-57b7-46fe-9175-20e72505be25?fullscreenApplet=true",
  },
  {
    ref: "HV-HK-AGPSQZ",
    studentName: "Maria Asghar",
    domain: "Agriculture & Food Security",
    projectTitle: "FoodSave Pakistan",
    status: "verified",
    rank: 14,
    total: 41,
    scores: { problem: 17, ai: 2, prototype: 9, alignment: 10, security: 3 },
    badgeLabel: "Claims Did Not Match Code",
    liveStatus: "Design file only (no AI/backend)",
    checkedHow: "Source code + share link check",
    summary:
      "A dashboard concept helping Pakistani farmers predict crop spoilage, book cold storage, and donate extra produce before it goes bad.",
    worked: [
      "Important agriculture and food-security problem tailored to cities across Pakistan (Multan, Sargodha, Karachi, etc.).",
      "Nice-looking dashboard design with charts and realistic Pakistani sample produce data.",
    ],
    improvements: [
      "Major mismatch between the form and the uploaded code: the form claimed Python machine-learning models, sensors, a database, and a backend server, but the uploaded file is only a front-end screen using a simple math formula.",
      "The submitted Gemini share link opened a blank screen with no working preview.",
    ],
    reviewNote:
      "Single 2,451-line TSX file in ZIP (no backend, DB, sensors, or ML). Phase 2 claimed Python, Random Forest, CNN, TensorFlow, FastAPI, ESP32, and Supabase, whereas code calls runDeterministicModel(form). Gemini Canvas share link rendered a blank dark-navy preview iframe.",
  },
  {
    ref: "HV-HK-M55ZQM",
    studentName: "Syed Hussain Sajjad",
    domain: "Accessibility & Developer Productivity",
    projectTitle: "Task Management & Project Scheduling",
    status: "verified",
    rank: 15,
    total: 41,
    scores: { problem: 12, ai: 3, prototype: 11, alignment: 9, security: 6 },
    badgeLabel: "Pre-written Tips Only",
    liveStatus: "1-minute Android video watched",
    checkedHow: "Demo video watched",
    summary:
      "An Android task-manager app with a schedule screen, subscription pricing cards, and a chat screen called AI Task Assistant.",
    worked: [
      "Clean, modern-looking yellow and green mobile app screens.",
      "Includes a working schedule calendar view and a popup form to create a new task.",
    ],
    improvements: [
      "The AI chat is not real AI: it showed 'Productivity Tip #85' and replied to 'hi' with a pre-written message and 'Productivity Tip #93', contradicting the form claim of a live AI model.",
      "Left placeholder template text in the app ('Courtney Henry', 'Fintech App', 'Feb 15, 2025') and search/profile buttons only showed brief popup labels.",
      "No source code or app file was uploaded inside the Google Drive folder.",
    ],
    reviewNote:
      "Downloaded and reviewed 01:04 Android demo video frame-by-frame (6.6 MB, 576x1328, Dec 22, 2026; Drive folder contains MP4 only, no code/APK). Shows Figma placeholder names ('Courtney Henry', 'Fintech App', 'Feb 15, 2025'), pricing plans ($149/$179/$229), Toast-only search/profile buttons, and hardcoded numbered tips ('Productivity Tip #85', '#93') rather than the LLM API claimed in the form.",
    demoUrl:
      "https://drive.google.com/drive/folders/1LgGOEjHhH01S6ggTxeGvfcrEkGWoVk_x?usp=drive_link",
  },
  {
    ref: "HV-HK-TPQXDU",
    studentName: "Emman Amir",
    domain: "Cybersecurity, Safety & Trust",
    projectTitle: "ScamShield AI",
    status: "verified",
    rank: 16,
    total: 40,
    scores: { problem: 15, ai: 2, prototype: 10, alignment: 8, security: 5 },
    badgeLabel: "Keyword Rules Only",
    liveStatus: "Live single-page website",
    checkedHow: "Tested live + source code",
    summary:
      "A single-page website where users paste suspicious messages and get a risk score based on common scam words.",
    worked: [
      "Clean, easy-to-read website design that worked live (sample fake bank SMS scored 84/100 HIGH RISK).",
      "The webpage itself honestly states at the bottom that it uses basic pattern checks, not live AI.",
    ],
    improvements: [
      "Mismatch in the submission form: the form claimed it uses a backend server and Google Gemini AI, but the actual uploaded code is just one short webpage checking 7 word lists.",
    ],
    reviewNote:
      "Single 119-line HTML file (scamshield_ai.html) running 7 client-side keyword lists. Verified live: 'Fake bank SMS' scored 84/100 (HIGH RISK) with honest on-page demo-mode disclaimer. Submission form claimed Node.js backend + Gemini (gemini-3.8-flash), contradicting the uploaded file.",
    demoUrl: "https://lucent-sprinkles-a644e4.netlify.app/",
  },
  {
    ref: "HV-HK-9C9UN9",
    studentName: "Imama Mushtaq",
    domain: "Education & EdTech",
    projectTitle: "BookBridge",
    status: "verified",
    rank: 17,
    total: 39,
    scores: { problem: 14, ai: 1, prototype: 6, alignment: 9, security: 9 },
    badgeLabel: "Sample Data Only",
    liveStatus: "Source code + 66s video",
    checkedHow: "Source code + demo video",
    summary:
      "A community website concept where readers can browse, wishlist, and request to swap or donate used books.",
    worked: [
      "Very honest note directly on the page stating the recommendations are sample examples, not live AI.",
      "Includes multiple styled pages (user and admin dashboards) and a 66-second demo video.",
    ],
    improvements: [
      "Book recommendations come from fixed pre-written lists rather than real AI.",
      "The main homepage file (index.html) inside the uploaded ZIP was completely empty (0 bytes).",
    ],
    reviewNote:
      "33-file static HTML/CSS/JS ZIP with localStorage wishlist/requests; index.html is 0 bytes. Verified 01:06 Awesome Screenshot video demoing local 127.0.0.1:5500 build. Hardcoded arrays (aiBooks, recommendationData) transparently labeled on-page as illustrative sample data.",
    demoUrl:
      "https://www.awesomescreenshot.com/video/59377588?key=e99d7c7bf7f810b8db292015cda1fc9a",
  },
  {
    ref: "HV-HK-HBAEM8",
    studentName: "Khadija Shaikh",
    domain: "Healthcare & Wellbeing",
    projectTitle: "SehatSaathi AI",
    status: "verified",
    rank: 18,
    total: 35,
    scores: { problem: 15, ai: 1, prototype: 8, alignment: 6, security: 5 },
    badgeLabel: "Basic Prototype",
    liveStatus: "Live single-page website",
    checkedHow: "Tested live + source code",
    summary:
      "A simple bilingual health webpage for Karachi with a BMI calculator, two basic symptom replies, doctor cards, and an emergency button.",
    worked: [
      "Honest writeup clearly saying live AI is planned for later and not built yet.",
      "BMI calculator worked correctly (180 cm and 80 kg gave 24.7), and typing 'bukhar' returned a basic fever tip.",
    ],
    improvements: [
      "Very small single-page prototype with only two preset symptom checks (fever and headache) and no real AI yet.",
      "Includes a made-up 'Trusted by 50,000+ users' badge in the banner and a small Urdu text-order layout glitch.",
    ],
    reviewNote:
      "Single 115-line HTML file (Project/index.html). Verified live: BMI calc worked (180/80 -> 24.7) and Symptom Checker matched 2 if/else keywords ('bukhar', 'sar'). Hero includes placeholder 'Trusted by 50,000+ users' stat; minor Urdu heading order quirk.",
    demoUrl: "https://magnificent-syrniki-88418f.netlify.app",
  },
];

export const UNVERIFIED_RESULTS: HackathonResultEntry[] = [];

export const INCOMPLETE_RESULTS: HackathonResultEntry[] = [
  {
    ref: "HV-HK-YC4X6A",
    studentName: "Murtuza",
    domain: "Education & EdTech",
    projectTitle: "AI-Powered Smart University Complaint Management System",
    status: "incomplete",
    rank: null,
    total: null,
    scores: null,
    badgeLabel: "Phase 1 Only",
    liveStatus: "No final project submitted",
    checkedHow: "Phase 1 only",
    summary:
      "Proposed a smart university portal where students submit campus complaints and AI routes them to the right department.",
    worked: ["Submitted a clear Phase 1 problem statement on time."],
    improvements: [
      "No Phase 2 final project, code, demo, or video was submitted, so it could not be scored.",
    ],
    reviewNote: "Submitted Phase 1 problem statement only; no Phase 2 final project was recorded.",
  },
  {
    ref: "HV-HK-UER96E",
    studentName: "Rumaisa Yasir",
    domain: "Agriculture & Food Security",
    projectTitle: "Food Availability and Price Issues",
    status: "incomplete",
    rank: null,
    total: null,
    scores: null,
    badgeLabel: "Phase 1 Only",
    liveStatus: "No final project submitted",
    checkedHow: "Phase 1 only",
    summary:
      "Proposed using AI for crop disease detection, weather forecasts, and food price tracking for Pakistani farmers.",
    worked: ["Submitted a Phase 1 problem statement on time."],
    improvements: [
      "No Phase 2 final project, code, demo, or video was submitted, so it could not be scored.",
    ],
    reviewNote: "Submitted Phase 1 problem statement only; no Phase 2 final project was recorded.",
  },
];

export const ALL_HACKATHON_RESULTS: HackathonResultEntry[] = [
  ...VERIFIED_RESULTS,
  ...UNVERIFIED_RESULTS,
  ...INCOMPLETE_RESULTS,
];

export function buildAnnouncementText(origin = ""): string {
  const top3 = VERIFIED_RESULTS.slice(0, 3);
  const url = origin
    ? `${origin}${HACKVERSE_RESULTS_META.announcementUrl}`
    : HACKVERSE_RESULTS_META.announcementUrl;
  return [
    "Hackverse AI Hackathon (Segment 1) Official Final Results",
    "Indus University · AI Computing Society",
    "",
    `1st Place: ${top3[0].projectTitle} by ${top3[0].studentName} (${top3[0].total}/100)`,
    `2nd Place: ${top3[1].projectTitle} by ${top3[1].studentName} (${top3[1].total}/100, tie-break)`,
    `3rd Place: ${top3[2].projectTitle} by ${top3[2].studentName} (${top3[2].total}/100, tie-break)`,
    "",
    `Every completed project (${HACKVERSE_RESULTS_META.phase2Complete} of ${HACKVERSE_RESULTS_META.totalEntries}) was reviewed using live demos, source code, and demo videos.`,
    "See full scores, what worked, and why points were given:",
    url,
  ].join("\n");
}
