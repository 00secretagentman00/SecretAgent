/* Flat minimalist art, part 2: news/journal scenes, product illustrations, floppy disk. Same palette and style as flat-art.js. */
(function(){
var F=window.FlatArt; if(!F){return;}
var h=F.h,c=h.c,R0=h.R,C=h.C,E=h.E,Pa=h.Pa,L=h.L,cloud=h.cloud,palm=h.palm,star=h.star;
function R(x,y,w,hh,a,b,o){return typeof a==='number'?R0(x,y,w,hh,b,a,o):R0(x,y,w,hh,a,b,o)}
var pk='#fbe3d6',pb='#dfe9f5',pg='#e4efe0',cr='#f3ebd3';
function g(cl,x){return '<g class="a '+cl+'">'+x+'</g>'}
function shadow(cx,w){return E(cx,88,w,3,c.ink,.12)}
function bgp(f){return R(0,0,160,100,f)+R(0,80,160,20,c.sand,0,.55)+R(0,80,160,1.4,c.ink,0,.08)}
var A={};
/* ---- news / journal ---- */
A.world=function(){return R(0,0,160,100,c.ink)+R(0,0,160,34,c.plum,0,.35)+g('a-tw',[[20,12],[52,22],[96,10],[140,16],[120,34],[34,36]].map(function(p){return C(p[0],p[1],1,c.cream)}).join(''))+
 C(132,24,8,c.cream)+C(136,22,7,c.ink)+R(0,70,160,30,c.deep)+Pa('M0 70 H160 V74 H0z',c.sea,.6)+
 Pa('M0 70 L16 60 L24 60 L30 70z',c.plum)+Pa('M120 70 L134 58 L150 58 L160 70z',c.plum)+R(60,56,40,14,c.ink,1)+R(64,50,6,6,c.ink,1)+R(88,52,4,4,c.ink,1)+
 C(80,62,16,c.coral,.2)+C(80,62,9,c.coral,.35)+C(80,62,4,c.sun)+
 g('a-dr',[[26,30],[104,40]].map(function(p){return R(p[0]-8,p[1],16,3,c.cream,1.5)+R(p[0]-2,p[1]-3,4,4,c.cream,1)+L('M'+(p[0]-10)+' '+(p[1]-2)+' h5 M'+(p[0]+5)+' '+(p[1]-2)+' h5',c.cream,1.2)+C(p[0],p[1]+4,1.6,c.coral)+L('M'+(p[0]-8)+' '+(p[1]+3)+' l-14 4',c.coral,1,.6)}).join(''))+
 L('M8 82 h22 M40 88 h30 M110 84 h26',c.cream,1,.4)},
A.tech=function(){return R(0,0,160,100,c.deep)+R(0,60,160,40,c.ink,0,.35)+
 [[10,12],[34,40],[130,14],[150,50],[20,70],[142,84]].map(function(p){return L('M'+p[0]+' '+p[1]+' h18 v8 h10',c.teal,1.2,.6)+C(p[0]+28,p[1]+8,1.6,c.teal)}).join('')+
 R(50,22,60,56,8,c.cream)+R(56,28,48,44,5,c.ink)+R(66,38,28,24,3,c.teal)+R(72,44,16,12,2,c.ink)+C(80,50,3,c.coral)+
 [0,1,2,3,4].map(function(i){return R(46,28+i*10,5,3,1,c.sun)+R(109,28+i*10,5,3,1,c.sun)+R(58+i*10,18,3,5,1,c.sun)+R(58+i*10,77,3,5,1,c.sun)}).join('')+
 g('a-pu',C(80,50,10,c.coral,.25))+g('a-dr',R(124,34,14,8,2,c.sea)+R(126,36,10,4,1,c.sun)+R(118,36,6,4,1,c.cream)+R(138,36,6,4,1,c.cream))+g('a-tw',C(20,24,1.4,c.cream)+C(150,30,1.4,c.cream)+C(110,8,1.4,c.cream))},
A.politics=function(){return R(0,0,160,100,c.sky)+g('a-pu',C(130,22,9,c.sun))+cloud(30,22,1,c.cream)+cloud(100,14,.8,c.cream,.9)+
 R(0,76,160,24,c.green)+R(0,76,160,2,c.dgreen)+
 Pa('M48 54 a32 22 0 0 1 64 0z',c.cream)+Pa('M80 32 a32 22 0 0 1 32 22 h-32z',c.sand,.5)+R(78,20,4,12,c.cream,1)+Pa('M82 20 l10 3 l-10 3z',c.coral)+
 R(44,54,72,6,c.cream,1)+R(38,60,84,16,c.cream,1)+[0,1,2,3,4,5,6].map(function(i){return R(44+i*11.4,62,4,14,c.sand,2)}).join('')+R(34,76,92,4,c.sand,1)+
 [0,1,2,3,4].map(function(i){return R(70+i*4,42,2.4,4,c.ink,.5,.35)}).join('')+g('a-dr',Pa('M14 44 l16 -3 l-16 -3z',c.coral)+R(10,38,4,8,c.ink,1))+
 R(8,76,6,10,c.dgreen,3)+R(146,76,6,10,c.dgreen,3)},
A.finance=function(){return R(0,0,160,100,pg)+[20,40,60,80].map(function(y){return R(10,y,140,1,c.ink,0,.12)}).join('')+
 [[20,50,c.teal],[44,40,c.teal],[68,58,c.coral],[92,30,c.teal],[116,22,c.teal]].map(function(p,i){return R(p[0],p[1],16,86-p[1],3,p[2])}).join('')+
 R(10,86,140,2,c.ink,1)+g('a-bob',L('M18 56 L44 44 L68 62 L92 34 L124 22 L142 14',c.ink,2)+C(142,14,3.4,c.sun)+L('M134 14 h8 v8',c.ink,2))+
 g('a-dr',E(130,60,8,8,c.sun)+E(130,60,5,5,c.sun,.0)+R(127,56,6,8,1,c.dsand,.45)+E(146,70,6,6,c.sun)+R(144,67,4,6,1,c.dsand,.45))},
A.celeb=function(){return R(0,0,160,100,c.ink)+Pa('M30 0 L10 100 L58 100z',c.cream,.12)+Pa('M130 0 L102 100 L150 100z',c.cream,.12)+Pa('M80 0 L62 100 L98 100z',c.sun,.14)+
 R(0,78,160,22,c.coral)+R(0,78,160,2,c.sun)+Pa('M20 78 h120 l8 22 h-136z',c.deep,.4)+
 g('a-pu',Pa('M80 22 l5.6 11 l12.2 1.8 l-8.8 8.6 l2.1 12.1 l-11.1 -5.8 l-11.1 5.8 l2.1 -12.1 l-8.8 -8.6 l12.2 -1.8z',c.sun))+
 R(79,60,2,18,c.cream,1)+C(80,58,3.4,c.cream)+R(70,76,20,3,1.5,c.cream)+
 g('a-tw',[[24,40],[132,32],[110,54],[44,22],[148,64],[16,66]].map(function(p){return star(p[0],p[1],3)}).join('').replace(/stroke="#f3ebd3"/g,'stroke="#ffd34a"'))+
 [[10,90],[30,92],[130,92],[150,90]].map(function(p){return C(p[0],p[1],5,c.ink,.55)}).join('')},
A.coast=function(){return R(0,0,160,100,c.sky)+g('a-pu',C(124,24,11,c.sun)+C(124,24,16,c.sun,.25))+cloud(30,20,1.1,c.cream)+cloud(84,10,.8,c.cream,.9)+
 L('M96 18 q3 -3 6 0 q3 -3 6 0',c.ink,1)+Pa('M0 70 Q20 44 56 54 Q80 40 104 58 Q130 50 160 62 V100 H0z',c.green)+Pa('M0 78 Q40 60 90 72 T160 70 V100 H0z',c.dgreen)+
 [[20,58,c.coral],[32,54,c.cream],[44,56,c.sun],[58,50,c.coral],[70,54,c.cream],[84,52,c.teal]].map(function(p){return R(p[0],p[1],10,9,1,p[2])+Pa('M'+(p[0]-1)+' '+p[1]+' l6 -5 l6 5z',c.ink,.8)}).join('')+
 R(0,76,160,24,c.sea)+R(0,76,160,3,c.teal,0,.4)+L('M0 84 q10 -3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0',c.cream,1.2,.6)+L('M0 92 q10 -3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0',c.cream,1.2,.45)+
 g('a-bob',Pa('M102 84 h26 l-4 6 h-18z',c.coral)+R(113,72,2,12,c.ink)+Pa('M115 72 l9 10 h-9z',c.cream)+Pa('M113 74 l-7 8 h7z',c.sun))+palm(144,74,30,1)},
A.compare=function(){return R(0,0,160,100,c.sky)+R(0,0,160,40,c.cream,0,.25)+g('a-pu',C(80,18,9,c.sun))+cloud(26,14,.9,c.cream)+cloud(130,22,.8,c.cream)+
 R(0,66,160,34,c.sea)+R(0,66,160,3,c.teal,0,.4)+L('M0 78 q10 -3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0',c.cream,1.2,.55)+L('M0 90 q10 -3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0',c.cream,1.2,.4)+
 R(8,34,40,34,2,c.cream)+R(4,30,48,5,2,c.coral)+[0,1,2].map(function(r){return [0,1,2,3].map(function(q){return R(12+q*9,40+r*8,5,5,1,(q+r)%3?c.sun:c.ink)}).join('')}).join('')+R(24,60,10,8,1,c.deep)+
 g('a-bob',Pa('M72 66 h80 l-10 12 h-62z',c.ink)+R(72,64,80,4,1.5,c.cream)+R(80,52,64,12,2,c.cream)+R(92,42,40,10,2,c.cream)+R(110,32,4,10,1,c.coral)+R(106,30,12,3,1.5,c.coral)+
 [0,1,2,3,4,5,6].map(function(i){return C(86+i*8.4,58,1.7,c.sea)}).join('')+[0,1,2,3].map(function(i){return C(98+i*9,47,1.6,c.sea)}).join(''))},
/* ---- products ---- */
A.p_cubes=function(){return bgp(c.sky)+shadow(80,52)+g('a-bob',R(40,52,34,28,6,c.teal)+R(44,60,26,2,1,c.cream,.5)+R(52,50,10,4,2,c.ink)+R(78,52,34,28,6,c.coral)+R(82,60,26,2,1,c.cream,.5)+R(90,50,10,4,2,c.ink)+
 R(52,28,30,24,6,c.plum)+R(56,35,22,2,1,c.cream,.5)+R(62,26,10,4,2,c.ink)+R(88,32,28,20,6,c.sea)+R(92,38,20,2,1,c.cream,.5)+R(96,30,10,4,2,c.ink))+
 C(24,24,10,c.cream,.5)+C(140,70,5,c.sun,.7)},
A.p_spinner=function(){return bgp(pb)+shadow(80,34)+g('a-bob',R(68,8,3,16,1,c.ink,.5)+R(89,8,3,16,1,c.ink,.5)+R(64,6,32,4,2,c.ink)+R(54,22,52,52,9,c.deep)+
 [0,1,2,3,4].map(function(i){return R(60+i*9,24,3,48,1.5,c.sea)}).join('')+R(54,22,52,6,3,c.ink,.25)+R(94,36,8,12,2,c.coral)+R(98,38,1.4,8,0,c.cream)+C(62,78,4,c.ink)+C(98,78,4,c.ink)+C(62,78,1.4,c.cream)+C(98,78,1.4,c.cream))+C(130,24,8,c.sun,.7)},
A.p_crossbody=function(){return bgp(pk)+shadow(80,34)+g('a-bob',L('M58 40 Q44 8 80 8 Q116 8 102 40',c.ink,3.2)+R(50,38,60,40,10,c.coral)+Pa('M50 50 H110 V46 Q110 38 100 38 H60 Q50 38 50 46z',c.plum)+R(60,56,40,3,1.5,c.cream,.6)+R(72,50,16,12,3,c.sun)+C(80,56,1.8,c.ink)+R(58,66,44,3,1.5,c.ink,.18))+C(24,70,6,c.cream,.7)},
A.p_hooks=function(){return R(0,0,160,100,c.sand,0,.4)+R(0,0,160,100,pb,0,.8)+R(14,12,132,76,6,c.cream)+R(14,12,132,5,3,c.ink,.18)+
 g('a-bob',R(44,24,10,6,3,c.ink)+L('M49 30 v6',c.ink,2)+Pa('M30 44 h38 l-6 10 h-26z',c.coral)+R(36,36,26,8,4,c.coral)+R(36,42,26,2,1,c.cream,.6))+
 g('a-dr',R(100,24,10,6,3,c.ink)+L('M105 30 v6 q-8 6 -4 16 h10 q4 -10 -4 -16',c.sea,2.4)+R(98,52,16,10,3,c.teal)+C(106,57,2,c.sun))+
 L('M20 70 h120',c.ink,1,.15)+C(22,80,1.4,c.ink,.2)+C(138,80,1.4,c.ink,.2)},
A.p_pouch=function(){return R(0,0,160,100,pb)+g('a-dr',[[18,22],[138,30],[28,78],[132,74],[116,12]].map(function(p){return Pa('M'+p[0]+' '+(p[1]-5)+' q4 6 0 9 q-4 -3 0 -9z',c.sea)}).join(''))+shadow(80,30)+
 g('a-bob',L('M62 20 Q80 -2 98 20',c.coral,2.4)+R(52,18,56,64,9,c.cream,.75)+R(52,18,56,8,4,c.coral)+R(52,22,56,1.4,0,c.ink,.25)+R(64,32,32,42,5,c.ink)+R(68,36,24,30,3,c.sea)+C(80,70,2,c.cream)+C(76,42,3,c.sun,.9)+Pa('M70 60 q10 -12 20 -2 v8 h-20z',c.teal,.8))},
A.p_bands=function(){return bgp(pg)+shadow(80,50)+g('a-bob',E(54,58,22,16,c.teal)+E(54,58,14,9,pg)+R(44,40,20,6,3,c.teal)+C(54,76,5,c.sun)+C(54,76,2,c.dsand)+
 E(108,56,22,16,c.sea)+E(108,56,14,9,pg)+R(98,38,20,6,3,c.sea)+C(108,74,5,c.sun)+C(108,74,2,c.dsand))+L('M20 28 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0',c.sea,1.6,.5)+L('M20 36 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0',c.sea,1.2,.35)},
A.p_adapter=function(){return bgp(pk)+shadow(80,36)+g('a-bob',R(48,34,64,46,8,c.ink)+R(54,40,52,6,3,c.cream,.2)+R(60,22,5,14,2,c.coral)+R(95,22,5,14,2,c.coral)+R(77,22,6,14,2,c.sun)+
 R(58,54,18,10,3,c.cream)+R(84,54,18,10,3,c.cream)+R(62,57,10,4,1,c.ink)+R(88,57,10,4,1,c.ink)+C(60,72,2,c.sun)+C(70,72,2,c.teal)+C(80,72,2,c.coral))+C(138,24,7,c.cream,.6)},
A.p_scale=function(){return bgp(pb)+shadow(80,26)+g('a-bob',L('M80 6 v12',c.ink,2.4)+C(80,6,4,c.none||'none')+'<circle cx="80" cy="6" r="4.2" fill="none" stroke="'+c.ink+'" stroke-width="2.4"/>'+R(62,18,36,52,9,c.teal)+R(68,26,24,16,3,c.ink)+
 '<text x="80" y="38.5" text-anchor="middle" font-family="DejaVu Sans Mono,monospace" font-size="10" font-weight="700" fill="'+c.sun+'">23.5</text>'+R(70,48,8,6,3,c.cream)+R(82,48,8,6,3,c.coral)+L('M80 70 v10',c.ink,2.4)+Pa('M72 80 h16 q4 0 4 4 h-24 q0 -4 4 -4z',c.ink))+C(132,30,8,c.sun,.7)},
A.p_journal=function(){return bgp(pk)+shadow(80,34)+g('a-bob',R(52,12,56,70,5,c.coral)+R(52,12,6,70,3,c.ink,.25)+R(98,12,4,70,0,c.ink,.55)+Pa('M70 12 v22 l5 -4 l5 4 v-22z',c.sun)+
 R(64,46,32,2,1,c.cream,.7)+R(64,54,24,2,1,c.cream,.7)+R(64,62,28,2,1,c.cream,.7)+Pa('M84 22 l10 4 l-10 4z',c.cream,.0)+R(112,30,5,40,2.5,c.ink)+Pa('M112 70 h5 l-2.5 6z',c.sun))+C(26,68,5,c.cream,.7)+Pa('M24 28 l12 -3 l-5 8 l-1 -4z',c.sea,.0)},
A.floppy=function(){return R(0,0,160,100,pb)+shadow(80,40)+g('a-bob',R(42,14,76,72,5,c.ink)+R(54,14,42,26,2,c.cream,.85)+R(84,17,8,18,1,c.ink)+R(50,52,60,34,2,c.cream)+R(56,58,48,3,1.5,c.coral)+R(56,66,36,2,1,c.ink,.4)+R(56,72,28,2,1,c.ink,.4)+Pa('M110 14 l8 8 v-8z',c.sea))},
A.sap_resort_thumb=null;
Object.keys(A).forEach(function(k){if(A[k]){F.add(k,A[k])}});
})();
