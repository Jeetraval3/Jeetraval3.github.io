// ============================================================================
// JeetOS — Single Source of Truth (data.js)
// All copy, configuration, projects, repos, skills, credentials, virtual FS,
// DSA snippets, and hardware/OS lab presets live in this file.
// Search for "TODO_JEET" to fill optional personal details later.
// ============================================================================

export const CONFIG = {
  osName: 'JeetOS',
  osVersion: '4.2026-sem4',
  kernelRelease: '2026.4-cse-gls',
  name: 'Jeet Raval',
  initials: 'JR',
  tagline: 'Systems-Minded Full-Stack & AI Builder',
  education: 'B.Tech CSE, 2nd Year (Semester 4, 2026), GLS University',
  philosophy:
    'resourceful, hands-on, zero-cost builder; open-source tools, custom C++/Linux engineering and DIY hardware over off-the-shelf software',
  languages: ['English', 'Gujarati', 'Hindi'],
  github: 'https://github.com/Jeetraval3',
  linkedin: 'https://www.linkedin.com/in/jeet-raval-182175382/',
  // Stored in two parts to blunt basic scrapers; assembled at runtime.
  emailParts: ['Jeetraval358', 'gmail.com'],
  getEmail() {
    return `${this.emailParts[0]}@${this.emailParts[1]}`;
  },
  coursework: [
    'Data Structures & Algorithms',
    'Operating Systems',
    'Digital Logic Design',
    '8085 Microprocessor Architecture',
    'Cloud Computing (AWS Academy / Amazon RDS)',
    'Linux/Unix lab practicals',
  ],
  offClock: [
    {
      pid: 901,
      nice: 5,
      thread: 'strategy-opt',
      label: 'Competitive strategy & fast-cycle optimisation (Clash Royale, Chess)',
      state: 'READY',
    },
    {
      pid: 902,
      nice: 10,
      thread: 'cricket-daemon',
      label: 'Cricket',
      state: 'WATCH',
    },
    {
      pid: 903,
      nice: 12,
      thread: 'mcu-lore-idx',
      label: 'MCU lore',
      state: 'CACHED',
    },
    {
      pid: 904,
      nice: 3,
      thread: 'type-grid-craft',
      label: 'Typography and layout craft',
      state: 'ACTIVE',
    },
    {
      pid: 905,
      nice: 8,
      thread: 'ihh-audio-srv',
      label: 'Indian hip-hop',
      state: 'STREAM',
    },
  ],
  soundDefault: false,
  editHintsDefault: false,
};

// Plain list of 100% verified statements so future edits never drift from fact.
export const INTERVIEW_SAFE_FACTS = [
  'Name: Jeet Raval.',
  'Education: B.Tech CSE, 2nd Year (Semester 4, 2026) at GLS University.',
  'Tagline: Systems-Minded Full-Stack & AI Builder.',
  'Languages spoken: English, Gujarati, Hindi.',
  'Core coursework: Data Structures & Algorithms, Operating Systems, Digital Logic Design, 8085 Microprocessor Architecture, Cloud Computing (AWS Academy / Amazon RDS), Linux/Unix lab practicals.',
  'DSA & programming focus: C++ (dynamic programming, greedy, backtracking, bit manipulation, two pointers, STL) and Bash/cron automation.',
  'SIH 2026 builds: Rural healthcare accessibility platform (JeevanSetu / SehatSetu, SIH 26133) and Nyay Setu legal-tech workflow.',
  'Personal & hardware builds: StudyStack AI, AI dynamic mental health monitoring & distress prediction (startup concept), DIY voice-controlled room-lighting hardware.',
  'Credentials held: Power BI certificate, Arduino hardware workshop certificate, AWS course completion certificate, AWS badge.',
];

