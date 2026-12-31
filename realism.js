/* Site-wide realism layer: physically-inspired lighting, grain and vignette for all flat art and game stages (light from the upper right, as in Wonder Flight).
   Flat SVG art gets an SVG lighting filter (bevel light from the right, soft contact shadow, paper/stone grain); game canvases get a grade, vignette and sun-side glow overlay. */
(function () {
  'use strict';
  if (document.getElementById('rl-defs')) { return; }
  var d = document.createElement('div'); d.id = 'rl-defs'; d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  d.innerHTML = '<svg width="0" height="0" focusable="false"><defs>' +
    '<filter id="rl-art" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">' +
    '<feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="bl"/>' +
    '<feDiffuseLighting in="bl" surfaceScale="3.2" diffuseConstant="1.05" lighting-color="#fff6e0" result="lit"><feDistantLight azimuth="20" elevation="52"/></feDiffuseLighting>' +
    '<feComposite in="SourceGraphic" in2="lit" operator="arithmetic" k1="1.22" k2="0" k3="0" k4="0" result="shaded"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" result="n"/>' +
    '<feColorMatrix in="n" type="matrix" values="0 0 0 0 .55 0 0 0 0 .5 0 0 0 0 .42 0 0 0 .26 -.03" result="gr"/>' +
    '<feComposite in="gr" in2="SourceAlpha" operator="in" result="grc"/>' +
    '<feBlend in="shaded" in2="grc" mode="multiply" result="tex"/>' +
    '<feOffset in="SourceAlpha" dx="-1.4" dy="1.6" result="so"/><feGaussianBlur in="so" stdDeviation="1.5" result="sb"/>' +
    '<feComponentTransfer in="sb" result="sh"><feFuncA type="linear" slope=".38"/></feComponentTransfer>' +
    '<feMerge><feMergeNode in="sh"/><feMergeNode in="tex"/></feMerge></filter></defs></svg>';
  document.body.appendChild(d);
  var noise = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .3 -.05'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>\")";
  var fx = 'content:"";position:absolute;inset:0;pointer-events:none;z-index:2;background:' + noise + ',linear-gradient(105deg,rgba(10,15,40,.2) 0%,rgba(10,15,40,0) 42%,rgba(255,236,185,.18) 100%),radial-gradient(ellipse at 78% 8%,rgba(255,244,210,.3),transparent 52%),radial-gradient(ellipse at 50% 50%,transparent 56%,rgba(8,8,28,.3) 100%);mix-blend-mode:soft-light;opacity:.95';
  var stages = '.pf-stage,.wf-stage,.gd-stage,.ns-stage,.ss-stage,.tr-stage,.cq-stage,.rx-stage,.gm-stage,.tk-stage,.sw-box', cvs = '.pf-cv,.wf-cv,.gd-cv,.ns-cv,.ss-cv,.tr-cv,.cq-cv,#rx-cv,.gm-scene,.tk-cv';
  var css = '.ph.art.flat svg{filter:url(#rl-art)}.ph.art.flat{position:relative}.ph.art.flat::after{' + fx + '}' +
    stages + '{position:relative}' + stages.split(',').map(function (s) { return s + '::after'; }).join(',') + '{' + fx + '}' +
    cvs + '{filter:contrast(1.08) saturate(1.1) brightness(1.02)}' +
    '@media (prefers-reduced-motion:reduce){.ph.art.flat svg{filter:url(#rl-art)}}';
  var st = document.createElement('style'); st.id = 'rl-css'; st.textContent = css; document.head.appendChild(st);
})();
