/* SITE FAQ: the ONE place for questions and answers shown on this site. Each entry is [question, answer, optional button label, optional #link].
   The About page ("Straight answers") and the interrogation room (Q&A and FAQ desk) both read this list, so add any new question here,
   or from any other file with: (window.SITE_FAQ = window.SITE_FAQ || []).push([q, a, label, hash]). */
(function (root) {
  'use strict';
  var L = (root.SITE_FAQ = root.SITE_FAQ || []);
  [
    ['How can I verify you are real?', 'Look up the seller of travel number on the About page with your state, call the host agency, and confirm any booking with the resort or cruise line using the confirmation number. Anyone legitimate will be happy to let you do all three.', 'Open the About page', '#about'],
    ['How do I contact my agent?', 'Message us through the site. Submit your info through Activate Agent and your agent will be declassified to you and will reply through the site. Prefer to choose your own advisor? Use the choose-your-advisor link in the About me page.', 'Go to Activate Agent', '#agent'],
    ['Why the spy theme?', 'Because planning a trip should be fun. And another word for vacation is get away.'],
    ['How does booking work?', 'Take a match quiz or open a file. Press Activate Agent and your answers become a dossier for the agency. A named advisor reviews it and sends you a quote by email, and you decide whether to go ahead. You can book through your agent or through this site.', 'Start with a quiz', '#shop'],
    ['How do I book? What is the next step?', 'Press Activate Agent. Your answers go to the agency as a dossier, a named advisor sends you a quote by email, and you decide whether to go ahead. You can book through your agent or through this site. You can also take a match quiz first.', 'Click here to start your booking', '#agent'],
    ['Do the partner links cost me extra?', 'No. Partner links may earn us a commission at no extra cost to you.']
  ].forEach(function (f) { L.push(f); });
})(window);