// ----------------------------------------------------------------------------
// Internationalization (EN / ગુજરાતી / हिन्दी)
// Missing keys automatically fall back to English in modules/i18n.js.
// ----------------------------------------------------------------------------
export const I18N = {
  en: {
    langName: 'English',
    heroKicker: 'SYS // KERNEL ONLINE — B.TECH CSE SEM 4 @ GLS UNIVERSITY',
    heroHeadline: 'From logic gates to the browser.',
    oneLiner:
      'I like knowing how things work all the way down, from logic gates to the browser, and building useful things with whatever tools are free.',
    shortBio:
      "I'm Jeet, a second-year B.Tech CSE student at GLS University. I build full-stack and AI products, but I'm happiest close to the machine: C++ algorithms, Linux shells, 8085 assembly and DIY hardware. I prefer open-source tools and learning by building, which is why most of what you see here is something I made rather than something I bought.",
    longBio:
      "I'm Jeet Raval, a second-year B.Tech Computer Science & Engineering student at GLS University, currently in Semester 4. My curiosity runs through the whole stack: digital logic and the 8085 microprocessor at the bottom, Linux and operating-system internals in the middle, and full-stack and AI products on top. I solve algorithmic problems in C++ (dynamic programming, greedy, backtracking, bit manipulation, two pointers and the STL) and automate with Bash and cron. In Smart India Hackathon 2026 I worked on a rural healthcare accessibility platform and on Nyay Setu, a legal-tech workflow for accessible legal guidance. Beyond hackathons I build personal projects such as StudyStack AI, explore AI for mental-health monitoring, and wire up my own hardware, including a voice-controlled room-lighting system that doesn't need a commercial smart hub. I've completed a Power BI certification, an Arduino hardware workshop and an AWS course. I speak English, Gujarati and Hindi, think in systems, and I'm always looking for people and teams who like building things properly.",
    tldrTitle: 'TL;DR FOR RECRUITERS — 30-SECOND BRIEF',
    tldrItems: [
      { label: 'DEGREE', value: 'B.Tech CSE, Year 2 (Sem 4, 2026) — GLS University' },
      { label: 'STRENGTH', value: 'C++ DSA, OS/Linux internals, Python/FastAPI, WebRTC, Vanilla Web, DIY Hardware' },
      { label: 'SHIPPED / BUILT', value: 'SIH 2026 JeevanSetu/SehatSetu & Nyay Setu, StudyStack AI, DIY Voice Room Control' },
      { label: 'CREDENTIALS', value: 'Power BI Cert, Arduino Hardware Workshop, AWS Course + Badge' },
      { label: 'LANGUAGES', value: 'English · Gujarati · Hindi' },
    ],
    sections: {
      overview: 'System Overview & Bio',
      terminal: 'Interactive VFS Shell',
      blueprints: 'System Architecture Blueprints',
      oslab: 'OS & Hardware Coursework Lab',
      dsalab: 'C++ Algorithms & Complexity Lab',
      credentials: 'Credentials Expansion Board & Stack',
      journey: 'Commit Graph & Education',
      contact: 'I/O Dock & Background Threads',
    },
    credentialLabels: {
      heading: 'CREDENTIALS VAULT // PCIe EXPANSION BUS',
      sub: 'Motherboard expansion slots for verified certificates and badges.',
      filterAll: 'All Slots',
      filterCerts: 'Certificates',
      filterBadges: 'Badges',
      emptyLabel: 'AWAITING CREDENTIAL',
      emptyHint: 'Drop file in /assets/certs/ and add entry in data.js',
      verifyBtn: 'Verify Credential',
      openBtn: 'Open Certificate',
      typeCert: 'CERTIFICATE',
      typeBadge: 'BADGE',
    },
    nav: {
      overview: '01 Overview',
      blueprints: '02 Architectures',
      dsalab: '03 C++ & Stack',
      credentials: '04 Education & Credentials',
      contact: '05 Resume / Connect',
    },
  },
  gu: {
    langName: 'ગુજરાતી',
    heroKicker: 'SYS // કર્નલ ઓનલાઇન — B.TECH CSE સેમેસ્ટર 4 @ GLS યુનિવર્સિટી',
    heroHeadline: 'લોજિક ગેટ્સથી બ્રાઉઝર સુધી.',
    oneLiner:
      'લોજિક ગેટ્સથી લઈને બ્રાઉઝર સુધી બધું ઊંડાણપૂર્વક કેવી રીતે કામ કરે છે તે સમજવું અને મફત ઓપન-સોર્સ સાધનોથી ઉપયોગી સિસ્ટમ્સ બનાવવી મને ગમે છે.',
    shortBio:
      'હું જીત છું, GLS યુનિવર્સિટીમાં B.Tech CSE ના બીજા વર્ષનો વિદ્યાર્થી. હું ફુલ-સ્ટેક અને AI પ્રોડક્ટ્સ બનાવું છું, પણ મને મશીનની નજીક કામ કરવું વધુ ગમે છે — C++ અલ્ગોરિધમ્સ, Linux શેલ, 8085 એસેમ્બલી અને DIY હાર્ડવેર. હું ઓપન-સોર્સ ટૂલ્સ અને જાતે બનાવીને શીખવામાં માનું છું.',
    longBio:
      'હું જીત રાવલ છું, GLS યુનિવર્સિટીમાં B.Tech કમ્પ્યુટર સાયન્સ એન્ડ એન્જિનિયરિંગ (સેમેસ્ટર 4) નો વિદ્યાર્થી. મારી જિજ્ઞાસા સમગ્ર સ્ટેકમાં ફેલાયેલી છે: નીચેના સ્તરે ડિજિટલ લોજિક અને 8085 માઇક્રોપ્રોસેસર, મધ્યમાં Linux અને ઓપરેટિંગ સિસ્ટમ, અને ઉપર ફુલ-સ્ટેક તથા AI પ્રોડક્ટ્સ. હું C++ માં DP, ગ્રીડી, બેકટ્રેકિંગ, બિટ મેનિપ્યુલેશન, ટુ-પોઇન્ટર્સ અને STL વડે પ્રશ્નો ઉકેલું છું અને Bash તથા cron થી ઓટોમેશન કરું છું. Smart India Hackathon 2026 માં મેં ગ્રામીણ હેલ્થકેર પ્લેટફોર્મ અને સરળ કાનૂની માર્ગદર્શન માટે Nyay Setu પર કામ કર્યું. આ ઉપરાંત StudyStack AI, માનસિક સ્વાસ્થ્ય મોનિટરિંગ AI કોન્સેપ્ટ, અને કોમર્શિયલ હબ વિના ચાલતી વૉઇસ-કંટ્રોલ્ડ રૂમ લાઇટિંગ હાર્ડવેર સિસ્ટમ બનાવી છે. મેં Power BI સર્ટિફિકેટ, Arduino હાર્ડવેર વર્કશોપ અને AWS કોર્સ પૂર્ણ કર્યા છે. હું અંગ્રેજી, ગુજરાતી અને હિન્દી બોલું છું અને સિસ્ટમ-સ્તરે વિચારીને મજબૂત નિર્માણ કરવા ઉત્સુક ટીમો સાથે જોડાવા તૈયાર છું.',
    tldrTitle: 'રિક્રૂટર્સ માટે 30-સેકન્ડ સારાંશ (TL;DR)',
    tldrItems: [
      { label: 'અભ્યાસ', value: 'B.Tech CSE, દ્વિતીય વર્ષ (સેમેસ્ટર 4, 2026) — GLS યુનિવર્સિટી' },
      { label: 'મુખ્ય કૌશલ્ય', value: 'C++ DSA, OS/Linux, Python/FastAPI, WebRTC, વેનીલા વેબ, DIY હાર્ડવેર' },
      { label: 'પ્રોજેક્ટ્સ', value: 'SIH 2026 JeevanSetu/SehatSetu અને Nyay Setu, StudyStack AI, વૉઇસ રૂમ કંટ્રોલ' },
      { label: 'પ્રમાણપત્રો', value: 'Power BI, Arduino હાર્ડવેર વર્કશોપ, AWS કોર્સ + બેજ' },
      { label: 'ભાષાઓ', value: 'અંગ્રેજી · ગુજરાતી · હિન્દી' },
    ],
    sections: {
      overview: 'સિસ્ટમ પરિચય અને બાયો',
      terminal: 'ઇન્ટરેક્ટિવ VFS ટર્મિનલ',
      blueprints: 'સિસ્ટમ આર્કિટેક્ચર બ્લુપ્રિન્ટ્સ',
      oslab: 'OS અને હાર્ડવેર લેબ',
      dsalab: 'C++ અલ્ગોરિધમ્સ અને કોમ્પ્લેક્સિટી લેબ',
      credentials: 'ક્રેડેન્શિયલ્સ બોર્ડ અને ટેક સ્ટેક',
      journey: 'કમિટ ગ્રાફ અને શિક્ષણ',
      contact: 'સંપર્ક ડોક અને બેકગ્રાઉન્ડ થ્રેડ્સ',
    },
    credentialLabels: {
      heading: 'ક્રેડેન્શિયલ્સ વૉલ્ટ // PCIe એક્સપાન્શન બસ',
      sub: 'પ્રમાણપત્રો અને બેજ માટે મધરબોર્ડ એક્સપાન્શન સ્લોટ્સ.',
      filterAll: 'બધા સ્લોટ્સ',
      filterCerts: 'પ્રમાણપત્રો',
      filterBadges: 'બેજ',
      emptyLabel: 'પ્રમાણપત્રની રાહમાં',
      emptyHint: '/assets/certs/ માં ફાઇલ મૂકો અને data.js માં વિગત ઉમેરો',
      verifyBtn: 'પ્રમાણપત્ર ચકાસો',
      openBtn: 'પ્રમાણપત્ર ખોલો',
      typeCert: 'પ્રમાણપત્ર',
      typeBadge: 'બેજ',
    },
    nav: {
      overview: '01 પરિચય',
      blueprints: '02 આર્કિટેક્ચર',
      dsalab: '03 C++ અને સ્ટેક',
      credentials: '04 શિક્ષણ અને પ્રમાણપત્રો',
      contact: '05 રેઝ્યૂમે / સંપર્ક',
    },
  },
  hi: {
    langName: 'हिन्दी',
    heroKicker: 'SYS // कर्नेल ऑनलाइन — B.TECH CSE सेमेस्टर 4 @ GLS यूनिवर्सिटी',
    heroHeadline: 'लॉजिक गेट्स से ब्राउज़र तक।',
    oneLiner:
      'मुझे यह जानना पसंद है कि कंप्यूटर लॉजिक गेट्स से लेकर ब्राउज़र तक नीचे तक कैसे काम करते हैं, और मुफ़्त ओपन-सोर्स टूल्स से उपयोगी सिस्टम बनाना अच्छा लगता है।',
    shortBio:
      'मैं जीत हूँ, GLS यूनिवर्सिटी में B.Tech CSE के दूसरे वर्ष का छात्र। मैं फुल-स्टैक और AI प्रोडक्ट्स बनाता हूँ, लेकिन मुझे मशीन के सबसे करीब काम करने में सबसे ज़्यादा मज़ा आता है: C++ एल्गोरिद्म्स, Linux शेल, 8085 असेंबली और DIY हार्डवेयर। मैं ओपन-सोर्स टूल्स और खुद बनाकर सीखने में विश्वास रखता हूँ।',
    longBio:
      'मैं जीत रावल हूँ, GLS यूनिवर्सिटी में B.Tech कंप्यूटर साइंस एंड इंजीनियरिंग (सेमेस्टर 4) का छात्र। मेरी जिज्ञासा पूरे स्टैक में फैली है: निचले स्तर पर डिजिटल लॉजिक और 8085 माइक्रोप्रोसेसर, बीच में Linux और ऑपरेटिंग सिस्टम इंटर्नल्स, और ऊपर फुल-स्टैक व AI प्रोडक्ट्स। मैं C++ में DP, ग्रीडी, बैकट्रैकिंग, बिट मैनिपुलेशन, टू-पॉइंटर्स और STL से समस्याएँ हल करता हूँ तथा Bash और cron से ऑटोमेशन करता हूँ। Smart India Hackathon 2026 में मैंने ग्रामीण हेल्थकेयर एक्सेसिबिलिटी प्लेटफ़ॉर्म और सुलभ कानूनी मार्गदर्शन के लिए Nyay Setu पर काम किया। इसके अलावा StudyStack AI, मेंटल-हेल्थ मॉनिटरिंग AI कॉन्सेप्ट, और बिना किसी कमर्शियल स्मार्ट हब के चलने वाला वॉइस-कंट्रोल्ड रूम लाइटिंग हार्डवेयर सिस्टम बनाया है। मैंने Power BI सर्टिफ़िकेट, Arduino हार्डवेयर वर्कशॉप और AWS कोर्स पूरा किया है। मैं अंग्रेज़ी, गुजराती और हिन्दी बोलता हूँ और सिस्टम्स-फर्स्ट सोच के साथ काम करने वाली टीमों के साथ जुड़ने के लिए तत्पर हूँ।',
    tldrTitle: 'रिक्रूटर्स के लिए 30-सेकंड सारांश (TL;DR)',
    tldrItems: [
      { label: 'शिक्षा', value: 'B.Tech CSE, द्वितीय वर्ष (सेमेस्टर 4, 2026) — GLS यूनिवर्सिटी' },
      { label: 'मुख्य कौशल', value: 'C++ DSA, OS/Linux, Python/FastAPI, WebRTC, वेनिला वेब, DIY हार्डवेयर' },
      { label: 'प्रमुख प्रोजेक्ट्स', value: 'SIH 2026 JeevanSetu/SehatSetu और Nyay Setu, StudyStack AI, वॉइस रूम कंट्रोल' },
      { label: 'सर्टिफ़िकेट्स', value: 'Power BI, Arduino हार्डवेयर वर्कशॉप, AWS कोर्स + बैज' },
      { label: 'भाषाएँ', value: 'अंग्रेज़ी · गुजराती · हिन्दी' },
    ],
    sections: {
      overview: 'सिस्टम परिचय और बायो',
      terminal: 'इंटरैक्टिव VFS शेल',
      blueprints: 'सिस्टम आर्किटेक्चर ब्लूप्रिंट्स',
      oslab: 'OS और हार्डवेयर लैब',
      dsalab: 'C++ एल्गोरिद्म्स और कॉम्प्लेक्सिटी लैब',
      credentials: 'क्रेडेंशियल्स बोर्ड और टेक स्टैक',
      journey: 'कमिट ग्राफ़ और शिक्षा',
      contact: 'संपर्क डॉक और बैकग्राउंड थ्रेड्स',
    },
    credentialLabels: {
      heading: 'क्रेडेंशियल्स वॉल्ट // PCIe एक्सपैंशन बस',
      sub: 'सर्टिफ़िकेट्स और बैज के लिए मदरबोर्ड एक्सपैंशन स्लॉट्स।',
      filterAll: 'सभी स्लॉट्स',
      filterCerts: 'सर्टिफ़िकेट्स',
      filterBadges: 'बैज',
      emptyLabel: 'क्रेडेंशियल प्रतीक्षित',
      emptyHint: '/assets/certs/ में फ़ाइल रखें और data.js में जोड़ें',
      verifyBtn: 'सर्टिफ़िकेट सत्यापित करें',
      openBtn: 'सर्टिफ़िकेट खोलें',
      typeCert: 'सर्टिफ़िकेट',
      typeBadge: 'बैज',
    },
    nav: {
      overview: '01 परिचय',
      blueprints: '02 आर्किटेक्चर',
      dsalab: '03 C++ और स्टैक',
      credentials: '04 शिक्षा और सर्टिफ़िकेट्स',
      contact: '05 रेज़्यूमे / संपर्क',
    },
  },
};

