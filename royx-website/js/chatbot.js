/* ============================================================
   ROYX DRIVE — Smart Chat Assistant (rule-based, no API needed)
   ============================================================ */
(function () {
  'use strict';

  /* ── KNOWLEDGE BASE ──────────────────────────────────────── */
  var KB = [
    {
      keys: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'howdy', 'start', 'help'],
      answer: "Hello! 👋 Welcome to ROYX DRIVE.\n\nI can answer your questions about importing a vehicle — pricing, shipping time, available cars, payments, customs, and more. What would you like to know?",
      chips: ['How much does it cost?', 'How long is shipping?', 'What cars do you have?']
    },
    {
      keys: ['price', 'cost', 'how much', 'cedi', 'dollar', 'budget', 'afford', 'cheap', 'expensive', 'fee', 'charge', 'quote'],
      answer: "💰 Pricing depends on the vehicle:\n\n• **Used cars (USA/Canada):** GHS 35,000 – 120,000+ depending on make, model & condition\n• **Brand-new cars (China):** GHS 90,000 – 250,000+\n• **Salvage/rebuilt cars:** 30–40% less than clean title — great value!\n\n✅ All prices are **all-inclusive** — car + shipping + Ghana customs + doorstep delivery. No hidden fees.\n\nFor a specific quote, WhatsApp us with the car you want! 🚗",
      chips: ['How do I pay?', 'What cars do you have?', 'Place a special order']
    },
    {
      keys: ['how long', 'time', 'days', 'weeks', 'month', 'shipping time', 'arrive', 'arrival', 'delivery time', 'wait', 'duration', 'fast', 'quick'],
      answer: "⏱️ Typical delivery timelines:\n\n🇺🇸🇨🇦 **USA / Canada → Ghana:** 30–60 days\n• Ocean shipping: 3–5 weeks\n• Port clearance: 1–2 weeks\n\n🇨🇳 **China (brand-new) → Ghana:** 45–75 days\n\nWe update you at every step so you always know where your car is. 📍",
      chips: ['How much does it cost?', 'How does the process work?', 'What countries do you source from?']
    },
    {
      keys: ['process', 'how does it work', 'steps', 'procedure', 'how to', 'what happen', 'then what', 'after'],
      answer: "🔄 Here is how it works:\n\n1️⃣ **Contact us** — Tell us the car you want (or browse our inventory)\n2️⃣ **We source it** — We find the best deal in USA, Canada, or China\n3️⃣ **You confirm** — We send full photos, inspection report & Carfax\n4️⃣ **Pay deposit** — We proceed once you are 100% satisfied\n5️⃣ **We ship it** — Your car is shipped and tracked\n6️⃣ **Customs clearance** — We handle everything at the port\n7️⃣ **Delivery** — Delivered to your door anywhere in Ghana 🇬🇭\n\nSimple, transparent, zero stress!",
      chips: ['How much does it cost?', 'How long is shipping?', 'Place a special order']
    },
    {
      keys: ['pay', 'payment', 'momo', 'mobile money', 'bank', 'transfer', 'deposit', 'installment', 'plan', 'cash', 'airtel', 'vodafone', 'mtn', 'balance'],
      answer: "💳 We accept multiple payment methods:\n\n• **Mobile Money** — MTN MoMo, Vodafone Cash, AirtelTigo Money\n• **Bank Transfer** — Ghana & international banks\n• **Cash** — In person at our office\n\nWe also offer **deposit + balance** structures for most orders. WhatsApp us to discuss a payment plan that works for your budget. 😊",
      chips: ['How much does it cost?', 'Contact ROYX DRIVE']
    },
    {
      keys: ['country', 'countries', 'source', 'where from', 'usa', 'america', 'canada', 'china', 'import from', 'which country'],
      answer: "🌍 We source vehicles from 3 countries:\n\n🇺🇸 **USA** — Clean title & salvage cars, widest selection\n🇨🇦 **Canada** — Clean title & salvage cars\n🇨🇳 **China** — Brand-new vehicles (EVs, sedans, SUVs, trucks)\n\nAll vehicles come with full documentation — Carfax for USA/Canada, manufacturer certificates for China. ✅",
      chips: ['What cars do you have?', 'How long is shipping?', 'How much does it cost?']
    },
    {
      keys: ['car', 'vehicle', 'available', 'stock', 'inventory', 'have', 'type', 'suv', 'sedan', 'pickup', 'truck', 'toyota', 'honda', 'hyundai', 'lexus', 'ford', 'byd', 'mercedes', 'bmw', 'nissan', 'kia', 'mazda', 'volkswagen', 'vw', 'mitsubishi', 'subaru'],
      answer: "🚗 We carry a wide range of vehicles:\n\n**Used Cars (USA/Canada):**\nToyota, Honda, Lexus, Hyundai, Ford, Nissan, Kia, Mazda, BMW, Mercedes, Mitsubishi, Subaru and more\n\n**Brand-New Cars (China):**\nBYD, Chery, Haval, Geely, Changan and other top brands\n\n**Can't find what you want?**\nOur Special Order service lets you request any specific car! 🎯",
      chips: ['Browse inventory', 'Place a special order', 'How much does it cost?']
    },
    {
      keys: ['salvage', 'accident', 'rebuild', 'rebuilt', 'damage', 'total loss', 'insurance write', 'written off'],
      answer: "🔧 About salvage title cars:\n\nA **salvage title** means the car was declared a total loss by insurance — usually from an accident, flood, or theft recovery. When properly repaired, they offer **30–40% savings** compared to clean title.\n\nAt ROYX DRIVE, we are **always transparent**:\n✅ Full condition report & real photos before you pay\n✅ Carfax vehicle history\n✅ Honest description of all repairs\n\nMany customers choose salvage for the incredible value. We never hide anything.",
      chips: ['How much does it cost?', 'How does the process work?', 'Contact ROYX DRIVE']
    },
    {
      keys: ['clean title', 'no accident', 'accident free', 'clean car', 'original'],
      answer: "✅ Clean title cars have no major insurance claims — they come from normal ownership with full clean history.\n\nWe source clean title cars from USA and Canada. You will receive a **Carfax report** confirming the full history before you pay a single pesewa.\n\nClean title cars cost more than salvage but give you full peace of mind.",
      chips: ['How much does it cost?', 'What countries do you source from?', 'Browse inventory']
    },
    {
      keys: ['customs', 'dvla', 'registration', 'clear', 'clearance', 'port', 'duty', 'tax', 'import duty', 'tema', 'harbour'],
      answer: "📋 We handle ALL customs and registration for you:\n\n✅ Ghana customs clearance at the port\n✅ DVLA registration (available on request)\n✅ All import duties included in your quoted price\n\nYou do NOT need to visit the port or touch any paperwork. We manage everything end-to-end, so you just wait for your car. 👍",
      chips: ['Is the price all-inclusive?', 'How does the process work?']
    },
    {
      keys: ['special order', 'specific', 'request', 'custom order', 'find for me', 'looking for', 'want a specific', 'particular car', 'wish', 'dream car'],
      answer: "🎯 Our **Special Order** service is perfect for this!\n\nTell us:\n• Brand & model you want\n• Preferred year range\n• Mileage preference\n• Your budget\n• Any specific features (color, trim, etc.)\n\nWe search our USA, Canada & China networks and find exactly what you want. Fill out the Special Order form on the website or WhatsApp us directly! 📱",
      chips: ['How long is shipping?', 'How much does it cost?', 'Contact ROYX DRIVE']
    },
    {
      keys: ['deliver', 'outside accra', 'kumasi', 'tamale', 'cape coast', 'takoradi', 'nationwide', 'region', 'everywhere', 'my area', 'my location', 'ashanti', 'northern', 'western'],
      answer: "📍 Yes — we deliver **across all of Ghana!**\n\n✅ Accra & Greater Accra\n✅ Kumasi & Ashanti Region\n✅ Tamale & Northern Region\n✅ Cape Coast & Central Region\n✅ Takoradi & Western Region\n✅ And beyond!\n\nAdditional delivery charges may apply outside Greater Accra. WhatsApp us with your location for a specific delivery quote. 🚗",
      chips: ['How much does it cost?', 'Contact ROYX DRIVE']
    },
    {
      keys: ['trust', 'legit', 'scam', 'safe', 'real', 'genuine', 'verified', 'guarantee', 'fraud', 'reliable', 'reputation', 'fake', 'doubt', 'sure', 'certain', 'confident'],
      answer: "🛡️ ROYX DRIVE is a **verified, legitimate** vehicle importer based in Accra, Ghana.\n\nHere is why 200+ customers trust us:\n✅ Full photos & Carfax BEFORE you pay anything\n✅ 200+ vehicles successfully delivered\n✅ Transparent all-inclusive pricing\n✅ Real customer photos on our Reviews page\n✅ WhatsApp team available 7 days a week\n\nWe never ask for payment without showing you full proof of the vehicle first. You can also visit our office in Accra.",
      chips: ['See customer reviews', 'How does the process work?', 'Contact ROYX DRIVE']
    },
    {
      keys: ['contact', 'call', 'phone', 'number', 'reach', 'speak', 'talk', 'agent', 'human', 'person', 'team', 'staff', 'office', 'representative'],
      answer: "📞 Reach our team any time:\n\n• **WhatsApp:** +233 595 213 138 (fastest)\n• **Phone:** +233 595 213 138\n• **Email:** royxlogistics@gmail.com\n• **Location:** Accra, Ghana\n\n🕐 **Hours:** Mon–Sat 8AM–8PM | Sun 10AM–6PM\n\nWhatsApp is the fastest — we typically reply within minutes during business hours. 💬",
      chips: ['Open WhatsApp', 'Send an email']
    },
    {
      keys: ['hour', 'open', 'close', 'when are you', 'business hour', 'working hour', 'office hour', 'sunday', 'weekend', 'saturday'],
      answer: "🕐 Our business hours:\n\n• **Monday – Saturday:** 8:00 AM – 8:00 PM\n• **Sunday:** 10:00 AM – 6:00 PM\n\nYou can WhatsApp us any time and we will reply as soon as we are open. We check messages 7 days a week. 📱",
      chips: ['Contact ROYX DRIVE', 'How does the process work?']
    },
    {
      keys: ['ev', 'electric', 'hybrid', 'plug in', 'charge', 'battery', 'tesla', 'electric car'],
      answer: "⚡ Yes! We import **electric vehicles (EVs)** and hybrids:\n\n🇨🇳 **Brand-new from China:**\n• BYD Seal, BYD Atto 3, BYD Dolphin, BYD Han\n• Chery, Geely and other EV brands\n\n🇺🇸🇨🇦 **Used from USA/Canada:**\n• Used hybrids and plug-in hybrids available\n\nEVs are growing fast in Ghana — lower running costs and modern technology. WhatsApp us to explore what EV options are available right now! ⚡",
      chips: ['How much does it cost?', 'How long is shipping?', 'Place a special order']
    },
    {
      keys: ['include', 'all inclusive', 'hidden', 'extra cost', 'additional fee', 'total cost', 'final price', 'what is included'],
      answer: "✅ Yes — the price we quote is **100% all-inclusive**:\n\n• Car purchase cost\n• International ocean freight/shipping\n• Ghana port charges\n• Customs duties & import taxes\n• Inland delivery to your location\n\n**No hidden fees. No surprises.** What we quote is what you pay. We believe in complete transparency. 🤝",
      chips: ['How much does it cost?', 'How does the process work?', 'Contact ROYX DRIVE']
    },
    {
      keys: ['new car', 'brand new', 'fresh', '0 km', 'zero km', 'new vehicle', 'latest model', 'factory'],
      answer: "🏭 We import **brand-new vehicles** directly from China:\n\n• BYD (electric & hybrid range)\n• Haval (SUVs)\n• Chery (sedans & SUVs)\n• Geely (sedans & SUVs)\n• Changan and more\n\nNew cars from China come with **manufacturer warranty** and full documentation. Delivery typically takes 45–75 days.\n\nNot sure which model to pick? WhatsApp us and we will guide you! 🚗",
      chips: ['How much does it cost?', 'How long is shipping?', 'Place a special order']
    },
    {
      keys: ['document', 'paper', 'title', 'carfax', 'history', 'proof', 'certificate', 'receipt', 'log book'],
      answer: "📄 All vehicles come with full documentation:\n\n🇺🇸🇨🇦 **USA/Canada cars:**\n• Title document (clean or salvage)\n• Carfax vehicle history report\n• Bill of sale & export papers\n\n🇨🇳 **China new cars:**\n• Manufacturer certificate of origin\n• Bill of lading & export docs\n\nAfter delivery in Ghana, we assist with DVLA registration so your car is fully road-legal. ✅",
      chips: ['How does the process work?', 'Contact ROYX DRIVE']
    },
    {
      keys: ['thank', 'thanks', 'appreciate', 'helpful', 'great', 'awesome', 'perfect', 'nice', 'good job', 'well done', 'excellent'],
      answer: "You are welcome! 😊 Happy to help.\n\nFeel free to ask anything else, or connect with our team on WhatsApp for personalized help. We are here to make getting your dream car as easy as possible! 🚗✨",
      chips: ['Ask another question', 'Contact ROYX DRIVE']
    },
    {
      keys: ['bye', 'goodbye', 'see you', 'later', 'exit', 'done', 'that is all', 'nothing else'],
      answer: "Thanks for chatting with ROYX DRIVE! 👋\n\nFeel free to come back any time. We look forward to helping you get your dream car! 🚗",
      chips: []
    }
  ];

  /* ── CHIP ACTIONS ────────────────────────────────────────── */
  var CHIP_ACTIONS = {
    'Browse inventory':          function () { window.location.href = 'inventory.html'; },
    'Place a special order':     function () { window.location.href = 'special-order.html'; },
    'See customer reviews':      function () { window.location.href = 'testimonials.html'; },
    'Open WhatsApp':             function () { window.open('https://wa.me/233595213138?text=Hello%20ROYX%20DRIVE%2C%20I%20have%20a%20question.', '_blank'); },
    'Send an email':             function () { window.location.href = 'mailto:royxlogistics@gmail.com'; },
    'Ask another question':      function () { document.getElementById('rxInput').focus(); },
    'Is the price all-inclusive?': function () { handleInput('is the price all inclusive'); },
    'Contact ROYX DRIVE':        function () { handleInput('contact'); },
    'How much does it cost?':    function () { handleInput('how much does it cost'); },
    'How long is shipping?':     function () { handleInput('how long is shipping'); },
    'What cars do you have?':    function () { handleInput('what cars do you have'); },
    'How do I pay?':             function () { handleInput('how do i pay'); },
    'What countries do you source from?': function () { handleInput('what countries do you source from'); },
    'How does the process work?': function () { handleInput('how does the process work'); },
    'Browse Used Cars':          function () { window.location.href = 'inventory.html'; }
  };

  /* ── MATCH LOGIC ─────────────────────────────────────────── */
  function findAnswer(input) {
    var norm = input.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    var bestMatch = null;
    var bestScore = 0;
    KB.forEach(function (entry) {
      var score = 0;
      entry.keys.forEach(function (key) {
        if (norm.indexOf(key) !== -1) {
          score += key.split(' ').length * 2;
        }
      });
      if (score > bestScore) { bestScore = score; bestMatch = entry; }
    });
    return bestScore > 0 ? bestMatch : null;
  }

  /* ── BUILD WIDGET ────────────────────────────────────────── */
  var el = document.createElement('div');
  el.innerHTML = [
    '<div id="rxChat" style="position:fixed;bottom:100px;right:20px;z-index:8000;font-family:Inter,sans-serif;">',
      '<button id="rxBubble" onclick="window.rxToggleChat()" aria-label="Chat with us"',
        'style="width:54px;height:54px;border-radius:50%;background:linear-gradient(135deg,#0d2a5e,#1a4d9e);border:none;cursor:pointer;box-shadow:0 4px 20px rgba(13,42,94,.45);display:flex;align-items:center;justify-content:center;transition:transform .2s;"',
        'onmouseover="this.style.transform=\'scale(1.1)\'" onmouseout="this.style.transform=\'scale(1)\'">',
        '<svg id="rxIconMsg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
        '<svg id="rxIconX" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" style="display:none"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
        '<span id="rxBadge" style="position:absolute;top:-2px;right:-2px;width:16px;height:16px;background:#cc1616;border-radius:50%;border:2px solid #fff;font-size:.55rem;font-weight:800;color:#fff;display:flex;align-items:center;justify-content:center;">1</span>',
      '</button>',
      '<div id="rxWin" style="display:none;position:absolute;bottom:64px;right:0;width:320px;max-width:calc(100vw - 32px);background:#fff;border-radius:18px;box-shadow:0 8px 40px rgba(13,42,94,.22);overflow:hidden;border:1px solid rgba(13,42,94,.1);">',
        '<div style="background:linear-gradient(135deg,#0d2a5e,#1a4d9e);padding:14px 16px;display:flex;align-items:center;gap:11px;">',
          '<div style="width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.15);display:flex;align-items:center;justify-content:center;flex-shrink:0;">',
            '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
          '</div>',
          '<div>',
            '<div style="color:#fff;font-weight:800;font-size:.88rem;line-height:1.2;">ROYX DRIVE Assistant</div>',
            '<div style="color:rgba(255,255,255,.7);font-size:.68rem;display:flex;align-items:center;gap:4px;margin-top:2px;">',
              '<span style="width:6px;height:6px;background:#22c55e;border-radius:50%;display:inline-block;flex-shrink:0;"></span>',
              'Online · Replies instantly',
            '</div>',
          '</div>',
          '<button onclick="window.rxToggleChat()" style="margin-left:auto;background:rgba(255,255,255,.12);border:none;color:#fff;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:1rem;display:flex;align-items:center;justify-content:center;">✕</button>',
        '</div>',
        '<div id="rxMsgs" style="height:260px;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#f8fafc;scroll-behavior:smooth;"></div>',
        '<div id="rxChips" style="padding:8px 10px;display:flex;flex-wrap:wrap;gap:6px;border-top:1px solid #eef0f6;background:#fff;min-height:10px;"></div>',
        '<div style="padding:10px 12px;border-top:1px solid #eef0f6;display:flex;gap:8px;align-items:center;background:#fff;">',
          '<input id="rxInput" type="text" placeholder="Ask a question…" autocomplete="off"',
            'style="flex:1;border:1px solid #e2e8f0;border-radius:20px;padding:9px 14px;font-size:.8rem;outline:none;font-family:inherit;color:#1e293b;min-width:0;"',
            'onkeydown="if(event.key===\'Enter\')window.rxSend()"',
            'onfocus="this.style.borderColor=\'#1a4d9e\'" onblur="this.style.borderColor=\'#e2e8f0\'" />',
          '<button onclick="window.rxSend()" aria-label="Send"',
            'style="width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#0d2a5e,#1a4d9e);border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;">',
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
          '</button>',
        '</div>',
      '</div>',
    '</div>'
  ].join('');
  document.body.appendChild(el.firstElementChild);

  var win    = document.getElementById('rxWin');
  var msgs   = document.getElementById('rxMsgs');
  var chips  = document.getElementById('rxChips');
  var input  = document.getElementById('rxInput');
  var badge  = document.getElementById('rxBadge');
  var iconM  = document.getElementById('rxIconMsg');
  var iconX  = document.getElementById('rxIconX');
  var isOpen = false;
  var greeted= false;

  /* ── MARKDOWN-LITE FORMATTER ─────────────────────────────── */
  function fmt(text) {
    return text
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  /* ── ADD BOT MESSAGE ─────────────────────────────────────── */
  function addBotMsg(text, chipList) {
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;align-items:flex-start;';
    row.innerHTML =
      '<div style="width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#0d2a5e,#1a4d9e);display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px;">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
      '</div>' +
      '<div style="background:#fff;border:1px solid #e8edf5;border-radius:4px 14px 14px 14px;padding:10px 13px;font-size:.8rem;color:#334155;line-height:1.65;max-width:236px;box-shadow:0 1px 4px rgba(0,0,0,.06);">' +
        fmt(text) +
      '</div>';
    msgs.appendChild(row);
    msgs.scrollTop = msgs.scrollHeight;
    renderChips(chipList || []);
  }

  /* ── ADD USER MESSAGE ────────────────────────────────────── */
  function addUserMsg(text) {
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;justify-content:flex-end;';
    row.innerHTML =
      '<div style="background:linear-gradient(135deg,#0d2a5e,#1a4d9e);color:#fff;border-radius:14px 4px 14px 14px;padding:10px 13px;font-size:.8rem;line-height:1.65;max-width:236px;">' +
        text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') +
      '</div>';
    msgs.appendChild(row);
    msgs.scrollTop = msgs.scrollHeight;
    chips.innerHTML = '';
  }

  /* ── RENDER QUICK-REPLY CHIPS ────────────────────────────── */
  function renderChips(list) {
    chips.innerHTML = '';
    list.forEach(function (label) {
      var btn = document.createElement('button');
      btn.textContent = label;
      btn.style.cssText = 'background:#eff6ff;color:#1a4d9e;border:1px solid #bfdbfe;border-radius:100px;padding:5px 12px;font-size:.7rem;font-weight:600;cursor:pointer;white-space:nowrap;font-family:inherit;transition:background .15s;';
      btn.onmouseover = function () { this.style.background = '#dbeafe'; };
      btn.onmouseout  = function () { this.style.background = '#eff6ff'; };
      btn.onclick = function () {
        var action = CHIP_ACTIONS[label];
        if (typeof action === 'function') {
          action();
        } else {
          handleInput(label);
        }
      };
      chips.appendChild(btn);
    });
  }

  /* ── SHOW TYPING INDICATOR ───────────────────────────────── */
  function showTyping() {
    var row = document.createElement('div');
    row.id = 'rxTyping';
    row.style.cssText = 'display:flex;gap:8px;align-items:flex-start;';
    row.innerHTML =
      '<div style="width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#0d2a5e,#1a4d9e);display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px;">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
      '</div>' +
      '<div style="background:#fff;border:1px solid #e8edf5;border-radius:4px 14px 14px 14px;padding:12px 16px;box-shadow:0 1px 4px rgba(0,0,0,.06);">' +
        '<span style="display:inline-flex;gap:4px;align-items:center;">' +
          '<span style="width:6px;height:6px;border-radius:50%;background:#94a3b8;animation:rxDot .9s infinite;"></span>' +
          '<span style="width:6px;height:6px;border-radius:50%;background:#94a3b8;animation:rxDot .9s .2s infinite;"></span>' +
          '<span style="width:6px;height:6px;border-radius:50%;background:#94a3b8;animation:rxDot .9s .4s infinite;"></span>' +
        '</span>' +
      '</div>';
    msgs.appendChild(row);
    msgs.scrollTop = msgs.scrollHeight;
    if (!document.getElementById('rxDotStyle')) {
      var s = document.createElement('style');
      s.id = 'rxDotStyle';
      s.textContent = '@keyframes rxDot{0%,80%,100%{opacity:.2;transform:scale(.8)}40%{opacity:1;transform:scale(1)}}';
      document.head.appendChild(s);
    }
  }

  function hideTyping() {
    var t = document.getElementById('rxTyping');
    if (t) t.remove();
  }

  /* ── HANDLE INPUT / MATCH ────────────────────────────────── */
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
          "Hmm, I am not sure about that one — but our team can definitely help! 😊\n\n📱 **WhatsApp:** +233 595 213 138\n📧 **Email:** royxlogistics@gmail.com\n\nOr try a different question — I know about pricing, shipping time, car types, payments, customs, and more!",
          ['Open WhatsApp', 'How much does it cost?', 'How does the process work?']
        );
      }
    }, 600);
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
    win.style.display = isOpen ? 'block' : 'none';
    iconM.style.display = isOpen ? 'none' : 'block';
    iconX.style.display = isOpen ? 'block' : 'none';
    if (badge) badge.style.display = 'none';
    if (isOpen && !greeted) {
      greeted = true;
      showTyping();
      setTimeout(function () {
        hideTyping();
        addBotMsg(
          "Hi there! 👋 I am the ROYX DRIVE Assistant.\n\nI can answer your questions about:\n💰 Pricing & payments\n⏱️ Shipping timelines\n🚗 Available vehicles\n📋 Customs & DVLA\n🎯 Special orders\n🌍 Source countries\n\nWhat would you like to know?",
          ['How much does it cost?', 'How long is shipping?', 'What cars do you have?', 'How does the process work?']
        );
      }, 700);
    }
    if (isOpen) setTimeout(function () { input.focus(); }, 300);
  };

  /* ── MOBILE: close on outside tap ───────────────────────── */
  document.addEventListener('click', function (e) {
    var chatEl = document.getElementById('rxChat');
    if (isOpen && chatEl && !chatEl.contains(e.target)) {
      isOpen = false;
      win.style.display = 'none';
      iconM.style.display = 'block';
      iconX.style.display = 'none';
    }
  });

})();
