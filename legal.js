/* LEGAL PAGES: Privacy, Terms and Disclosure. Plain-language drafts written from how this site really works today.
   Have them read by a lawyer (or a travel-law attorney) before launch. LegalPages.html('privacy'|'terms'|'disclosure') returns the page. */
(function (root) {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function A() { return root.AGENCY || {}; }
  var UPDATED = 'December 6, 2026';
  function nav(cur) {
    var L = [['privacy', 'Privacy'], ['terms', 'Terms'], ['disclosure', 'Disclosure']];
    return '<nav class="lg-nav" aria-label="Legal pages">' + L.map(function (x) { return x[0] === cur ? '<b aria-current="page">' + x[1] + '</b>' : '<a href="#' + x[0] + '">' + x[1] + '</a>'; }).join(' | ') + '</nav>';
  }
  function sec(h, body) { return '<section><h2>' + h + '</h2>' + body + '</section>'; }
  function who() {
    var a = A(), host = esc(a.hostAgency || 'Secret Agent');
    return { host: host, sot: esc((a.sellerOfTravel && a.sellerOfTravel.number) || 'TI 57358 (advisor) | ST 38227') };
  }
  var PAGES = {
    privacy: function () {
      var w = who();
      return '<h1>Privacy</h1><p class="lg-up">Last updated ' + UPDATED + '</p>' +
        '<p>Secret Agent is a travel agent website. This page explains what we collect, why, and the choices you have. We keep it short and plain.</p>' +
        sec('What we collect', '<ul><li><b>What you send us.</b> When you use a form, quiz or the front desk to ask for a quote, we receive what you type: your name, email, phone number (if you give one), travel dates, budget, destination and any notes.</li><li><b>On your own device.</b> The games, quizzes and shop save things like scores, your last choices and settings in your browser (local storage). That stays on your device. We do not receive it.</li><li><b>Basic visit data.</b> Our website host may log technical details such as your IP address, browser and the pages requested, to keep the site running and secure.</li></ul><p>We do not ask you to type card numbers, bank details or government ID numbers on this site. Please do not.</p>') +
        sec('How we use it', '<ul><li>To answer your request and prepare a quote or trip plan.</li><li>To reach you the way you chose.</li><li>To keep the site working and fix problems.</li></ul><p>We do not sell your personal information.</p>') +
        sec('Who sees it', '<p>Requests are handled by your travel advisor at ' + w.host + ', the host agency we book through. If you ask us to book, we share what is needed (names, dates, contact details and, for some suppliers, passport details collected separately and securely) with the airline, cruise line, resort, tour or other supplier to make the booking. Our site host and form service process the data for us. We may share information if the law requires it.</p><p>Links on this site go to other websites, such as suppliers and shops. Their privacy practices are their own.</p>') +
        sec('How you can be contacted: your written consent', '<p><b>We will not call or text you unless you give your written consent first.</b> Forms on this site ask you to tick a box that says how you agree to be contacted. If you only give an email address, we only email. If you choose to be called or texted, you are giving written consent by ticking that box. Consent is never required to buy anything. Message and data rates may apply to texts. You can withdraw consent any time by replying STOP to a text, telling your advisor, or contacting us through the site.</p><p>Emails from us include a way to unsubscribe. We do not send marketing email at this time other than to people who asked for a plan or quote.</p>') +
        sec('How long we keep it', '<p>We keep quote requests and booking records as long as needed to help you and to meet legal and record-keeping rules for travel sellers, then delete or anonymize them. Ask us sooner if you would like something removed.</p>') +
        sec('Your choices', '<p>You can ask to see, correct or delete the personal information we hold about you, and you can opt out of contact at any time. Residents of some states have additional rights under state privacy laws, and we will honor them. Contact us through the site (<a href="#agent">Agent file</a>) or call ' + w.phone + '.</p>') +
        sec('Children', '<p>This site is for adults planning travel. It is not directed to children under 13, and we do not knowingly collect their information.</p>') +
        sec('Security', '<p>We use reasonable measures to protect what you send us, but no website can promise perfect security.</p>') +
        sec('Changes', '<p>If we change this page we will update the date above.</p>');
    },
    terms: function () {
      var w = who();
      return '<h1>Terms of use</h1><p class="lg-up">Last updated ' + UPDATED + '</p>' +
        '<p>By using this site you agree to these terms. If you do not agree, please do not use it.</p>' +
        sec('Who we are', '<p>Secret Agent is a travel agent website operated by an independent travel advisor affiliated with ' + w.host + '. Registered with the State of Florida as a Seller of Travel: ' + w.sot + '.</p>') +
        sec('This site does not book travel by itself', '<p>The site helps you explore ideas and ask for a quote. Nothing here is a confirmed booking, reservation or offer until your advisor confirms it to you in writing and you accept the supplier’s own terms. Bookings are made with the supplier (resort, cruise line, airline, tour operator) and are covered by their terms, payment schedules and cancellation rules. You can book through your agent or through this site.</p>') +
        sec('Prices and availability', '<p>Prices, deals and dates shown are examples or were seen on a supplier site on the day shown. They change without notice and may no longer be available. “From” prices are per person unless stated and may not include taxes, fees, resort charges or airfare. Always confirm the total price and rules before you pay.</p>') +
        sec('Games, quizzes and fun features', '<p>The games, quizzes and characters are for fun and for helping you pick a direction. They are not advice, they do not give or promise prizes, and results (including slot machine “wins”) are not offers. A “deal” shown by a game is only a starting point for a conversation with your advisor.</p>') +
        sec('Travel information', '<p>Tips, news summaries and guides are general information. Rules for passports, visas, health and safety change. Check official government sources before you travel. We recommend travel insurance.</p>') +
        sec('Third-party links', '<p>We link to supplier and shop websites. We do not control them and are not responsible for their content, prices or practices. See our <a href="#disclosure">Disclosure</a> about how we may be paid.</p>') +
        sec('Using the site', '<p>Please do not misuse the site, try to break it, copy it in bulk or submit information that is false or belongs to someone else. Content on this site, including artwork and writing, belongs to us or our licensors. You may share links and use it for your own trip planning.</p>') +
        sec('No warranty and limits', '<p>The site is provided “as is.” To the fullest extent the law allows, we are not liable for indirect or consequential losses from using the site or from supplier actions. Nothing here limits rights you have under law, and nothing limits liability that cannot legally be limited.</p>') +
        sec('Governing law', '<p>These terms are governed by the laws of the State of Florida, without regard to conflict rules.</p>') +
        sec('Contact', '<p>Questions: use the <a href="#agent">Agent file</a> page to message us through the site. See also our <a href="#privacy">Privacy</a> page.</p>');
    },
    disclosure: function () {
      var w = who(), a = A();
      return '<h1>Disclosure</h1><p class="lg-up">Last updated ' + UPDATED + '</p>' +
        '<p>Here is how this site is paid, in plain words.</p>' +
        sec('How we earn money', '<p>There is no fee to you for our planning' + (a.showNoFeeLine === false ? '' : '') + '. When you book through us, the supplier (a resort, cruise line, tour operator or similar) pays the agency a commission. That is how a travel agent is paid, and it is built into the price you see. You do not pay more to book with us.</p>') +
        sec('Affiliate and referral links', '<p>Some links on this site are affiliate, referral or co-branded links. If you click one and later book or buy, we may earn a commission or credit at no extra cost to you. Examples include links to Sandals Resorts, Norwegian Cruise Line, Funjet, Travel Impressions and other suppliers, and product links in our shop, which may include Amazon. As an Amazon Associate we earn from qualifying purchases.</p>') +
        sec('Supplier relationships and incentives', '<p>We work with preferred suppliers and may receive incentives, bonuses or group-booking benefits from them. Norwegian Cruise Line is our preferred cruise line to book because we can send you straight to its booking site. Other cruise lines may pay the agency the same or more. We try to recommend what fits you, not what pays most, and we will say so when another line is the better match. If a pick is a paid or featured placement we will say so.</p>') +
        sec('Our agency', '<p>We book through ' + w.host + '. Registered with the State of Florida as a Seller of Travel: ' + w.sot + '. Awards and supplier recognition listed on this site are from those suppliers and the host agency.</p>') +
        sec('Prices and examples', '<p>Deals shown are examples or were seen on a particular day and may change or sell out. Confirm the final price, taxes, fees and rules with your advisor before you pay.</p>') +
        sec('Testimonials', '<p>Testimonials are shared with permission and reflect the experience of that traveler. Your results may differ.</p>') +
        '<p>See also <a href="#privacy">Privacy</a> and <a href="#terms">Terms</a>.</p>';
    }
  };
  function html(kind) {
    var f = PAGES[kind]; if (!f) { return ''; }
    if (!root.Folders || !Folders.file) { return '<article class="lg">' + nav(kind) + f() + '</article>'; }
    /* the three legal pages as one manila folder: Privacy, Terms, Disclosure (opens at the page asked for) */
    var T = [['privacy', 'Privacy'], ['terms', 'Terms of use'], ['disclosure', 'Disclosure']];
    var pages = T.map(function (t) { return [t[1], '<div class="lg">' + PAGES[t[0]]().replace(/<h1>.*?<\/h1>/, '') + '</div>']; });
    return '<h1>Legal</h1><p class="sub">Privacy, terms and disclosure, filed together. Open the folder and turn the pages.</p><div class="fl-grid fl-legal">' + Folders.file({ wide: true, tab: 'Legal', title: 'Privacy, Terms and Disclosure', meta: 'ON FILE &nbsp;|&nbsp; Updated ' + UPDATED, excerpt: 'How we handle your information, the rules for using this site, and how we are paid.' , pages: pages }) + '</div>';
  }
  var css = '.lg{max-width:760px;margin:0 auto;padding:8px 4px 40px;line-height:1.6}.lg h1{margin:.2em 0 .1em}.lg h2{font-size:1.1em;margin:1.4em 0 .3em}.lg-up{opacity:.7;margin:0 0 1em;font-size:.9em}.lg-nav{font-size:.95em;margin:0 0 .6em}.lg ul{padding-left:1.2em}.lg li{margin:.3em 0}.lg a{text-decoration:underline}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  root.LegalPages = { html: html };
})(window);