// ----------------------------------------------------------------------------
// Process Table (every major section is an OS process with a PID)
// ----------------------------------------------------------------------------
export const PROCESSES = [
  { pid: 101, ppid: 1, sectionId: 'sec-overview', cmd: '/sbin/init --overview', tty: 'tty1', state: 'RUNNING', nice: 0 },
  { pid: 104, ppid: 1, sectionId: 'sec-terminal', cmd: '/bin/jsh --vfs', tty: 'pts/0', state: 'RUNNING', nice: 0 },
  { pid: 201, ppid: 1, sectionId: 'sec-blueprints', cmd: '/usr/bin/archd --projects=6', tty: 'tty2', state: 'ACTIVE', nice: 0 },
  { pid: 301, ppid: 1, sectionId: 'sec-oslab', cmd: '/usr/bin/oslabd --sim', tty: 'tty3', state: 'READY', nice: 1 },
  { pid: 401, ppid: 1, sectionId: 'sec-dsalab', cmd: '/usr/bin/cpplab --stl', tty: 'tty4', state: 'READY', nice: 1 },
  { pid: 501, ppid: 1, sectionId: 'sec-credentials', cmd: '/usr/sbin/vaultd --pcie', tty: 'tty5', state: 'MOUNTED', nice: 2 },
  { pid: 601, ppid: 1, sectionId: 'sec-journey', cmd: 'git log --graph --all', tty: 'tty6', state: 'LOGGED', nice: 4 },
  { pid: 701, ppid: 1, sectionId: 'sec-contact', cmd: '/usr/bin/iod --connect', tty: 'ttyS0', state: 'LISTEN', nice: 0 },
];

