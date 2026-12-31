/* Flat minimalist art, part 3: mission scenes for the Special Access Programs.
   Style rules: lobby-style ink silhouettes (neck, arms, legs), flat palette, and a flag of the destination
   somewhere in every scene (Jamaica, St. Vincent and the Grenadines, USA). Replaces the older pixel art for the sap_* keys. */
(function(){
var F=window.FlatArt; if(!F){return;}
var h=F.h,c=h.c,R0=h.R,C=h.C,E=h.E,Pa=h.Pa,L=h.L,cloud=h.cloud;
function R(x,y,w,hh,a,b,o){return typeof a==='number'?R0(x,y,w,hh,b,a,o):R0(x,y,w,hh,a,b,o)}
function g(cl,x){return '<g class="a '+cl+'">'+x+'</g>'}
function pine(x,y,s,f){return Pa('M'+x+' '+(y-26*s)+' l'+(8*s)+' '+(14*s)+' h'+(-4*s)+' l'+(6*s)+' '+(12*s)+' h'+(-20*s)+' l'+(6*s)+' '+(-12*s)+' h'+(-4*s)+'z',f||c.dgreen)+R(x-1.5*s,y,3*s,5*s,c.ink,0)}
/* ---- flags (official colors) ---- */
function fJM(x,y,w,hh){var m=x+w/2,n=y+hh/2;return R0(x,y,w,hh,'#111111',0)+Pa('M'+x+' '+y+'H'+(x+w)+'L'+m+' '+n+'z','#009B3A')+Pa('M'+x+' '+(y+hh)+'H'+(x+w)+'L'+m+' '+n+'z','#009B3A')+L('M'+x+' '+y+'L'+(x+w)+' '+(y+hh)+'M'+(x+w)+' '+y+'L'+x+' '+(y+hh),'#FED100',Math.max(1,hh*.2))+'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'" fill="none" stroke="'+c.ink+'" stroke-width=".9"/>'}
function fVC(x,y,w,hh){var q=w/4,dm=function(cx,cy){var r=hh*.14;return Pa('M'+cx+' '+(cy-r)+'l'+r+' '+r+' l'+(-r)+' '+r+' l'+(-r)+' '+(-r)+'z','#009E60')};return R0(x,y,q,hh,'#0072C6',0)+R0(x+q,y,2*q,hh,'#FCD116',0)+R0(x+3*q,y,q,hh,'#009E60',0)+dm(x+w/2-hh*.17,y+hh*.36)+dm(x+w/2+hh*.17,y+hh*.36)+dm(x+w/2,y+hh*.66)+'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'" fill="none" stroke="'+c.ink+'" stroke-width=".9"/>'}
function fUS(x,y,w,hh){var s='',i,sh=hh/7;for(i=0;i<7;i++){s+=R0(x,y+i*sh,w,sh,i%2?'#ffffff':'#B22234',0)}return s+R0(x,y,w*.45,sh*4,'#3C3B6E',0)+C(x+w*.12,y+sh*1.2,.7,'#fff')+C(x+w*.26,y+sh*1.2,.7,'#fff')+C(x+w*.19,y+sh*2.6,.7,'#fff')+'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'" fill="none" stroke="'+c.ink+'" stroke-width=".9"/>'}
var FL={jm:fJM,vc:fVC,us:fUS};
/* flag on a pole: base (x,yb), pole height ph, flag width fw */
function flag(k,x,yb,ph,fw){var fh=fw*.62;return L('M'+x+' '+yb+' V'+(yb-ph),c.ink,1.6)+C(x,yb-ph-1,1.4,c.sun)+FL[k](x+1,yb-ph+.5,fw,fh)}
/* ---- lobby-style silhouette: neck, torso, arms, legs. feet at (cx,fy), scale s ---- */
function S(cx,fy,s,o){o=o||{};var d=o.d||1,ink=c.ink,a='',st=' fill="none" stroke="'+ink+'" stroke-linecap="round" stroke-linejoin="round"';
 var seat=o.seat,hip=seat?-24:-28,sh=hip-24,hc=sh-10;
 var legs=seat?'<path d="M-3 '+hip+'h'+(11*d)+'v'+(-hip)+'M3 '+hip+'h'+(14*d)+'v'+(-hip)+'"'+st+' stroke-width="5"/>':'<path d="M-4 '+hip+'L-5 0M4 '+hip+'L5 0"'+st+' stroke-width="5"/><path d="M-9 0h5M4 0h6"'+st+' stroke-width="3"/>';
 var arms;
 if(o.arm==='aim'){arms='<path d="M9 '+(sh+3)+'L'+(14*d)+' '+(sh+10)+'L'+(24*d)+' '+(sh+8)+'M-9 '+(sh+3)+'L'+(8*d)+' '+(sh+12)+'L'+(18*d)+' '+(sh+9)+'"'+st+' stroke-width="4"/>'}
 else if(o.arm==='wave'){arms='<path d="M9 '+(sh+3)+'L'+(16*d)+' '+(sh-10)+'M-9 '+(sh+3)+'L-11 '+(hip-2)+'"'+st+' stroke-width="4"/>'}
 else if(o.arm==='hold'){arms='<path d="M9 '+(sh+3)+'L'+(14*d)+' '+(sh+12)+'L'+(6*d)+' '+(sh+14)+'M-9 '+(sh+3)+'L-11 '+(hip-2)+'"'+st+' stroke-width="4"/>'}
 else if(o.arm==='ride'){arms='<path d="M9 '+(sh+3)+'L'+(16*d)+' '+(sh+14)+'M-9 '+(sh+3)+'L'+(10*d)+' '+(sh+15)+'"'+st+' stroke-width="4"/>'}
 else if(o.arm==='paddle'){arms='<path d="M9 '+(sh+3)+'L'+(14*d)+' '+(sh+14)+'M-9 '+(sh+3)+'L'+(4*d)+' '+(sh+10)+'"'+st+' stroke-width="4"/><path d="M'+(16*d)+' '+(sh-14)+'L'+(12*d)+' '+(sh+26)+'"'+st+' stroke-width="2.4"/>'}
 else {arms='<path d="M-9 '+(sh+3)+'L-11 '+(hip-2)+'M9 '+(sh+3)+'L11 '+(hip-2)+'"'+st+' stroke-width="4"/>'}
 var hat='';
 if(o.hat==='helmet'){hat='<path d="M-7.4 '+(hc-.5)+'a7.4 7.2 0 0 1 14.8 0v4h-14.8z"/><rect x="'+(d>0?-1:-7.4)+'" y="'+(hc-.6)+'" width="8.4" height="3.6" fill="#f3ebd3"/>'}
 else if(o.hat==='cap'){hat='<path d="M-6.5 '+(hc-1)+'a6.5 6 0 0 1 13 0z"/><rect x="'+(d>0?1:-9)+'" y="'+(hc-3)+'" width="9" height="2.6" rx="1"/>'}
 else if(o.hat==='hat'){hat='<ellipse cx="0" cy="'+(hc-4)+'" rx="11" ry="2.6"/><rect x="-5.5" y="'+(hc-11)+'" width="11" height="8" rx="2"/>'}
 else if(o.hat==='bun'){hat='<circle cx="0" cy="'+(hc-8)+'" r="3.4"/>'}
 else if(o.hat==='long'){hat='<path d="M-6.5 '+(hc-2)+'q-1 12 1 14h3v-8M6.5 '+(hc-2)+'q1 12 -1 14h-3v-8"/>'}
 var dress=o.dress?'<path d="M-9 '+(hip+2)+'L-12 '+(hip+14)+'h24L9 '+(hip+2)+'z"/>':'';
 return '<g transform="translate('+cx+' '+fy+') scale('+s+')" fill="'+ink+'" stroke="none">'+legs+dress+'<path d="M-10 '+(sh+2)+'Q-10 '+(sh-2)+' -5 '+(sh-2)+'h10Q10 '+(sh-2)+' 10 '+(sh+2)+'L8 '+(hip+3)+'H-8z"/><rect x="-2.5" y="'+(hc+4)+'" width="5" height="'+(sh-hc)+'"/><circle cx="0" cy="'+hc+'" r="6.2"/>'+arms+hat+(o.extra||'')+'</g>'}
var A={};
function palmT(x,y,hh){return L('M'+x+' '+y+' Q'+(x+6)+' '+(y-hh/2)+' '+(x+3)+' '+(y-hh),c.ink,2.4)+Pa('M'+(x+3)+' '+(y-hh)+' q-16 -4 -20 6 q10 -2 20 -2z',c.green)+Pa('M'+(x+3)+' '+(y-hh)+' q14 -8 22 2 q-10 -2 -22 0z',c.green)+Pa('M'+(x+3)+' '+(y-hh)+' q-4 -12 -14 -12 q10 4 14 12z',c.dgreen)}
/* ===== Montego Bay (Jamaica) ===== */
A.sap_resort=function(){return R(0,0,160,100,c.sky)+C(22,18,9,c.sun)+cloud(104,14,1,c.cream,.9)+R(0,66,160,34,c.sea)+R(0,66,160,3,c.deep,0,.5)+
 R(0,82,160,18,c.sand)+R(0,82,160,1.4,c.dsand)+
 R(34,34,86,50,c.cream,1)+Pa('M30 36 L77 18 L124 36z',c.coral)+
 [0,1,2,3,4].map(function(i){return R(42+i*15,42,8,9,c.sea,1)+R(42+i*15,58,8,9,c.sea,1)}).join('')+
 R(70,66,14,18,c.ink,1)+R(72,68,4,16,c.sun,0,.5)+Pa('M36 84H118V86H36z',c.dsand)+
 flag('jm',140,84,52,17)+
 S(18,92,.46,{arm:'hold'})+S(34,92,.42,{dress:1,hat:'long',d:-1})},
A.sap_boat=function(){return R(0,0,160,100,c.sky)+C(132,16,8,c.sun)+cloud(30,16,1,c.cream,.9)+R(0,52,160,48,c.sea)+R(0,52,160,2,c.deep,0,.5)+Pa('M0 54 L18 40 L38 54z',c.green)+Pa('M120 54 L138 44 L160 54z',c.dgreen)+
 g('a-dr',L('M0 82 q8 -4 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0',c.cream,1.4,.6)+L('M0 92 q8 -4 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0',c.cream,1.1,.4))+
 g('a-bob',Pa('M22 66 H132 L122 84 H34z',c.coral)+Pa('M22 66 H132 L130 70 H24z',c.cream)+R(60,52,32,14,c.cream,2)+R(64,55,10,7,c.sky,1)+
  S(44,66,.5,{arm:'hold',hat:'cap'})+S(100,66,.5,{hat:'long',dress:1,arm:'wave',d:-1})+flag('jm',126,66,30,18)+
  Pa('M34 84 q-14 4 -26 2 q12 -2 26 -6z',c.cream,.8))},
A.sap_horse=function(){var br='#8a5a2c';return R(0,0,160,100,c.sky)+C(130,18,8,c.sun)+cloud(40,18,1,c.cream,.9)+R(0,50,160,20,c.sea)+R(0,50,160,2,c.deep,0,.5)+R(0,68,160,32,c.sand)+Pa('M0 70 Q40 64 80 70 T160 68 V74 H0z',c.dsand,.6)+
 palmT(16,70,36)+
 g('a-bob',
  /* horse */
  E(80,70,26,10,br)+Pa('M100 66 L112 46 L120 50 L118 60 L108 72z',br)+Pa('M112 46 L122 40 L128 50 L120 52z',br)+Pa('M54 66 q-12 4 -10 18 q4 -6 8 -10z',c.ink)+
  L('M62 76 V92 M72 78 V92 M92 78 V92 M102 76 V92',br,4)+L('M62 92 h4 M72 92 h4 M92 92 h4 M102 92 h4',c.ink,3)+
  L('M114 48 q-2 -6 2 -10',c.ink,3)+
  /* harness + saddle blanket in Jamaican flag colors */
  R(70,60,24,10,'#FED100',2)+R(70,60,24,3.4,'#111111',0)+R(70,66.6,24,3.4,'#009B3A',0)+L('M112 52 L124 46',c.ink,1.2)+L('M100 60 L104 72',c.ink,1.2)+R(104,50,10,2.4,'#009B3A',0)+R(116,44,6,2.4,'#FED100',0)+
  S(82,62,.5,{arm:'ride',hat:'cap'}))+
 flag('jm',142,86,36,16)};
A.sap_paint=function(){return R(0,0,160,100,c.sky)+C(136,16,8,c.sun)+pine(20,60,.9,c.dgreen)+pine(40,58,.7,c.green)+pine(128,60,.8,c.dgreen)+pine(146,58,.7,c.green)+
 R(0,60,160,40,c.green)+R(0,60,160,2,c.dgreen)+
 /* center flag (capture the flag) */
 flag('jm',80,66,36,18)+
 /* inflatable bunkers with paint splats */
 R(8,66,26,20,c.teal,6)+R(8,66,26,5,c.ink,3,.15)+R(126,66,26,20,c.coral,6)+R(126,66,26,5,c.ink,3,.15)+R(62,72,36,14,c.sun,6)+
 C(16,74,3.2,c.coral)+C(22,78,2.2,c.sun)+C(28,72,2.6,c.cream)+C(134,76,3.2,c.teal)+C(142,72,2.2,c.sun)+C(146,80,2.6,c.plum)+C(72,78,2.6,c.coral)+C(88,76,2.2,c.teal)+
 g('a-dr',C(48,56,2.2,c.coral)+L('M44 56 H40',c.coral,1.2,.5)+C(112,52,2.2,c.teal)+L('M116 52 H120',c.teal,1.2,.5))+
 S(46,96,.62,{arm:'aim',hat:'helmet',extra:'<rect x="22" y="-48" width="9" height="3.4" rx="1" fill="#2aa7a0"/>'})+S(116,96,.62,{arm:'aim',hat:'helmet',d:-1,extra:'<rect x="-31" y="-48" width="9" height="3.4" rx="1" fill="#ff6b4a"/>'})},
A.sap_dive=function(){return R(0,0,160,100,c.sky)+C(130,14,8,c.sun)+R(0,34,160,66,c.teal)+R(0,34,160,3,c.cream,0,.9)+R(0,60,160,40,c.deep,0,.4)+
 g('a-tw',[[20,50],[40,76],[92,50],[142,72],[60,88]].map(function(p){return C(p[0],p[1],1.8,c.cream,.7)}).join(''))+
 Pa('M0 100 L0 90 Q30 84 60 92 T120 90 T160 88 V100z',c.sand)+
 /* beach ball in flag colors */
 g('a-bob',C(104,30,13,'#FED100')+Pa('M104 17 A13 13 0 0 1 117 30 L104 30z','#009B3A')+Pa('M104 43 A13 13 0 0 1 91 30 L104 30z','#009B3A')+Pa('M91 30 A13 13 0 0 1 104 17 L104 30z','#111111')+Pa('M117 30 A13 13 0 0 1 104 43 L104 30z','#111111')+'<circle cx="104" cy="30" r="13" fill="none" stroke="'+c.ink+'" stroke-width="1.6"/><circle cx="104" cy="30" r="2" fill="'+c.cream+'" stroke="'+c.ink+'" stroke-width="1"/>')+
 /* snorkeler silhouette */
 S(40,80,.62,{arm:'wave',hat:'helmet',extra:'<path d="M5 -62 q10 -6 14 6" fill="none" stroke="#ff6b4a" stroke-width="2.4"/>'})+
 [[70,70,c.coral],[84,78,c.sun],[130,66,c.plum]].map(function(f){return Pa('M'+f[0]+' '+f[1]+' q6 -5 12 0 q-6 5 -12 0z m12 0 l5 -4 v8z',f[2])}).join('')},
/* ===== St. Vincent and the Grenadines ===== */
A.sap_svg_resort=function(){return R(0,0,160,100,c.sky)+C(130,18,9,c.sun)+cloud(40,16,1,c.cream,.9)+
 Pa('M0 62 L24 30 L44 48 L66 24 L96 52 L120 40 L160 62z',c.dgreen)+Pa('M0 62 L18 44 L38 56 L58 40 L84 58 L110 48 L160 62z',c.green)+
 R(0,60,160,40,c.sea)+R(0,60,160,3,c.deep,0,.5)+
 R(6,74,64,5,c.dsand,1)+R(10,66,26,9,c.cream,1)+Pa('M6 66 L23 54 L40 66z',c.coral)+R(20,70,6,5,c.ink,1)+R(42,66,22,9,c.cream,1)+Pa('M38 66 L53 56 L68 66z',c.coral)+
 R(0,88,160,12,c.sand)+R(0,88,160,1.4,c.dsand)+
 flag('vc',118,88,46,19)+
 S(92,96,.46,{arm:'hold'})+S(104,96,.44,{dress:1,hat:'bun',d:-1})+
 g('a-dr',L('M0 82 q10 -3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0',c.cream,1.1,.4))},
A.sap_falls=function(){return R(0,0,160,100,c.green)+R(0,0,160,40,c.dgreen,0,.55)+
 Pa('M0 0 H160 V16 Q120 26 100 20 L100 56 H60 L60 20 Q36 28 0 18z',c.dgreen)+
 g('a-dr',R(70,16,20,48,c.cream,2)+R(74,20,4,40,c.sky,1,.8)+R(82,16,3,44,c.sky,1,.8))+
 E(80,68,24,7,c.sky)+E(80,68,17,4,c.cream)+Pa('M0 70 Q40 62 60 74 L60 100 H0z',c.dgreen)+Pa('M160 72 Q130 62 104 74 L104 100 H160z',c.dgreen)+
 R(0,84,160,16,c.teal,0,.85)+
 S(124,88,.5,{arm:'wave',d:-1,hat:'cap'})+flag('vc',130,86,34,16)+S(32,88,.5,{arm:'hold',hat:'hat'})+S(46,88,.46,{dress:1,hat:'long'})+
 g('a-tw',[[20,30],[140,36],[40,50]].map(function(p){return C(p[0],p[1],1.4,c.sun)}).join(''))},
A.sap_volcano=function(){return R(0,0,160,100,c.sky)+
 g('a-dr',E(86,20,16,6,c.cream,.9)+E(96,14,10,5,c.cream,.8)+E(74,12,8,4,c.cream,.7))+
 Pa('M10 100 L66 34 L74 40 L86 34 L96 36 L150 100z',c.plum)+Pa('M62 38 L66 34 L74 40 L86 34 L96 36 L100 40 L86 46 L72 46z',c.ink)+
 flag('vc',86,38,22,15)+
 Pa('M0 100 L30 70 L56 100z',c.green)+Pa('M104 100 L132 66 L160 100z',c.dgreen)+R(0,90,160,10,c.dgreen)+
 S(44,92,.42,{arm:'wave',hat:'cap'})+S(60,84,.4,{arm:'hold',hat:'hat',d:1})+S(76,76,.38,{arm:'wave',hat:'cap'})},
A.sap_snorkel=function(){return R(0,0,160,100,c.sea)+R(0,0,160,30,c.sky)+C(132,14,8,c.sun)+R(0,28,160,3,c.cream,0,.9)+
 R(0,31,160,69,c.teal,0,.75)+R(0,60,160,40,c.deep,0,.45)+
 /* boat with flag */
 Pa('M96 28 L152 28 L146 38 L102 38z',c.coral)+R(112,18,18,10,c.cream,1)+flag('vc',148,28,22,15)+
 g('a-bob',E(70,66,20,11,c.green)+E(70,66,12,6.5,c.dgreen)+E(94,64,6,4,c.green)+C(97,62.5,1,c.ink)+Pa('M54 68 l-8 5 l8 -1z',c.green)+Pa('M62 74 l-4 7 l7 -4z',c.green)+Pa('M80 74 l4 7 l-7 -4z',c.green))+
 S(22,56,.5,{arm:'wave',hat:'helmet',extra:'<path d="M-6 -62 q-10 -5 -14 6" fill="none" stroke="#ff6b4a" stroke-width="2.4"/>'})+
 g('a-tw',[[40,50],[30,78],[110,50],[130,82],[48,88]].map(function(p){return C(p[0],p[1],1.8,c.cream,.7)}).join(''))+
 Pa('M0 100 L0 90 Q30 84 60 92 T120 90 T160 88 V100z',c.sand)},
/* ===== Smoky Mountains (USA) ===== */
A.sap_cabin=function(){return R(0,0,160,100,c.plum)+R(0,0,160,50,c.sea,0,.35)+C(128,22,8,c.cream)+C(132,20,7,c.plum)+
 Pa('M0 78 L24 36 L48 70 L72 30 L100 68 L130 38 L160 74 V100 H0z',c.deep)+
 pine(14,86,1,c.dgreen)+pine(150,86,.9,c.green)+
 R(40,58,64,30,c.dsand,2)+[62,68,74,80,86].map(function(y){return L('M40 '+y+' H104',c.ink,.8,.35)}).join('')+
 Pa('M34 60 L72 36 L110 60z',c.coral)+R(88,40,8,16,c.dsand,1)+
 g('a-dr',E(92,34,4,2.6,c.cream,.8)+E(96,28,5,3,c.cream,.6))+
 R(64,68,14,20,c.ink,1)+R(46,66,12,10,c.sun,1)+R(88,66,12,10,c.sun,1)+
 flag('us',122,90,48,22)+S(112,96,.4,{arm:'hold'})+S(128,96,.4,{dress:1,hat:'bun',d:-1})+
 R(0,88,160,12,c.dgreen,0,.0)},
A.sap_gondola=function(){return R(0,0,160,100,c.sky)+C(24,18,8,c.sun)+cloud(100,16,1.1,c.cream,.9)+
 Pa('M0 70 L30 40 L56 62 L90 28 L124 58 L160 36 V100 H0z',c.green)+Pa('M0 80 L40 54 L80 76 L120 50 L160 72 V100 H0z',c.dgreen)+
 L('M0 20 L160 44',c.ink,1.2)+
 g('a-bob',L('M84 36 v10',c.ink,1.2)+R(66,46,36,18,4,c.coral)+R(70,49,8,8,c.sky,1)+R(80,49,8,8,c.sky,1)+R(90,49,8,8,c.sky,1)+R(66,46,36,3,c.ink,1.2)+flag('us',102,46,20,14))+
 pine(18,90,1,c.dgreen)+pine(138,90,1.1,c.dgreen)+pine(148,92,.8,c.green)+
 S(34,96,.42,{arm:'wave',hat:'cap'})+S(48,96,.42,{dress:1,hat:'long',arm:'hold'})},
A.sap_raft=function(){return R(0,0,160,100,c.green)+R(0,0,160,28,c.dgreen)+
 Pa('M0 30 Q40 20 70 34 T160 30 V100 H0z',c.sea)+R(0,56,160,44,c.sea,0,.6)+
 g('a-dr',L('M0 62 q8 -5 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0',c.cream,1.6)+L('M0 74 q8 -5 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0',c.cream,1.2,.7)+L('M0 88 q8 -5 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0',c.cream,1,.5))+
 g('a-bob',E(80,66,34,9,c.coral)+E(80,64,28,5,c.sun)+
  S(62,68,.42,{arm:'paddle',hat:'helmet'})+S(80,68,.42,{arm:'paddle',hat:'helmet',d:-1})+S(98,68,.42,{arm:'paddle',hat:'helmet'})+flag('us',112,66,24,16))+
 E(18,94,16,5,c.dgreen)+E(146,94,18,5,c.dgreen)},
A.sap_trail=function(){return R(0,0,160,100,c.dgreen)+R(0,0,160,46,c.green,0,.7)+C(120,18,12,c.sun,.35)+
 [[10,70,1.3],[40,62,1.1],[120,66,1.2],[148,58,1.3]].map(function(p){return pine(p[0],p[1]+10,p[2],c.ink)}).join('')+
 Pa('M60 100 Q74 72 80 58 Q86 72 104 100z',c.sand)+Pa('M70 100 Q78 76 80 62 Q84 76 94 100z',c.dsand,.6)+
 g('a-bob',S(76,76,.5,{arm:'wave',hat:'hat'}))+S(92,96,.5,{arm:'hold',hat:'cap'})+S(106,96,.46,{dress:1,hat:'long'})+
 flag('us',30,92,40,20)+
 g('a-tw',[[30,40],[100,34],[50,28]].map(function(p){return C(p[0],p[1],1.3,c.sun)}).join(''))};
Object.keys(A).forEach(function(k){F.add(k,A[k])});
})();
