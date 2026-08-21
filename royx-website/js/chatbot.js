/* ============================================================
   ROYX DRIVE — AI Assistant  (rule-based, zero API cost)
   Premium redesign — Tesla-inspired minimal dark theme
   ============================================================ */
(function () {
  'use strict';

  /* ── KNOWLEDGE BASE ──────────────────────────────────────── */
  var KB = [
    {
      keys: ['hello','hi','hey','good morning','good afternoon','good evening','howdy','start','help'],
      answer: "Hello! Welcome to ROYX DRIVE.\n\nI can help you with pricing, shipping time, available vehicles, payments, customs clearance, and more.\n\nWhat would you like to know?",
      chips: ['How much does it cost?','How long is shipping?','What cars do you have?']
    },
    {
      keys: ['price','cost','how much','cedi','dollar','budget','afford','cheap','expensive','fee','charge','quote'],
      answer: "Our pricing depends on the vehicle:\n\n**Used cars (USA / Canada)**\nGHS 35,000 – 120,000+ based on make, model & condition\n\n**Brand-new cars (China)**\nGHS 90,000 – 250,000+\n\n**Salvage / rebuilt cars**\n30–40% less than clean title — excellent value\n\nAll prices are **fully all-inclusive** — vehicle cost, shipping, Ghana customs, and doorstep delivery. No hidden fees.\n\nSend us a WhatsApp with the car you want for a specific quote.",
      chips: ['How do I pay?','What cars do you have?','Place a special order']
    },
    {
      keys: ['how long','time','days','weeks','month','shipping time','arrive','arrival','delivery time','wait','duration','fast','quick'],
      answer: "Typical delivery timelines:\n\n**USA / Canada → Ghana**\n30 – 60 days total\n• Ocean shipping: 3 – 5 weeks\n• Port clearance: 1 – 2 weeks\n\n**China (brand-new) → Ghana**\n45 – 75 days\n\nWe send you updates at every stage so you always know exactly where your car is.",
      chips: ['How much does it cost?','How does the process work?','What countries do you source from?']
    },
    {
      keys: ['process','how does it work','steps','procedure','how to','what happen','then what','after'],
      answer: "Here is how it works:\n\n**1. Tell us your dream car**\nShare make, model, year, budget, and title preference.\n\n**2. We source it**\nWe find the best deal across USA, Canada, or China.\n\n**3. You confirm**\nWe send full photos, inspection report, and Carfax before any payment.\n\n**4. Pay deposit**\nWe proceed only once you are 100% satisfied.\n\n**5. We ship**\nYour car is shipped and tracked in real time.\n\n**6. Customs clearance**\nWe handle everything at the port.\n\n**7. Delivery**\nDelivered to your door anywhere in Ghana.\n\nSimple, transparent, zero stress.",
      chips: ['How much does it cost?','How long is shipping?','Place a special order']
    },
    {
      keys: ['pay','payment','momo','mobile money','bank','transfer','deposit','installment','plan','cash','airtel','vodafone','mtn','balance'],
      answer: "We accept multiple payment methods:\n\n**Mobile Money**\nMTN MoMo, Vodafone Cash, AirtelTigo Money\n\n**Bank Transfer**\nGhana and international banks\n\n**Cash**\nIn person at our Accra office\n\nWe also offer deposit + balance structures for most orders. WhatsApp us to discuss a payment plan that works for your budget.",
      chips: ['How much does it cost?','Contact ROYX DRIVE']
    },
    {
      keys: ['country','countries','source','where from','usa','america','canada','china','import from','which country'],
      answer: "We source vehicles from three countries:\n\n**USA** — Clean title and salvage cars, widest selection\n\n**Canada** — Clean title and salvage cars\n\n**China** — Brand-new vehicles (EVs, sedans, SUVs, trucks)\n\nAll vehicles come with full documentation — Carfax for USA/Canada, manufacturer certificates for China.",
      chips: ['What cars do you have?','How long is shipping?','How much does it cost?']
    },
    {
      keys: ['car','vehicle','available','stock','inventory','have','type','suv','sedan','pickup','truck','toyota','honda','hyundai','lexus','ford','byd','mercedes','bmw','nissan','kia','mazda','volkswagen','vw','mitsubishi','subaru'],
      answer: "We carry a wide range of vehicles:\n\n**Used Cars (USA / Canada)**\nToyota, Honda, Lexus, Hyundai, Ford, Nissan, Kia, Mazda, BMW, Mercedes, Mitsubishi, Subaru and more\n\n**Brand-New Cars (China)**\nBYD, Chery, Haval, Geely, Changan and other top brands\n\nCan't find what you want? Our Special Order service lets you request any specific car.",
      chips: ['Browse inventory','Place a special order','How much does it cost?']
    },
    {
      keys: ['salvage','accident','rebuild','rebuilt','damage','total loss','insurance write','written off'],
      answer: "A **salvage title** means the car was declared a total loss by insurance — usually from an accident, flood, or theft recovery. When properly repaired, they offer 30–40% savings compared to clean title.\n\nAt ROYX DRIVE we are always transparent:\n\n• Full condition report and real photos before you pay\n• Carfax vehicle history included\n• Honest description of all repairs\n\nMany customers choose salvage for the excellent value. We never hide anything.",
      chips: ['How much does it cost?','How does the process work?','Contact ROYX DRIVE']
    },
    {
      keys: ['clean title','no accident','accident free','clean car','original'],
      answer: "Clean title cars have no major insurance claims — they come from normal ownership with a full clean history.\n\nWe source clean title cars from USA and Canada. You will receive a **Carfax report** confirming the full history before you pay.\n\nClean title cars cost more than salvage but give you complete peace of mind.",
      chips: ['How much does it cost?','What countries do you source from?','Browse inventory']
    },
    {
      keys: ['customs','dvla','registration','clear','clearance','port','duty','tax','import duty','tema','harbour'],
      answer: "We handle all customs and registration for you:\n\n• Ghana customs clearance at the port\n• DVLA registration (available on request)\n• All import duties included in your quoted price\n\nYou do not need to visit the port or deal with any paperwork. We manage everything end-to-end.",
      chips: ['Is the price all-inclusive?','How does the process work?']
    },
    {
      keys: ['special order','specific','request','custom order','find for me','looking for','want a specific','particular car','wish','dream car'],
      answer: "Our **Special Order** service is perfect for this.\n\nTell us:\n• Brand and model\n• Preferred year range\n• Mileage preference\n• Your budget\n• Any specific features (colour, trim, etc.)\n\nWe search our USA, Canada, and China networks to find exactly what you want. Fill out the Special Order form on the website or WhatsApp us directly.",
      chips: ['How long is shipping?','How much does it cost?','Contact ROYX DRIVE']
    },
    {
      keys: ['deliver','outside accra','kumasi','tamale','cape coast','takoradi','nationwide','region','everywhere','my area','my location','ashanti','northern','western'],
      answer: "Yes — we deliver across all of Ghana:\n\n• Accra and Greater Accra\n• Kumasi and Ashanti Region\n• Tamale and Northern Region\n• Cape Coast and Central Region\n• Takoradi and Western Region\n• And beyond\n\nAdditional delivery charges may apply outside Greater Accra. WhatsApp us with your location for a specific quote.",
      chips: ['How much does it cost?','Contact ROYX DRIVE']
    },
    {
      keys: ['trust','legit','scam','safe','real','genuine','verified','guarantee','fraud','reliable','reputation','fake','doubt','sure','certain','confident'],
      answer: "ROYX DRIVE is a verified, legitimate vehicle importer based in Accra, Ghana.\n\nWhy 200+ customers trust us:\n\n• Full photos and Carfax **before** you pay anything\n• 200+ vehicles successfully delivered\n• Transparent all-inclusive pricing\n• Real customer photos on our Reviews page\n• WhatsApp team available 7 days a week\n\nWe never ask for payment without showing you full proof of the vehicle first. You can also visit our office in Accra.",
      chips: ['See customer reviews','How does the process work?','Contact ROYX DRIVE']
    },
    {
      keys: ['contact','call','phone','number','reach','speak','talk','agent','human','person','team','staff','office','representative'],
      answer: "Reach our team any time:\n\n**WhatsApp:** +233 595 213 138 (fastest)\n**Phone:** +233 595 213 138\n**Email:** royxlogistics@gmail.com\n**Location:** Accra, Ghana\n\n**Hours:** Mon – Sat 8AM – 8PM | Sun 10AM – 6PM\n\nWhatsApp is the fastest — we typically reply within minutes during business hours.",
      chips: ['Open WhatsApp','Send an email']
    },
    {
      keys: ['hour','open','close','when are you','business hour','working hour','office hour','sunday','weekend','saturday'],
      answer: "Our business hours:\n\n**Monday – Saturday:** 8:00 AM – 8:00 PM\n**Sunday:** 10:00 AM – 6:00 PM\n\nYou can WhatsApp us any time and we will reply as soon as we are open. We check messages 7 days a week.",
      chips: ['Contact ROYX DRIVE','How does the process work?']
    },
    {
      keys: ['ev','electric','hybrid','plug in','charge','battery','tesla','electric car'],
      answer: "Yes — we import **electric vehicles (EVs)** and hybrids:\n\n**Brand-new from China:**\nBYD Seal, BYD Atto 3, BYD Dolphin, BYD Han, Chery, Geely and other EV brands\n\n**Used from USA / Canada:**\nUsed hybrids and plug-in hybrids available\n\nEVs offer lower running costs and modern technology. WhatsApp us to see what EV options are currently available.",
      chips: ['How much does it cost?','How long is shipping?','Place a special order']
    },
    {
      keys: ['include','all inclusive','hidden','extra cost','additional fee','total cost','final price','what is included'],
      answer: "Yes — the price we quote is **100% all-inclusive:**\n\n• Vehicle purchase cost\n• International ocean freight\n• Ghana port charges\n• Customs duties and import taxes\n• Inland delivery to your location\n\nNo hidden fees. No surprises. What we quote is what you pay.",
      chips: ['How much does it cost?','How does the process work?','Contact ROYX DRIVE']
    },
    {
      keys: ['new car','brand new','fresh','0 km','zero km','new vehicle','latest model','factory'],
      answer: "We import **brand-new vehicles** directly from China:\n\n• BYD (electric and hybrid range)\n• Haval (SUVs)\n• Chery (sedans and SUVs)\n• Geely (sedans and SUVs)\n• Changan and more\n\nNew cars come with **manufacturer warranty** and full documentation. Delivery typically takes 45 – 75 days.",
      chips: ['How much does it cost?','How long is shipping?','Place a special order']
    },
    {
      keys: ['document','paper','title','carfax','history','proof','certificate','receipt','log book'],
      answer: "All vehicles come with full documentation:\n\n**USA / Canada cars:**\n• Title document (clean or salvage)\n• Carfax vehicle history report\n• Bill of sale and export papers\n\n**China new cars:**\n• Manufacturer certificate of origin\n• Bill of lading and export documents\n\nAfter delivery we assist with DVLA registration so your car is fully road-legal.",
      chips: ['How does the process work?','Contact ROYX DRIVE']
    },
    {
      keys: ['thank','thanks','appreciate','helpful','great','awesome','perfect','nice','good job','well done','excellent'],
      answer: "You're welcome. Happy to help.\n\nFeel free to ask anything else, or connect with our team on WhatsApp for personalised assistance.",
      chips: ['Ask another question','Contact ROYX DRIVE']
    },
    {
      keys: ['bye','goodbye','see you','later','exit','done','that is all','nothing else'],
      answer: "Thanks for chatting with ROYX DRIVE.\n\nFeel free to come back any time — we look forward to helping you get your dream car.",
      chips: []
    }
  ];

  /* ── CHIP ACTIONS ────────────────────────────────────────── */
  var CHIP_ACTIONS = {
    'Browse inventory':             function () { window.location.href = 'inventory.html'; },
    'Place a special order':        function () { window.location.href = 'special-order.html'; },
    'See customer reviews':         function () { window.location.href = 'testimonials.html'; },
    'Open WhatsApp':                function () { window.open('https://wa.me/233595213138?text=Hello%20ROYX%20DRIVE%2C%20I%20have%20a%20question.', '_blank'); },
    'Send an email':                function () { window.location.href = 'mailto:royxlogistics@gmail.com'; },
    'Ask another question':         function () { document.getElementById('rxInput').focus(); },
    'Is the price all-inclusive?':  function () { handleInput('is the price all inclusive'); },
    'Contact ROYX DRIVE':           function () { handleInput('contact'); },
    'How much does it cost?':       function () { handleInput('how much does it cost'); },
    'How long is shipping?':        function () { handleInput('how long is shipping'); },
    'What cars do you have?':       function () { handleInput('what cars do you have'); },
    'How do I pay?':                function () { handleInput('how do i pay'); },
    'What countries do you source from?': function () { handleInput('what countries do you source from'); },
    'How does the process work?':   function () { handleInput('how does the process work'); }
  };

  /* ── MATCH LOGIC ─────────────────────────────────────────── */
  function findAnswer(input) {
    var norm = input.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    var bestMatch = null, bestScore = 0;
    KB.forEach(function (entry) {
      var score = 0;
      entry.keys.forEach(function (key) {
        if (norm.indexOf(key) !== -1) score += key.split(' ').length * 2;
      });
      if (score > bestScore) { bestScore = score; bestMatch = entry; }
    });
    return bestScore > 0 ? bestMatch : null;
  }

  /* ── INJECT STYLES ───────────────────────────────────────── */
  var style = document.createElement('style');
  style.textContent = [
    '#rxChat * { box-sizing:border-box; margin:0; padding:0; }',
    '@keyframes rxDot{0%,80%,100%{opacity:.25;transform:scale(.75)}40%{opacity:1;transform:scale(1)}}',
    '@keyframes rxSlide{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}',
    '#rxWin { animation: rxSlide .22s ease; }',
    '#rxMsgs::-webkit-scrollbar{width:4px}',
    '#rxMsgs::-webkit-scrollbar-track{background:transparent}',
    '#rxMsgs::-webkit-scrollbar-thumb{background:#d1d5db;border-radius:4px}',
    '#rxInput:focus{outline:none;border-color:#0d2a5e!important}',
    '#rxBubble:hover{transform:scale(1.06)!important;box-shadow:0 8px 32px rgba(0,0,0,.35)!important}',
    '.rx-chip:hover{background:#0d2a5e!important;color:#fff!important;border-color:#0d2a5e!important}'
  ].join('');
  document.head.appendChild(style);

  /* ── BUILD WIDGET ────────────────────────────────────────── */
  var wrapper = document.createElement('div');
  wrapper.id  = 'rxChat';
  wrapper.style.cssText = 'position:fixed;bottom:90px;right:20px;z-index:9000;font-family:-apple-system,BlinkMacSystemFont,"Inter","Segoe UI",sans-serif;';
  wrapper.innerHTML = [
    /* ── BUBBLE BUTTON ── */
    '<button id="rxBubble" onclick="window.rxToggleChat()" aria-label="Chat with ROYX DRIVE"',
      'style="position:relative;width:66px;height:66px;border-radius:50%;',
      'background:#fff;border:none;',
      'cursor:pointer;display:flex;align-items:center;justify-content:center;',
      'box-shadow:0 4px 20px rgba(0,0,0,.28);transition:transform .2s,box-shadow .2s;">',
      '<img id="rxLogoOpen" src="assets/logo/royx-drive-logo.svg" alt="ROYX" style="width:52px;height:52px;object-fit:contain;">',
      '<svg id="rxLogoClose" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" style="display:none"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
      '<span id="rxBadge" style="position:absolute;top:-1px;right:-1px;width:14px;height:14px;',
        'background:#e62b2b;border-radius:50%;border:2px solid #fff;"></span>',
    '</button>',

    /* ── CHAT WINDOW ── */
    '<div id="rxWin" style="display:none;position:absolute;bottom:70px;right:0;',
      'width:360px;max-width:calc(100vw - 24px);border-radius:18px;overflow:hidden;',
      'box-shadow:0 16px 56px rgba(0,0,0,.28);border:1px solid rgba(0,0,0,.08);">',

      /* header */
      '<div style="background:#0a1628;padding:14px 18px;display:flex;align-items:center;gap:12px;">',
        '<img src="assets/logo/royx-drive-logo-white.svg" alt="ROYX DRIVE" style="height:44px;width:auto;object-fit:contain;flex-shrink:0;">',
        '<div style="flex:1;min-width:0;border-left:1px solid rgba(255,255,255,.15);padding-left:12px;">',
          '<div style="display:flex;align-items:center;gap:6px;">',
            '<span style="width:8px;height:8px;border-radius:50%;background:#22c55e;flex-shrink:0;"></span>',
            '<span style="color:rgba(255,255,255,.6);font-size:.72rem;letter-spacing:.2px;">AI Assistant · Online</span>',
          '</div>',
        '</div>',
        '<button onclick="window.rxToggleChat()" aria-label="Close"',
          'style="width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.08);',
          'border:1px solid rgba(255,255,255,.1);color:rgba(255,255,255,.7);cursor:pointer;',
          'font-size:1rem;display:flex;align-items:center;justify-content:center;',
          'transition:background .15s;flex-shrink:0;">✕</button>',
      '</div>',

      /* messages */
      '<div id="rxMsgs" style="height:280px;overflow-y:auto;padding:16px;display:flex;',
        'flex-direction:column;gap:12px;background:#f5f7fa;"></div>',

      /* chips */
      '<div id="rxChips" style="padding:10px 12px;display:flex;flex-wrap:wrap;gap:6px;',
        'border-top:1px solid #e8edf3;background:#fff;min-height:1px;"></div>',

      /* input */
      '<div style="padding:12px 14px;border-top:1px solid #e8edf3;background:#fff;',
        'display:flex;gap:8px;align-items:center;">',
        '<input id="rxInput" type="text" placeholder="Type your question…" autocomplete="off"',
          'style="flex:1;border:1.5px solid #e2e8f0;border-radius:24px;padding:10px 16px;',
          'font-size:.82rem;font-family:inherit;color:#0f172a;background:#f8fafc;min-width:0;transition:border-color .15s;"',
          'onkeydown="if(event.key===\'Enter\')window.rxSend()"/>',
        '<button onclick="window.rxSend()" aria-label="Send"',
          'style="width:38px;height:38px;border-radius:50%;background:#0d2a5e;border:none;',
          'cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;',
          'transition:background .15s;" onmouseover="this.style.background=\'#1a4d9e\'" onmouseout="this.style.background=\'#0d2a5e\'">',
          '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">',
            '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
          '</svg>',
        '</button>',
      '</div>',
    '</div>'
  ].join('');
  document.body.appendChild(wrapper);

  var win    = document.getElementById('rxWin');
  var msgs   = document.getElementById('rxMsgs');
  var chipsEl= document.getElementById('rxChips');
  var input  = document.getElementById('rxInput');
  var badge  = document.getElementById('rxBadge');
  var logoO  = document.getElementById('rxLogoOpen');
  var logoC  = document.getElementById('rxLogoClose');
  var isOpen = false;
  var greeted= false;

  /* ── MARKDOWN-LITE FORMATTER ─────────────────────────────── */
  function fmt(text) {
    return text
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
      .replace(/\n/g,'<br>');
  }

  /* ── BOT MESSAGE ─────────────────────────────────────────── */
  function addBotMsg(text, chipList) {
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:9px;align-items:flex-start;';
    row.innerHTML =
      '<div style="width:32px;height:32px;border-radius:8px;background:#fff;' +
        'border:1px solid #e2e8f0;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px;box-shadow:0 1px 4px rgba(0,0,0,.08);">' +
        '<img src="assets/logo/royx-drive-logo.svg" alt="ROYX" style="width:24px;height:24px;object-fit:contain;">' +
      '</div>' +
      '<div style="background:#fff;border:1px solid #e8edf3;border-radius:4px 14px 14px 14px;' +
        'padding:11px 14px;font-size:.82rem;color:#0f172a;line-height:1.7;max-width:252px;' +
        'box-shadow:0 1px 4px rgba(0,0,0,.05);">' +
        fmt(text) +
      '</div>';
    msgs.appendChild(row);
    msgs.scrollTop = msgs.scrollHeight;
    renderChips(chipList || []);
  }

  /* ── USER MESSAGE ────────────────────────────────────────── */
  function addUserMsg(text) {
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;justify-content:flex-end;';
    row.innerHTML =
      '<div style="background:#0d2a5e;color:#fff;border-radius:14px 4px 14px 14px;' +
        'padding:11px 14px;font-size:.82rem;line-height:1.7;max-width:252px;">' +
        text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') +
      '</div>';
    msgs.appendChild(row);
    msgs.scrollTop = msgs.scrollHeight;
    chipsEl.innerHTML = '';
  }

  /* ── CHIPS ───────────────────────────────────────────────── */
  function renderChips(list) {
    chipsEl.innerHTML = '';
    list.forEach(function (label) {
      var btn = document.createElement('button');
      btn.className = 'rx-chip';
      btn.textContent = label;
      btn.style.cssText = 'background:#fff;color:#0d2a5e;border:1.5px solid #cbd5e1;' +
        'border-radius:100px;padding:5px 13px;font-size:.72rem;font-weight:600;' +
        'cursor:pointer;white-space:nowrap;font-family:inherit;transition:background .15s,color .15s,border-color .15s;letter-spacing:.2px;';
      btn.onclick = function () {
        var action = CHIP_ACTIONS[label];
        if (typeof action === 'function') action(); else handleInput(label);
      };
      chipsEl.appendChild(btn);
    });
  }

  /* ── TYPING INDICATOR ────────────────────────────────────── */
  function showTyping() {
    var row = document.createElement('div');
    row.id = 'rxTyping';
    row.style.cssText = 'display:flex;gap:9px;align-items:flex-start;';
    row.innerHTML =
      '<div style="width:28px;height:28px;border-radius:8px;background:#0a1628;' +
        'border:1px solid rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;flex-shrink:0;">' +
        '<img src="assets/logo/royx-drive-shield-white.svg" alt="ROYX" style="width:17px;height:17px;object-fit:contain;">' +
      '</div>' +
      '<div style="background:#fff;border:1px solid #e8edf3;border-radius:4px 14px 14px 14px;' +
        'padding:13px 16px;box-shadow:0 1px 4px rgba(0,0,0,.05);">' +
        '<span style="display:inline-flex;gap:5px;align-items:center;">' +
          '<span style="width:6px;height:6px;border-radius:50%;background:#94a3b8;animation:rxDot .9s infinite;"></span>' +
          '<span style="width:6px;height:6px;border-radius:50%;background:#94a3b8;animation:rxDot .9s .2s infinite;"></span>' +
          '<span style="width:6px;height:6px;border-radius:50%;background:#94a3b8;animation:rxDot .9s .4s infinite;"></span>' +
        '</span>' +
      '</div>';
    msgs.appendChild(row);
    msgs.scrollTop = msgs.scrollHeight;
  }
  function hideTyping() { var t = document.getElementById('rxTyping'); if (t) t.remove(); }

  /* ── HANDLE INPUT ────────────────────────────────────────── */
  function handleInput(text) {
    if (!text || !text.trim()) return;
    addUserMsg(text);
    showTyping();
    setTimeout(function () {
      hideTyping();
      var match = findAnswer(text);
      if (match) {
        addBotMsg(match.answer, match.chips);
      } else {
        addBotMsg(
          "I'm not sure about that one — but our team can help directly.\n\n**WhatsApp:** +233 595 213 138\n**Email:** royxlogistics@gmail.com\n\nOr try rephrasing — I know pricing, shipping, car types, payments, customs, and more.",
          ['Open WhatsApp','How much does it cost?','How does the process work?']
        );
      }
    }, 550);
  }

  /* ── SEND ────────────────────────────────────────────────── */
  window.rxSend = function () {
    var val = (input.value || '').trim();
    if (!val) return;
    input.value = '';
    handleInput(val);
  };

  /* ── TOGGLE ──────────────────────────────────────────────── */
  window.rxToggleChat = function () {
    isOpen = !isOpen;
    win.style.display  = isOpen ? 'block' : 'none';
    logoO.style.display = isOpen ? 'none'  : 'block';
    logoC.style.display = isOpen ? 'block' : 'none';
    if (badge) badge.style.display = 'none';
    if (isOpen && !greeted) {
      greeted = true;
      showTyping();
      setTimeout(function () {
        hideTyping();
        addBotMsg(
          "Welcome to ROYX DRIVE.\n\nI'm your AI assistant — ask me anything about:\n\n• Pricing and payments\n• Shipping timelines\n• Available vehicles\n• Customs and DVLA\n• Special orders\n• Source countries\n\nHow can I help you today?",
          ['How much does it cost?','How long is shipping?','What cars do you have?','How does the process work?']
        );
      }, 650);
    }
    if (isOpen) setTimeout(function () { input.focus(); }, 280);
  };

  /* ── CLOSE ON OUTSIDE TAP (mobile) ──────────────────────── */
  document.addEventListener('click', function (e) {
    var chatEl = document.getElementById('rxChat');
    /* Skip if target was removed from DOM before bubbling (chip click removes itself) */
    if (isOpen && chatEl && !chatEl.contains(e.target) && document.body.contains(e.target)) {
      isOpen = false;
      win.style.display   = 'none';
      logoO.style.display = 'block';
      logoC.style.display = 'none';
    }
  });

})();