// ----------------------------------------------------------------------------
// Projects (grounded strictly in inspected repositories & provided facts)
// ----------------------------------------------------------------------------
export const PROJECTS = [
  {
    id: 'sih-healthcare',
    pid: 210,
    dwgNo: 'DWG-PRJ-01',
    title: 'JeevanSetu / SehatSetu — Rural Healthcare Accessibility (SIH 26133)',
    statusBadge: 'SIH 2026 build',
    summary:
      'Dual-service rural care prototype: zero-dependency Python HTTP/SQLite booking + WebRTC teleconsultation server alongside an optional FastAPI AI clinical triage, multilingual Edge-TTS voice check-in, prescription QR, and district outbreak analytics backend.',
    stack: [
      'Python 3.11',
      'ThreadingHTTPServer',
      'FastAPI',
      'SQLite',
      'WebRTC',
      'Groq / Gemini',
      'Edge-TTS',
      'Vanilla JS',
    ],
    repos: [
      {
        label: 'Core WebRTC & Booking',
        url: 'https://github.com/The-Forgery/jeevansetu-backend',
        role: 'backend',
      },
      {
        label: 'Full-Stack + AI Triage',
        url: 'https://github.com/The-Forgery/SehatSetu-back-front',
        role: 'full-stack',
      },
    ],
    // TODO_JEET: Fill your specific role, teammates, and live/video demo links if available.
    myRole: '',
    teammates: '',
    demoUrl: '',
    videoUrl: '',
    failureTargetNodeId: 'webrtc-pipe',
    failureMessage:
      'WebRTC P2P media blocked by restrictive NAT / camera denied -> fallback activates hospital-visit & phone scheduling plus offline-tolerant triage queue.',
    nodes: [
      {
        id: 'patient-ui',
        label: 'Patient / Doctor UI',
        sub: 'static/app.js · EN/HI/GU/MR',
        x: 60,
        y: 120,
        purpose: 'Low-bandwidth static browser client for patient registration, symptom check-in, doctor slot booking, Care Network view, and District Admin heatmap.',
        stack: 'Vanilla HTML5, CSS3, ES6 JavaScript, WebRTC RTCPeerConnection',
        responsibilities: 'Voice/chat check-in, slot selection, ICE restart handling, and camera-permission error fallback.',
        io: 'In: User symptoms & booking forms -> Out: REST JSON to :8000 / :8001 + SDP/ICE signals.',
        tradeoffs: 'Zero build toolchain so rural devices or offline LANs load the UI directly from app.py.',
        failureModes: 'Camera/mic denied or poor 2G/3G uplink blocks WebRTC media.',
        security: 'In-memory Bearer tokens; demo identity selector explicitly labeled non-production.',
        improveNext: 'Add service-worker asset caching and IndexedDB outbox sync for intermittent rural connectivity.',
      },
      {
        id: 'core-server',
        label: 'Core HTTP Server :8000',
        sub: 'app.py · ThreadingHTTPServer',
        x: 280,
        y: 70,
        purpose: 'Serves static UI and handles patient/doctor auth, facility lookup, race-free appointment booking, and optional Edge-TTS + Groq chatbot.',
        stack: 'Python stdlib http.server, threading.Lock, SHA-256, optional groq & edge-tts',
        responsibilities: 'Thread-safe slot locking, automatic cleanup of expired 30-min consultations, and role/ownership checks.',
        io: 'In: Bearer-authenticated REST calls -> Out: JSON responses & synthesized voice audio.',
        tradeoffs: 'Stdlib-only core (jeevansetu-backend) runs anywhere Python 3.11 exists with zero pip install.',
        failureModes: 'In-memory TOKENS dict resets if app.py restarts.',
        security: 'Checks doctor/patient ownership before signaling or canceling appointments.',
        improveNext: 'Persist session tokens in SQLite with expiry timestamps.',
      },
      {
        id: 'sqlite-db',
        label: 'Records DB',
        sub: 'jeevansetu.db · SQLite',
        x: 520,
        y: 45,
        purpose: 'Persists registered patient profiles, password hashes, and booked appointments across restarts.',
        stack: 'SQLite3 (patients, appointments, accounts tables)',
        responsibilities: 'Prevent double-booking via locked SELECT + INSERT transactions.',
        io: 'In: SQL queries from app.py -> Out: Row dicts.',
        tradeoffs: 'Single-file embedded DB avoids external DB ops for hackathon demos, though concurrent writes serialize.',
        failureModes: 'Local disk contention under heavy write load.',
        security: 'Passwords stored as SHA-256 digests; no real PHI allowed in demo.',
        improveNext: 'Migrate to salted scrypt/argon2id hashes and PostgreSQL/Amazon RDS for multi-instance deployment.',
      },
      {
        id: 'webrtc-pipe',
        label: 'Video Pipeline',
        sub: 'HTTP Signaling + STUN/TURN',
        x: 520,
        y: 175,
        purpose: 'Establishes peer-to-peer consultation rooms between booked patient and doctor via /api/consultations/{id}/signals.',
        stack: 'Browser WebRTC, HTTP polling offer/answer/ICE relay, env-injected SIH_TURN_*',
        responsibilities: 'Authorize room participants, relay SDP & ICE candidates, trigger ICE restart on drop.',
        io: 'In: SDP offers/answers/ICE -> Out: Peer media stream.',
        tradeoffs: 'HTTP polling signaling avoids WebSocket complexity at the cost of slight signaling latency.',
        failureModes: 'Symmetric NAT / carrier firewall drops direct STUN path when TURN credentials are unset.',
        security: 'can_join() restricts signaling strictly to booked patient + assigned doctor.',
        improveNext: 'Upgrade signaling to WebSockets and mandate short-lived HMAC TURN credentials.',
      },
      {
        id: 'triage-api',
        label: 'AI Triage API :8001',
        sub: 'FastAPI · Rules Override + CSV',
        x: 280,
        y: 235,
        purpose: 'Independent FastAPI backend (SehatSetu) providing clinical triage, PHC/CHC directory, queue, QR prescriptions, 108 referrals, and outbreak analytics.',
        stack: 'FastAPI, Pydantic v2, Groq (openai/gpt-oss-120b), Gemini fallback, deterministic clinical rules, Indian_healthcare.csv (100k rows), triage.db',
        responsibilities: 'Always runs deterministic rules (snakebite, chest pain, SpO2<92, maternal bleeding) to override AI under-triage.',
        io: 'In: Symptoms + vitals -> Out: Severity, department, score, warnings, referral/Rx.',
        tradeoffs: 'Runs as a separate port-8001 process so core booking keeps running even if AI dependencies are absent.',
        failureModes: 'External Groq/Gemini API timeout or quota exhaustion.',
        security: 'Fixed CORS allowlist locally; explicit SIH_GLOBAL_DEMO opt-in for temporary Cloudflare tunnels.',
        improveNext: 'Consolidate into one ASGI gateway with health circuit breakers.',
      },
      {
        id: 'offline-fallback',
        label: 'Rural / Offline Fallback',
        sub: 'Phone / Visit / Triage Queue',
        x: 730,
        y: 120,
        purpose: 'Ensures care pathway continues when camera/mic is denied or rural bandwidth drops.',
        stack: 'Hospital-visit / home-visit modes, phone fallback, offline-tolerant queue router',
        responsibilities: 'Never dead-end a patient when video fails; route to PHC visit or queued triage.',
        io: 'In: Media/network error or offline state -> Out: Non-video care instructions & queued record.',
        tradeoffs: 'Graceful clinical degradation prioritized over rich media.',
        failureModes: 'Prolonged complete offline state until queue syncs.',
        security: 'Minimizes stored fields on local device.',
        improveNext: 'Add SMS/USSD status relay for zero-data areas.',
      },
    ],
    edges: [
      { from: 'patient-ui', to: 'core-server', label: 'REST / Auth' },
      { from: 'core-server', to: 'sqlite-db', label: 'Lock + SQL' },
      { from: 'core-server', to: 'webrtc-pipe', label: 'SDP / ICE' },
      { from: 'patient-ui', to: 'triage-api', label: 'Vitals + Triage' },
      { from: 'webrtc-pipe', to: 'offline-fallback', label: 'Media Fallback', fallback: true },
      { from: 'triage-api', to: 'offline-fallback', label: 'Queue / 108 Referral', fallback: true },
    ],
  },
  {
    id: 'studystack-ai',
    pid: 211,
    dwgNo: 'DWG-PRJ-02',
    title: 'StudyStack AI',
    statusBadge: 'personal project',
    summary:
      'Academic knowledge reader and Socratic study companion built with React 19 + PDF.js client-side extraction, localStorage persistence, and a FastAPI /api/chat/grounded proxy with Gemini API and deterministic local extractive RAG fallback.',
    stack: ['React 19', 'TypeScript', 'Vite 8', 'Tailwind CSS v4', 'PDF.js', 'FastAPI', 'Pydantic v2', 'google-genai'],
    repos: [
      {
        label: 'StudyStack AI',
        url: 'https://github.com/Jeetraval3/studystack-ai',
        role: 'full-stack',
      },
    ],
    // TODO_JEET: Fill role, demo URL, and video URL if deployed.
    myRole: '',
    teammates: '',
    demoUrl: '',
    videoUrl: '',
    failureTargetNodeId: 'gemini-rag',
    failureMessage:
      'GEMINI_API_KEY missing or upstream LLM call fails -> backend transparently switches to local-extractive-rag returning exact Page + §Paragraph evidence.',
    nodes: [
      {
        id: 'react-ui',
        label: 'React 19 Workspace',
        sub: 'Dashboard · Codex · Atlas · Quiz',
        x: 60,
        y: 120,
        purpose: 'Multi-view academic UI (Dashboard, CodexReader, KnowledgeAtlas, Flashcards, Quiz, Documents) with Ctrl+K search.',
        stack: 'React 19, TypeScript, Vite 8, Tailwind CSS v4, lucide-react',
        responsibilities: 'Render documents, citations, flashcards, and quizzes without page reloads.',
        io: 'In: User uploads & study queries -> Out: API requests + DOM updates.',
        tradeoffs: 'Client-heavy SPA simplifies hosting (served from backend/main.py StaticFiles in production).',
        failureModes: 'Large PDFs can pause main thread if parsed synchronously without care.',
        security: 'React JSX escaping prevents XSS from parsed document strings.',
        improveNext: 'Implement real SM-2 scheduling backend persistence.',
      },
      {
        id: 'doc-processor',
        label: 'Client Document Parser',
        sub: 'documentProcessor.ts · PDF.js',
        x: 270,
        y: 60,
        purpose: 'Extracts page- and paragraph-indexed chunks in the browser using pdfjs-dist worker, with a binary ASCII fallback parser.',
        stack: 'pdfjs-dist (local Vite worker asset), ArrayBuffer ASCII Tj stream parser',
        responsibilities: 'Chunk uploaded PDFs/text into DocumentPage[] preserving pageNum & paraNum.',
        io: 'In: File object -> Out: Structured pages, concepts, flashcards, quizzes.',
        tradeoffs: 'Zero-cost browser parsing avoids uploading raw PDFs to a paid server.',
        failureModes: 'Scanned image-only PDFs without embedded text yield placeholder notices (no OCR wired yet).',
        security: 'Uploaded document bytes stay on the user’s machine; only retrieved passages go to /api/chat/grounded.',
        improveNext: 'Add optional client-side WebAssembly OCR (Tesseract.js) for scanned notes.',
      },
      {
        id: 'local-store',
        label: 'Browser Persistence',
        sub: 'localStorage State Store',
        x: 270,
        y: 210,
        purpose: 'Persists documents, activeDocId, concept nodes, flashcards, quizzes, theme, and demo user profile.',
        stack: 'Web Storage API (localStorage)',
        responsibilities: 'Instant offline-tolerant reload state without requiring a database server.',
        io: 'In: JSON state updates -> Out: Hydrated study workspace on load.',
        tradeoffs: 'Zero backend DB cost vs ~5 MB browser quota limit.',
        failureModes: 'QuotaExceededError if many huge text documents are stored.',
        security: 'No secret keys stored in localStorage.',
        improveNext: 'Migrate document payloads to IndexedDB for higher storage limits.',
      },
      {
        id: 'fastapi-proxy',
        label: 'FastAPI Unified Server',
        sub: 'backend/main.py · /api/chat/grounded',
        x: 500,
        y: 120,
        purpose: 'Validates passage payloads with Pydantic, checks GEMINI_API_KEY via /api/health, and serves frontend/dist SPA.',
        stack: 'Python 3.11+, FastAPI, Uvicorn, Pydantic v2, python-dotenv',
        responsibilities: 'Keep API keys strictly server-side and enforce grounded prompt structure.',
        io: 'In: GroundedQueryRequest -> Out: GroundedQueryResponse with citation metadata.',
        tradeoffs: 'Single unified process hosts both API and compiled React dist.',
        failureModes: 'Missing passages list returns HTTP 400.',
        security: '/api/health explicitly hides the API key string (returns boolean geminiConfigured only).',
        improveNext: 'Add rate limiting and vector indexing (as outlined in README roadmap).',
      },
      {
        id: 'gemini-rag',
        label: 'Gemini Socratic Engine',
        sub: 'google-genai · gemini-3.8-flash',
        x: 720,
        y: 65,
        purpose: 'Generates Socratic explanations strictly from top 4 passages with regex-verified Page & §Paragraph citations.',
        stack: 'google-genai SDK, temperature 0.3',
        responsibilities: 'Synthesize grounded answers and end with a critical-thinking prompt.',
        io: 'In: Formatted evidence excerpts -> Out: Cited Socratic answer.',
        tradeoffs: 'Depends on external API key and network availability.',
        failureModes: 'Unconfigured key, network outage, or upstream exception.',
        security: 'System instruction forbids ungrounded claims outside excerpts.',
        improveNext: 'Stream tokens via SSE for lower perceived latency.',
      },
      {
        id: 'extractive-fallback',
        label: 'Local Extractive RAG',
        sub: 'Deterministic Fallback',
        x: 720,
        y: 205,
        purpose: 'Returns direct verbatim passage citation (Page X, §Y) whenever Gemini is unavailable.',
        stack: 'Pure Python deterministic formatter',
        responsibilities: 'Guarantee the study loop never fails hard offline or without an API key.',
        io: 'In: Primary scored passage -> Out: Grounded extractive citation response.',
        tradeoffs: 'Extractive quote instead of generative synthesis.',
        failureModes: 'None (zero external dependency).',
        security: 'Zero outbound network calls.',
        improveNext: 'Add local BM25 re-ranking before passage selection.',
      },
    ],
    edges: [
      { from: 'react-ui', to: 'doc-processor', label: 'File Upload' },
      { from: 'doc-processor', to: 'local-store', label: 'Chunks + Cards' },
      { from: 'react-ui', to: 'fastapi-proxy', label: 'POST /api/chat/grounded' },
      { from: 'fastapi-proxy', to: 'gemini-rag', label: 'If Key Set' },
      { from: 'fastapi-proxy', to: 'extractive-fallback', label: 'Fallback Path', fallback: true },
    ],
  },
  {
    id: 'nyay-setu',
    pid: 212,
    dwgNo: 'DWG-PRJ-03',
    title: 'Nyay Setu — Accessible Legal-Tech Workflow',
    statusBadge: 'SIH 2026 build',
    summary:
      'Legal-tech workflow built during Smart India Hackathon 2026 to turn plain-language citizen issues into structured legal guidance behind an explicit human-in-the-loop verification gate.',
    stack: ['Workflow Orchestration', 'AI Document Intake', 'Human Verification Gate', 'Audit Trail'],
    // TODO_JEET: Add repository link(s) if published.
    repos: [],
    myRole: '',
    teammates: '',
    demoUrl: '',
    videoUrl: '',
    failureTargetNodeId: 'ai-proc',
    failureMessage:
      'Low confidence or ambiguous jurisdiction in AI Processing -> Human Verification Gate intercepts and routes case to Escalate / Legal Aid Counselor.',
    specialLab: 'nyay-walkthrough',
    nodes: [
      {
        id: 'intake',
        label: 'Citizen Input',
        sub: 'Multilingual Query / Docs',
        x: 60,
        y: 120,
        purpose: 'Captures citizen grievance, dispute category, and supporting context in plain language.',
        stack: 'Structured Intake Form',
        responsibilities: 'Normalize facts, timeline, and urgency before processing.',
        io: 'In: User narrative -> Out: Sanitized case payload.',
        tradeoffs: 'Guided prompts reduce missing jurisdiction details.',
        failureModes: 'Incomplete facts or vague dates.',
        security: 'PII minimization before external inference.',
        improveNext: 'Voice-assisted intake in Gujarati and Hindi.',
      },
      {
        id: 'ai-proc',
        label: 'AI Processing',
        sub: 'Classification & Draft Guidance',
        x: 230,
        y: 120,
        purpose: 'Maps dispute facts to relevant procedural pathways and drafts a plain-language checklist.',
        stack: 'LLM / Statutory Context Retrieval',
        responsibilities: 'Produce preliminary category, confidence flag, and draft steps (never final legal advice).',
        io: 'In: Case payload -> Out: Preliminary brief + confidence flag.',
        tradeoffs: 'Speeds up triage while explicitly marking unverified citations.',
        failureModes: 'Hallucinated statute or wrong jurisdiction.',
        security: 'Disclaimer & confidence gating enforced before user delivery.',
        improveNext: 'Pin responses to verified statutory indexes.',
      },
      {
        id: 'hitl-gate',
        label: 'Verification Gate',
        sub: 'Human-in-the-Loop Review',
        x: 410,
        y: 120,
        purpose: 'Mandatory human checkpoint allowing Approve, Reject, or Escalate before any citizen-facing legal action.',
        stack: 'Decision State Machine',
        responsibilities: 'Prevent unverified AI output from reaching citizens autonomously.',
        io: 'In: AI draft -> Out: Approved guidance / Rejected revision / Escalation.',
        tradeoffs: 'Adds human review latency in exchange for legal safety.',
        failureModes: 'Reviewer queue backlog.',
        security: 'Immutable decision log per case.',
        improveNext: 'Priority routing for urgent tenant/wage/safety cases.',
      },
      {
        id: 'action-step',
        label: 'Guided Action',
        sub: 'Checklist / Notice / Referral',
        x: 590,
        y: 120,
        purpose: 'Generates actionable next steps, required documents list, or legal-aid office referral.',
        stack: 'Document Template Engine',
        responsibilities: 'Translate verified decision into concrete steps.',
        io: 'In: Verified gate decision -> Out: Citizen checklist / referral packet.',
        tradeoffs: 'Template-driven output avoids unpredictable formatting.',
        failureModes: 'Missing local authority contact data.',
        security: 'Read-only shareable summary.',
        improveNext: 'Export printable bilingual notice drafts.',
      },
      {
        id: 'outcome',
        label: 'Tracked Outcome',
        sub: 'Status & Feedback Loop',
        x: 750,
        y: 120,
        purpose: 'Records resolution status and feeds escalation analytics back to improve intake clarity.',
        stack: 'Case State Ledger',
        responsibilities: 'Close the loop from intake to resolution.',
        io: 'In: Action confirmation -> Out: Closed / Follow-up state.',
        tradeoffs: 'Simple state codes keep rural tracking reliable.',
        failureModes: 'User drops off before reporting final resolution.',
        security: 'Anonymized aggregate outcome metrics only.',
        improveNext: 'SMS reminder integration for hearing dates.',
      },
    ],
    edges: [
      { from: 'intake', to: 'ai-proc', label: 'Normalized Facts' },
      { from: 'ai-proc', to: 'hitl-gate', label: 'Draft + Confidence' },
      { from: 'hitl-gate', to: 'action-step', label: 'Approved' },
      { from: 'action-step', to: 'outcome', label: 'Dispatched' },
    ],
  },
  {
    id: 'mental-health-ai',
    pid: 213,
    dwgNo: 'DWG-PRJ-04',
    title: 'AI Dynamic Mental Health Monitoring & Distress Prediction',
    statusBadge: 'startup concept',
    summary:
      'Concept architecture combining multimodal text sentiment and voice stress analytics through a fusion layer, paired with an Explainable AI clinician panel and a strict Ethics & Privacy boundary.',
    stack: ['NLP Sentiment', 'Voice Stress Analytics', 'Multimodal Fusion', 'Explainable AI', 'Privacy Boundary'],
    repos: [],
    myRole: '',
    teammates: '',
    demoUrl: '',
    videoUrl: '',
    failureTargetNodeId: 'voice-emotion',
    failureMessage:
      'Audio stream noisy or voice permission declined -> Fusion Layer degrades gracefully to text-only NLP signals with reduced-confidence tag.',
    nodes: [
      {
        id: 'mv-input',
        label: 'Text / Voice Input',
        sub: 'Consent-Gated Capture',
        x: 60,
        y: 120,
        purpose: 'Opt-in journal text or short voice check-in with explicit per-session consent.',
        stack: 'Client Capture + Local Pre-check',
        responsibilities: 'Ensure zero background passive recording.',
        io: 'In: Opt-in text/audio -> Out: Tokenized text + acoustic frames.',
        tradeoffs: 'Opt-in friction protects trust.',
        failureModes: 'Mic unavailable or noisy environment.',
        security: 'Explicit consent banner; ephemeral audio buffers.',
        improveNext: 'On-device feature extraction before network transmission.',
      },
      {
        id: 'nlp-sent',
        label: 'NLP + Sentiment',
        sub: 'Lexical & Context Signals',
        x: 245,
        y: 65,
        purpose: 'Extracts sentiment polarity, hopelessness markers, and temporal mood shifts from text.',
        stack: 'Transformer / Lexical Classifier',
        responsibilities: 'Score textual distress cues with highlighted trigger phrases.',
        io: 'In: Text tokens -> Out: Sentiment vector + phrase attributions.',
        tradeoffs: 'Requires multilingual calibration (EN/GU/HI).',
        failureModes: 'Sarcasm or code-mixed slang misread.',
        security: 'Strip direct identifiers prior to inference.',
        improveNext: 'Fine-tune on Hinglish/Gujlish mental-health corpora.',
      },
      {
        id: 'voice-emotion',
        label: 'Emotion AI + Voice Stress',
        sub: 'Prosody · Pitch · Pause',
        x: 245,
        y: 195,
        purpose: 'Analyzes acoustic prosody, speech rate, and energy variance for stress indicators.',
        stack: 'MFCC / Prosodic Feature Pipeline',
        responsibilities: 'Provide non-verbal emotional context.',
        io: 'In: Acoustic frames -> Out: Arousal/valence & stress estimate.',
        tradeoffs: 'Background noise degrades signal accuracy.',
        failureModes: 'Microphone denied or high ambient noise.',
        security: 'Discard raw audio immediately after extracting acoustic features.',
        improveNext: 'Client-side WebAudio feature extraction.',
      },
      {
        id: 'fusion',
        label: 'Multimodal Fusion',
        sub: 'Weighted Confidence Merge',
        x: 450,
        y: 120,
        purpose: 'Combines text and voice signals while accounting for missing modalities.',
        stack: 'Confidence-Weighted Fusion Layer',
        responsibilities: 'Emit unified distress trajectory rather than single opaque score.',
        io: 'In: NLP + Voice vectors -> Out: Fused distress state + uncertainty.',
        tradeoffs: 'Interpretable late fusion chosen over black-box early fusion.',
        failureModes: 'Conflicting signals between calm voice and distressed text.',
        security: 'No automated irreversible actions without human review.',
        improveNext: 'Calibrate personalized baseline over time.',
      },
      {
        id: 'xai-panel',
        label: 'Explainable AI Panel',
        sub: 'Feature Attribution View',
        x: 630,
        y: 70,
        purpose: 'Shows *why* a distress flag rose (contributing text phrases, prosody shift, trend) so humans stay in control.',
        stack: 'Attribution Visualizer',
        responsibilities: 'Prevent black-box clinical trust issues.',
        io: 'In: Fused state + attributions -> Out: Human-readable breakdown.',
        tradeoffs: 'Simpler models aid explainability.',
        failureModes: 'Over-interpretation of weak attributions.',
        security: 'Role-gated view.',
        improveNext: 'Export structured summary for counselors.',
      },
      {
        id: 'care-pathway',
        label: 'Alert / Care Pathway',
        sub: 'Support & Helpline Escalation',
        x: 785,
        y: 120,
        purpose: 'Routes elevated distress to grounding exercises, counselor check-in, or verified helpline resources.',
        stack: 'Escalation Rules',
        responsibilities: 'Connect user to human care safely.',
        io: 'In: Threshold crossing -> Out: Gentle intervention or counselor alert.',
        tradeoffs: 'Conservative thresholds avoid alarm fatigue while prioritizing safety.',
        failureModes: 'False positives causing user anxiety.',
        security: 'Crisis escalation contacts audited.',
        improveNext: 'Partner validation with university counseling cells.',
      },
      {
        id: 'ethics-node',
        label: 'Ethics & Privacy Guard',
        sub: 'No Diagnosis · Data Minimization',
        x: 450,
        y: 235,
        purpose: 'Cross-cutting governance node enforcing non-diagnostic framing, user data deletion, and encryption.',
        stack: 'Policy & Consent Enforcement',
        responsibilities: 'Block silent tracking, third-party ad sharing, or autonomous diagnosis claims.',
        io: 'Audits all pipeline stages.',
        tradeoffs: 'Limits telemetry collection intentionally.',
        failureModes: 'Bypassed if third-party trackers are ever added.',
        security: 'Zero third-party analytics.',
        improveNext: 'Formalize DPDP Act compliance checklist.',
      },
    ],
    edges: [
      { from: 'mv-input', to: 'nlp-sent', label: 'Text' },
      { from: 'mv-input', to: 'voice-emotion', label: 'Audio' },
      { from: 'nlp-sent', to: 'fusion', label: 'Text Score' },
      { from: 'voice-emotion', to: 'fusion', label: 'Stress Vector' },
      { from: 'fusion', to: 'xai-panel', label: 'Attributions' },
      { from: 'xai-panel', to: 'care-pathway', label: 'Actionable Flag' },
      { from: 'ethics-node', to: 'fusion', label: 'Privacy Policy', fallback: true },
    ],
  },
  {
    id: 'voice-room-diy',
    pid: 214,
    dwgNo: 'DWG-PRJ-05',
    title: 'DIY Voice-Controlled Room Automation',
    statusBadge: 'working hardware',
    summary:
      'Zero-hub custom voice-controlled room-lighting system wired from microcontroller firmware and relay switching up to speech command recognition — built without commercial smart-home hubs.',
    stack: ['Microcontroller Firmware', 'Relay Driver Stage', 'Serial / Local Control', 'Voice Command Parser'],
    repos: [],
    myRole: '',
    teammates: '',
    demoUrl: '',
    videoUrl: '',
    failureTargetNodeId: 'speech-rec',
    failureMessage:
      'Speech recognizer unavailable or ambient noise -> manual physical wall override / typed serial command toggles relay safely.',
    specialLab: 'voice-room',
    nodes: [
      {
        id: 'voice-in',
        label: 'Voice / Command Input',
        sub: 'Mic or Typed Command',
        x: 60,
        y: 120,
        purpose: 'Captures natural room commands ("desk light on", "all off", "night mode").',
        stack: 'Microphone / Web Speech API (or typed fallback)',
        responsibilities: 'Capture clean intent string with zero cloud smart-hub lock-in.',
        io: 'In: Audio / Text -> Out: Raw transcript.',
        tradeoffs: 'Typed input guarantees deterministic operation when mic/browser speech API is unavailable.',
        failureModes: 'No microphone permission or noisy room.',
        security: 'Local command matching without smart-speaker cloud telemetry.',
        improveNext: 'Add wake-word detection on edge MCU.',
      },
      {
        id: 'speech-rec',
        label: 'Intent Recognition',
        sub: 'Command Tokenizer',
        x: 245,
        y: 120,
        purpose: 'Maps normalized command tokens to device ID + target state (ON / OFF / TOGGLE).',
        stack: 'Keyword / Grammar Matcher',
        responsibilities: 'Reject ambiguous commands rather than toggling mains loads unexpectedly.',
        io: 'In: Transcript -> Out: Serial frame e.g. CMD:RELAY1:ON.',
        tradeoffs: 'Strict grammar beats fuzzy guessing for AC relays.',
        failureModes: 'Accent variation or partial phrase.',
        security: 'Ignores unrecognized tokens.',
        improveNext: 'Multi-language Gujarati/Hindi command aliases.',
      },
      {
        id: 'mcu-fw',
        label: 'MCU Firmware',
        sub: 'GPIO State & Debounce',
        x: 430,
        y: 120,
        purpose: 'Parses serial/control commands, enforces safety debounce, and drives active-low/high GPIO pins.',
        stack: 'Embedded C / Arduino-style Firmware',
        responsibilities: 'Keep deterministic pin state, watchdog reset, and manual override sync.',
        io: 'In: Command byte -> Out: Digital HIGH/LOW GPIO signal.',
        tradeoffs: 'Simple state machine fits tiny flash/RAM footprint.',
        failureModes: 'Power brownout resets pin state.',
        security: 'Local bus only — no open internet port.',
        improveNext: 'Persist last safe relay state in EEPROM.',
      },
      {
        id: 'relay-mod',
        label: 'Opto-Isolated Relay',
        sub: 'Flyback + Mains Isolation',
        x: 615,
        y: 120,
        purpose: 'Safely switches AC room lighting loads from 5V/3.3V microcontroller logic.',
        stack: 'Optocoupler + Transistor Driver + Mechanical Relay',
        responsibilities: 'Galvanically isolate low-voltage logic from AC mains.',
        io: 'In: GPIO signal -> Out: Switched AC circuit.',
        tradeoffs: 'Mechanical relay click vs solid-state relay cost.',
        failureModes: 'Inductive load arcing without snubber/flyback protection.',
        security: 'Physical enclosure & fuse protection mandatory.',
        improveNext: 'Add zero-crossing SSR for silent switching.',
      },
      {
        id: 'room-lights',
        label: 'Room Lighting Load',
        sub: 'Main · Desk · Ambient',
        x: 780,
        y: 120,
        purpose: 'Physical room lighting zones controlled independently or as scenes.',
        stack: 'Switched Lighting Circuits',
        responsibilities: 'Deliver immediate visible feedback on command execution.',
        io: 'In: Relay contact closure -> Out: Illuminated zone.',
        tradeoffs: 'Dedicated zones over single master switch.',
        failureModes: 'Bulb/supply outage.',
        security: 'Parallel manual switch fallback.',
        improveNext: 'Add PWM dimming for low-voltage DC accent strips.',
      },
    ],
    edges: [
      { from: 'voice-in', to: 'speech-rec', label: 'Transcript' },
      { from: 'speech-rec', to: 'mcu-fw', label: 'GPIO Frame' },
      { from: 'mcu-fw', to: 'relay-mod', label: '5V Trigger' },
      { from: 'relay-mod', to: 'room-lights', label: 'Switched Load' },
    ],
  },
  {
    id: 'linux-cli-suite',
    pid: 215,
    dwgNo: 'DWG-PRJ-06',
    title: 'Linux CLI & Systems Automation Suite',
    statusBadge: 'coursework',
    summary:
      'Unix text-processing pipelines (grep | sort | uniq -c) and cron job scheduling tools built from Linux/Unix lab practicals and personal automation workflows.',
    stack: ['Bash', 'POSIX Pipes', 'grep / sort / uniq', 'cron', 'Linux/Unix'],
    repos: [],
    myRole: '',
    teammates: '',
    demoUrl: '',
    videoUrl: '',
    failureTargetNodeId: 'pipe-sort',
    failureMessage:
      'Unsorted input fed directly to uniq -c -> frequency counts fragment across duplicate keys; inserting `sort` restores accurate aggregation.',
    specialLab: 'linux-pipeline',
    nodes: [
      {
        id: 'stdin-src',
        label: 'Log / Text Stream',
        sub: 'stdin / auth.log',
        x: 60,
        y: 120,
        purpose: 'Raw line-oriented text or syslog records streamed via standard input.',
        stack: 'POSIX File Descriptor 0 (stdin)',
        responsibilities: 'Supply newline-delimited records.',
        io: 'In: Raw file/stream -> Out: Line stream.',
        tradeoffs: 'Streaming avoids loading multi-GB logs into RAM.',
        failureModes: 'Binary or malformed encoding.',
        security: 'Read-only input processing.',
        improveNext: 'Support compressed .gz logs via zcat.',
      },
      {
        id: 'pipe-grep',
        label: 'grep Filter',
        sub: 'Regex Line Selection',
        x: 245,
        y: 120,
        purpose: 'Filters matching events (e.g. FAILED, WARN, or C++ tags) before sorting.',
        stack: 'POSIX / Extended RegEx',
        responsibilities: 'Drop irrelevant lines early to shrink downstream sort cost.',
        io: 'In: All lines -> Out: Matching subset.',
        tradeoffs: 'Filtering before sorting cuts O(N log N) work dramatically.',
        failureModes: 'Overly greedy regex pattern.',
        security: 'Treat patterns cleanly without shell injection.',
        improveNext: 'Highlight byte offsets.',
      },
      {
        id: 'pipe-sort',
        label: 'sort Stage',
        sub: 'Group Adjacent Keys',
        x: 430,
        y: 120,
        purpose: 'Orders identical keys contiguously so uniq -c can count in O(1) memory.',
        stack: 'External Merge Sort',
        responsibilities: 'Group duplicate lines together.',
        io: 'In: Filtered lines -> Out: Sorted lines.',
        tradeoffs: 'Blocks until EOF on stdin before emitting.',
        failureModes: 'Skipping sort breaks uniq -c counting.',
        security: 'Locale-aware LC_ALL=C for deterministic byte order.',
        improveNext: 'Parallel sort threads (-S / --parallel).',
      },
      {
        id: 'pipe-uniq',
        label: 'uniq -c + sort -nr',
        sub: 'Frequency Histogram',
        x: 615,
        y: 120,
        purpose: 'Collapses adjacent identical lines into frequency counts.',
        stack: 'POSIX Stream Aggregator',
        responsibilities: 'Summarize high-frequency anomalies cleanly.',
        io: 'In: Sorted lines -> Out: Count + key pairs.',
        tradeoffs: 'Composes small single-purpose tools instead of monolithic scripts.',
        failureModes: 'Requires pre-sorted input.',
        security: 'Bounded memory per line.',
        improveNext: 'Emit JSON lines for dashboard ingestion.',
      },
      {
        id: 'cron-sched',
        label: 'cron Scheduler',
        sub: '5-Field Time Spec',
        x: 785,
        y: 120,
        purpose: 'Triggers periodic health checks, backups, and log summaries unattended.',
        stack: 'Vixie / POSIX Cron Daemon',
        responsibilities: 'Evaluate min/hour/dom/mon/dow expressions accurately.',
        io: 'In: 5-field crontab expression -> Out: Next execution timestamps.',
        tradeoffs: 'Deterministic wall-clock scheduling vs systemd timers.',
        failureModes: 'Overlapping jobs if previous run stalls.',
        security: 'Explicit PATH & flock locking in crontab commands.',
        improveNext: 'Wrap jobs with flock + alert webhook.',
      },
    ],
    edges: [
      { from: 'stdin-src', to: 'pipe-grep', label: 'pipe |' },
      { from: 'pipe-grep', to: 'pipe-sort', label: 'pipe |' },
      { from: 'pipe-sort', to: 'pipe-uniq', label: 'pipe |' },
      { from: 'pipe-uniq', to: 'cron-sched', label: 'Scheduled Digest', fallback: true },
    ],
  },
];

// ----------------------------------------------------------------------------
// Skills Matrix (honest levels only: Learning | Comfortable | Strong)
// ----------------------------------------------------------------------------
export const SKILLS = [
  {
    category: 'Systems, Algorithms & Core CS',
    items: [
      { name: 'C++ & STL', level: 'Strong', context: 'DP, greedy, backtracking, bit manipulation, two pointers' },
      { name: 'Data Structures & Algorithms', level: 'Strong', context: 'Problem solving & complexity analysis' },
      { name: 'Linux / Unix & Bash / cron', level: 'Comfortable', context: 'Shell pipelines, cron automation, lab practicals' },
      { name: 'Operating Systems Internals', level: 'Comfortable', context: 'CPU scheduling, paging, processes (Sem 4 coursework)' },
      { name: '8085 Microprocessor Assembly', level: 'Comfortable', context: 'Instruction set, flags, registers, memory addressing' },
      { name: 'Digital Logic Design', level: 'Comfortable', context: 'Boolean gates, adders, muxes, latches' },
    ],
  },
  {
    category: 'Backend, Full-Stack & AI',
    items: [
      { name: 'Python & FastAPI', level: 'Comfortable', context: 'StudyStack AI & SehatSetu triage backends' },
      { name: 'SQLite & Relational SQL', level: 'Comfortable', context: 'JeevanSetu/SehatSetu & Amazon RDS coursework' },
      { name: 'HTML / CSS / Vanilla JS', level: 'Comfortable', context: 'Zero-dependency UIs, WebRTC clients, JeetOS' },
      { name: 'React & TypeScript', level: 'Learning', context: 'StudyStack AI frontend' },
      { name: 'WebRTC Signaling & Media', level: 'Learning', context: 'JeevanSetu peer consultation rooms' },
      { name: 'LLM Grounding / RAG Pipelines', level: 'Learning', context: 'Gemini API + extractive fallback, Groq triage' },
    ],
  },
  {
    category: 'Cloud, Analytics & Hardware',
    items: [
      { name: 'AWS / Amazon RDS', level: 'Learning', context: 'AWS Academy / AWS course & badge' },
      { name: 'Power BI', level: 'Comfortable', context: 'Power BI certification' },
      { name: 'Arduino & Relay Hardware', level: 'Comfortable', context: 'Arduino workshop + DIY voice room automation' },
    ],
  },
];

// ----------------------------------------------------------------------------
// Education
// ----------------------------------------------------------------------------
export const EDUCATION = {
  institution: 'GLS University',
  degree: 'B.Tech in Computer Science & Engineering (CSE)',
  year: '2nd Year — Semester 4 (2026)',
  coursework: CONFIG.coursework,
};

// ----------------------------------------------------------------------------
// Credentials Vault (6 PCIe Slots: 4 filled, 2 empty)
// Unknown fields stay "" intentionally; public view hides empty sub-fields.
// ----------------------------------------------------------------------------
export const CREDENTIALS = [
  {
    id: 'power-bi-cert',
    slotCode: 'PCIe_x16 // SLOT 01',
    type: 'certificate',
    title: 'Power BI Certificate',
    issuer: '', // TODO_JEET
    issuedOn: '', // TODO_JEET
    credentialId: '', // TODO_JEET
    verifyUrl: '', // TODO_JEET
    imageUrl: '', // TODO_JEET: e.g. './assets/certs/power-bi.png'
    pdfUrl: '', // TODO_JEET
    skills: ['Power BI', 'Data Modeling', 'Dashboards'],
    accent: 'emerald',
    status: 'filled',
  },
  {
    id: 'arduino-workshop-cert',
    slotCode: 'PCIe_x8  // SLOT 02',
    type: 'certificate',
    tag: 'hardware',
    title: 'Arduino Hardware Workshop Certificate',
    issuer: '', // TODO_JEET
    issuedOn: '', // TODO_JEET
    credentialId: '', // TODO_JEET
    verifyUrl: '', // TODO_JEET
    imageUrl: '', // TODO_JEET
    pdfUrl: '', // TODO_JEET
    skills: ['Arduino', 'Embedded Systems', 'Hardware Prototyping'],
    accent: 'amber',
    status: 'filled',
  },
  {
    id: 'aws-course-cert',
    slotCode: 'PCIe_x8  // SLOT 03',
    type: 'certificate',
    title: 'AWS Course Completion Certificate',
    issuer: 'AWS Academy / Course',
    issuedOn: '', // TODO_JEET
    credentialId: '', // TODO_JEET
    verifyUrl: '', // TODO_JEET
    imageUrl: '', // TODO_JEET
    pdfUrl: '', // TODO_JEET
    skills: ['AWS', 'Amazon RDS', 'Cloud Computing'],
    accent: 'cyan',
    status: 'filled',
  },
  {
    id: 'aws-badge',
    slotCode: 'PCIe_x4  // SLOT 04',
    type: 'badge',
    title: 'AWS Badge',
    issuer: '', // TODO_JEET
    issuedOn: '', // TODO_JEET
    credentialId: '', // TODO_JEET
    verifyUrl: '', // TODO_JEET
    // Drop a real badge image at ./assets/badges/ and set imageUrl; otherwise renders a neutral SVG hexagon labelled "BADGE".
    imageUrl: '',
    pdfUrl: '',
    skills: ['AWS', 'Cloud Foundations'],
    accent: 'cyan',
    status: 'filled',
  },
  {
    id: 'slot-05-empty',
    slotCode: 'PCIe_x4  // SLOT 05',
    type: 'certificate',
    title: '',
    issuer: '',
    issuedOn: '',
    credentialId: '',
    verifyUrl: '',
    imageUrl: '',
    pdfUrl: '',
    skills: [],
    accent: 'muted',
    status: 'empty',
  },
  {
    id: 'slot-06-empty',
    slotCode: 'PCIe_x1  // SLOT 06',
    type: 'badge',
    title: '',
    issuer: '',
    issuedOn: '',
    credentialId: '',
    verifyUrl: '',
    imageUrl: '',
    pdfUrl: '',
    skills: [],
    accent: 'muted',
    status: 'empty',
  },
];

// ----------------------------------------------------------------------------
// Journey Timeline (`git log --graph` aesthetic — strictly verified facts + editable slots)
// ----------------------------------------------------------------------------
export const JOURNEY_COMMITS = [
  {
    hash: 'a10f4c2',
    branch: 'academics',
    date: 'B.Tech CSE · Sem 4 (2026)',
    title: 'GLS University — Systems & Core CS Foundations',
    details: 'Coursework in DSA (C++), Operating Systems, Digital Logic Design, 8085 Microprocessor Architecture, Linux/Unix practicals, and Cloud Computing (AWS Academy / Amazon RDS).',
  },
  {
    hash: 'b38e910',
    branch: 'hardware',
    date: 'Hardware Track',
    title: 'Arduino Hardware Workshop & DIY Voice-Controlled Room Lighting',
    details: 'Completed Arduino hardware workshop and wired a zero-hub voice-controlled room-lighting system using microcontroller firmware and relays.',
  },
  {
    hash: 'c72d114',
    branch: 'certifications',
    date: 'Credentials',
    title: 'Power BI Certificate + AWS Course & Badge',
    details: 'Completed Power BI certification and AWS cloud computing course (including Amazon RDS) with accompanying AWS badge.',
  },
  {
    hash: 'd94a018',
    branch: 'self-learning',
    date: 'Personal Build',
    title: 'Built StudyStack AI & Mental Health Monitoring Concept',
    details: 'Shipped StudyStack AI (React 19 + PDF.js + FastAPI grounded Gemini/extractive RAG proxy) and designed an explainable multimodal distress-prediction concept.',
  },
  {
    hash: 'e61b709',
    branch: 'hackathons',
    date: 'SIH 2026',
    title: 'Smart India Hackathon 2026 — JeevanSetu/SehatSetu & Nyay Setu',
    details: 'Built rural healthcare accessibility (SIH 26133: Python HTTP/SQLite/WebRTC + FastAPI AI triage) and Nyay Setu legal-tech workflow.',
  },
  {
    hash: 'f000000',
    branch: 'self-learning',
    date: 'TODO_JEET',
    title: 'Editable Milestone Slot (Add upcoming internship / hackathon / release in data.js)',
    details: 'Edit JOURNEY_COMMITS in data.js to append verified dates or future milestones.',
    editableSlot: true,
  },
];

// ----------------------------------------------------------------------------
// Virtual Filesystem (powers CLI commands: ls, cd, cat, tree, grep, wc, etc.)
// ----------------------------------------------------------------------------
export function buildInitialVFS() {
  const email = CONFIG.getEmail();
  const vfs = {
    'about.txt': `${CONFIG.name} — ${CONFIG.tagline}\n${CONFIG.education}\nLanguages: ${CONFIG.languages.join(', ')}\nPhilosophy: ${CONFIG.philosophy}\n`,
    'bio.txt': `[ONE-LINER]\n${I18N.en.oneLiner}\n\n[SHORT BIO]\n${I18N.en.shortBio}\n\n[LONG BIO]\n${I18N.en.longBio}\n`,
    'contact': `Name: ${CONFIG.name}\nEmail: ${email}\nGitHub: ${CONFIG.github}\nLinkedIn: ${CONFIG.linkedin}\n`,
    'education': {
      'gls-university.txt': `${EDUCATION.institution}\n${EDUCATION.degree}\n${EDUCATION.year}\n\nCoursework:\n${EDUCATION.coursework.map((c) => `- ${c}`).join('\n')}\n`,
    },
    'projects': {},
    'skills': {},
    'credentials': {},
    'logs': {
      'boot.log': `[0.000] JeetOS ${CONFIG.kernelRelease} initializing...\n[0.142] VFS mounted at /\n[0.310] Coursework drivers loaded: 8085, logic, scheduler, paging\n`,
    },
  };

  for (const p of PROJECTS) {
    const repoLines = p.repos.length
      ? p.repos.map((r) => `  - [${r.role}] ${r.label}: ${r.url}`).join('\n')
      : '  - (none linked yet / local build)';
    vfs.projects[`${p.id}.md`] = `# ${p.title}\nStatus: ${p.statusBadge}\nPID: ${p.pid}\nStack: ${p.stack.join(', ')}\n\n${p.summary}\n\nRepositories:\n${repoLines}\n`;
  }

  // Flat & categorized skill files so both `cat /skills/...` and `cat skills | grep C++ | wc -l` work.
  for (const group of SKILLS) {
    const slug = group.category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    vfs.skills[`${slug}.txt`] = group.items
      .map((item) => `${item.name} [${item.level}] — ${item.context}`)
      .join('\n') + '\n';
  }

  for (const c of CREDENTIALS) {
    if (c.status === 'filled') {
      vfs.credentials[`${c.id}.txt`] = `Title: ${c.title}\nType: ${c.type}\nSlot: ${c.slotCode}\nIssuer: ${c.issuer || 'N/A (add in data.js)'}\nSkills: ${c.skills.join(', ')}\nVerify URL: ${c.verifyUrl || 'Not set'}\n`;
    } else {
      vfs.credentials[`${c.id}.txt`] = `Slot: ${c.slotCode}\nStatus: AWAITING CREDENTIAL\n`;
    }
  }

  return vfs;
}

export const MAN_PAGES = {
  help: 'help — list available JeetOS shell commands and shortcuts.',
  ls: 'ls [path] — list directory contents in the virtual filesystem.',
  cd: 'cd [path] — change working directory (supports /, .., ~).',
  pwd: 'pwd — print current working directory.',
  cat: 'cat <file|dir> — print file contents (or concatenated files if directory).',
  tree: 'tree [path] — display recursive directory tree.',
  grep: 'grep [-i] <pattern> [file] — filter lines matching pattern (works in pipes).',
  head: 'head [-n N] [file] — print first N lines (default 10).',
  tail: 'tail [-n N] [file] — print last N lines (default 10).',
  sort: 'sort [-r] [-n] [file] — sort lines.',
  uniq: 'uniq [-c] [file] — collapse adjacent duplicate lines (with optional counts).',
  wc: 'wc [-l|-w|-c] [file] — count lines, words, bytes.',
  echo: 'echo <text> — print text (supports > redirection into virtual files).',
  man: 'man <cmd> — display manual entry for a command.',
  whoami: 'whoami — print current portfolio identity.',
  projects: 'projects — list all 6 portfolio projects with PIDs and status badges.',
  sih: 'sih — inspect SIH 2026 builds (JeevanSetu/SehatSetu & Nyay Setu).',
  dsa: 'dsa — list C++ DSA paradigms and jump to the C++ DSA Lab.',
  skills: 'skills — print categorized skill matrix with honest proficiency words.',
  credentials: 'credentials — list all 6 motherboard credential slots.',
  repos: 'repos — list linked GitHub repositories.',
  contact: 'contact — display email, GitHub, and LinkedIn contact info.',
  theme: 'theme [dark|paper|contrast] — switch or inspect active color theme.',
  lang: 'lang [en|gu|hi] — switch language (English, Gujarati, Hindi).',
  sound: 'sound [on|off] — toggle subtle UI key-click audio.',
  clear: 'clear — clear terminal output.',
  neofetch: 'neofetch — print JeetOS system specification summary.',
  uptime: 'uptime — show session uptime.',
  date: 'date — show current local date/time.',
  history: 'history — print command history.',
  open: 'open <github|linkedin|email|studystack|jeevansetu|sehatsetu|resume|tests> — open external link or section.',
  resume: 'resume — open Resume.sh drawer.',
  fortune: 'fortune — print a systems-engineering aphorism.',
  git: 'git log --oneline — print commit timeline from data.js.',
  reboot: 'reboot — replay the JeetOS boot sequence.',
};

export const FORTUNES = [
  'Premature abstraction is expensive; a clear state machine and a 10-line test suite are cheap.',
  'Understand one layer lower than your framework: that is where the real bugs live.',
  'Deterministic rule overrides keep probabilistic AI safe in critical workflows.',
  'Measure before optimising; inspect the assembly before guessing.',
];

// ----------------------------------------------------------------------------
// OS & Hardware Lab Presets
// ----------------------------------------------------------------------------
export const SCHEDULER_DEFAULT_PROCESSES = [
  { id: 'P1', arrival: 0, burst: 5, priority: 2 },
  { id: 'P2', arrival: 1, burst: 3, priority: 1 },
  { id: 'P3', arrival: 2, burst: 8, priority: 4 },
  { id: 'P4', arrival: 3, burst: 6, priority: 3 },
];

export const PAGING_PRESETS = [
  {
    id: 'belady',
    name: "Belady's Anomaly (FIFO 3 vs 4 frames)",
    frames: 3,
    refs: '1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5',
    note: 'With FIFO, 3 frames produces 9 faults while 4 frames produces 10 faults.',
  },
  {
    id: 'textbook',
    name: 'Textbook Reference String',
    frames: 3,
    refs: '7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1',
    note: 'Classic 20-reference workload comparing FIFO, LRU, and Optimal.',
  },
];

export const EMU8085_PRESETS = [
  {
    id: 'add-two',
    name: 'Add Two Numbers (MVI + ADD + STA)',
    code: `; Add 0x25 and 0x1A, store result at 0x0030
MVI A, 25H
MVI B, 1AH
ADD B
STA 0030H
HLT`,
  },
  {
    id: 'sum-n',
    name: 'Sum 1..N (N = 5)',
    code: `; Sum integers 1..5 -> A = 0x0F (15), stored at 0x0032
MVI C, 05H
MVI A, 00H
LOOP: ADD C
DCR C
JNZ LOOP
STA 0032H
HLT`,
  },
  {
    id: 'find-max',
    name: 'Find Maximum in Memory Block',
    code: `; Store 3 bytes at 0020H..0022H, then find max -> 0034H
MVI A, 14H
STA 0020H
MVI A, 3CH
STA 0021H
MVI A, 27H
STA 0022H
MVI C, 03H
MVI L, 20H
MVI H, 00H
MVI A, 00H
SCAN: MOV B, M
CMP B
JNC SKIP
MOV A, B
SKIP: INR L
DCR C
JNZ SCAN
STA 0034H
HLT`,
  },
  {
    id: 'count-bits',
    name: 'Count Set Bits (Brian Kernighan style via ANA + DCR)',
    code: `; Count set bits of 0x2D (00101101 -> 4 bits) -> B = 04H
MVI A, 2DH
MVI B, 00H
NEXT: CPI0 ; (or ANA A)
ANA A
JZ DONE
MOV C, A
DCR C
ANA C
INR B
JMP NEXT
DONE: MOV A, B
STA 0036H
HLT`,
  },
];

// Clean valid 8085 instructions only for the 4th preset (no invalid pseudo-op):
EMU8085_PRESETS[3].code = `; Count set bits in 0x2D (00101101b = 4 bits) -> 0036H
MVI A, 2DH
MVI B, 00H
LOOP: ANA A
JZ DONE
MOV C, A
DCR C
ANA C
INR B
JMP LOOP
DONE: MOV A, B
STA 0036H
HLT`;

export const LOGIC_PRESETS = [
  { id: 'half-adder', name: 'Half Adder (Sum & Carry)' },
  { id: 'full-adder', name: 'Full Adder (A, B, Cin)' },
  { id: 'mux-2to1', name: '2:1 Multiplexer (Sel, D0, D1)' },
  { id: 'sr-latch', name: 'NOR SR Latch (S, R)' },
];

// ----------------------------------------------------------------------------
// C++ DSA Lab Topics (6 paradigms)
// ----------------------------------------------------------------------------
export const DSA_TOPICS = [
  {
    id: 'dp',
    label: 'Dynamic Programming',
    title: '0/1 Knapsack & LCS (Tabulation vs Memoization)',
    timeComplexity: 'O(n * W) / O(m * n)',
    spaceComplexity: 'O(n * W) / O(m * n)',
    bruteComplexity: 'O(2^n)',
    comparisonNote: 'Exponential O(2^n) subset recursion collapses to polynomial DP table states.',
    cppCode: `int knapsack(int W, const vector<int>& wt, const vector<int>& val) {
  int n = wt.size();
  vector<vector<int>> dp(n + 1, vector<int>(W + 1, 0));
  for (int i = 1; i <= n; ++i) {
    for (int w = 0; w <= W; ++w) {
      dp[i][w] = dp[i - 1][w];
      if (wt[i - 1] <= w) {
        dp[i][w] = max(dp[i][w], val[i - 1] + dp[i - 1][w - wt[i - 1]]);
      }
    }
  }
  return dp[n][W];
}`,
  },
  {
    id: 'greedy',
    label: 'Greedy',
    title: 'Activity Selection (Earliest Finish Time)',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(1) auxiliary',
    bruteComplexity: 'O(2^n)',
    comparisonNote: 'Sorting by finish time proves an optimal greedy exchange choice in O(n log n).',
    cppCode: `int maxActivities(vector<pair<int,int>>& iv) {
  sort(iv.begin(), iv.end(), [](auto& a, auto& b) {
    return a.second < b.second;
  });
  int count = 0, lastEnd = -1;
  for (auto& [start, end] : iv) {
    if (start >= lastEnd) {
      ++count;
      lastEnd = end;
    }
  }
  return count;
}`,
  },
  {
    id: 'bit',
    label: 'Bit Manipulation',
    title: 'Bit Toggle & Brian Kernighan Popcount',
    timeComplexity: 'O(k) where k = set bits',
    spaceComplexity: 'O(1)',
    bruteComplexity: 'O(log2 n) fixed 32/64 checks',
    comparisonNote: 'n &= (n - 1) clears the lowest set bit directly in k iterations.',
    cppCode: `int countSetBits(unsigned int n) {
  int bits = 0;
  while (n > 0) {
    n &= (n - 1); // clears lowest set bit
    ++bits;
  }
  return bits;
}`,
  },
  {
    id: 'backtrack',
    label: 'Backtracking',
    title: 'N-Queens Solver (Row-by-Row Pruning)',
    timeComplexity: 'O(N!)',
    spaceComplexity: 'O(N) recursion + bitmasks',
    bruteComplexity: 'O(N^N) unpruned placements',
    comparisonNote: 'Column & diagonal pruning cuts search space drastically below N^N.',
    cppCode: `void solve(int r, int n, vector<int>& cols, vector<vector<int>>& ans) {
  if (r == n) { ans.push_back(cols); return; }
  for (int c = 0; c < n; ++c) {
    bool ok = true;
    for (int pr = 0; pr < r; ++pr) {
      if (cols[pr] == c || abs(cols[pr] - c) == r - pr) { ok = false; break; }
    }
    if (ok) { cols[r] = c; solve(r + 1, n, cols, ans); }
  }
}`,
  },
  {
    id: 'twopointer',
    label: 'Two Pointers',
    title: 'Two-Sum on Sorted Array',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    bruteComplexity: 'O(n^2) nested pairs',
    comparisonNote: 'Monotonic inward contraction eliminates nested pair scanning.',
    cppCode: `pair<int,int> twoSumSorted(const vector<int>& a, int target) {
  int l = 0, r = (int)a.size() - 1;
  while (l < r) {
    int sum = a[l] + a[r];
    if (sum == target) return {l, r};
    if (sum < target) ++l;
    else --r;
  }
  return {-1, -1};
}`,
  },
  {
    id: 'stl',
    label: 'STL',
    title: 'Top-K Frequencies (unordered_map + priority_queue)',
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(n)',
    bruteComplexity: 'O(n^2) repeated max scan',
    comparisonNote: 'Hash frequency counting + bounded min-heap keeps heap work at O(log k).',
    cppCode: `vector<int> topKFrequent(const vector<int>& nums, int k) {
  unordered_map<int, int> freq;
  for (int x : nums) ++freq[x];
  priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
  for (auto& [val, cnt] : freq) {
    pq.push({cnt, val});
    if ((int)pq.size() > k) pq.pop();
  }
  vector<int> out;
  while (!pq.empty()) { out.push_back(pq.top().second); pq.pop(); }
  return out;
}`,
  },
];
