/* Flat minimalist art, part 4: best-seller product illustrations (neck pillow, foot hammock, cruise tags, badge holder, AirTag, power bank).
   Same palette and animation classes as flat-art2.js. Registered by key 'p_' + product id. */
(function(){
var F=window.FlatArt; if(!F){return;}
var h=F.h,c=h.c,R0=h.R,C=h.C,E=h.E,Pa=h.Pa,L=h.L;
function R(x,y,w,hh,a,b,o){return typeof a==='number'?R0(x,y,w,hh,b,a,o):R0(x,y,w,hh,a,b,o)}
var pk='#fbe3d6',pb='#dfe9f5',pg='#e4efe0',cr='#f3ebd3';
function g(cl,x){return '<g class="a '+cl+'">'+x+'</g>'}
function shadow(cx,w){return E(cx,88,w,3,c.ink,.12)}
function bgp(f){return R(0,0,160,100,f)+R(0,80,160,20,c.sand,0,.55)+R(0,80,160,1.4,c.ink,0,.08)}
function ring(x,y,r,col,w,o){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="'+w+'"'+(o?' opacity="'+o+'"':'')+'/>'}
var A={};
A.p_neckpillow=function(){return bgp(pb)+shadow(80,46)+
 g('a-bob',Pa('M38 26 q0 -8 8 -8 h14 q5 0 5 5 v28 q0 8 15 8 q15 0 15 -8 v-28 q0 -5 5 -5 h14 q8 0 8 8 v32 q0 24 -38 24 h-8 q-38 0 -38 -24z',c.plum)+
 Pa('M44 28 q0 -4 4 -4 h10 v30 q0 12 22 12 q22 0 22 -12 v-30 h10 q4 0 4 4 v30 q0 18 -30 18 h-8 q-34 0 -34 -18z',c.sea,0,.0)+
 L('M46 30 v26 q0 16 32 16',c.cream,1.6,.55)+L('M114 30 v26',c.ink,1.2,.3)+R(44,22,10,4,2,c.sun)+R(106,22,10,4,2,c.sun))+
 g('a-rise',L('M122 30 h10 l-10 9 h10',c.plum,2)+L('M132 18 h7 l-7 6 h7',c.plum,1.6,.7)+L('M140 8 h5 l-5 4 h5',c.plum,1.2,.5))},
A.p_hammock=function(){return bgp(pb)+R(24,12,112,7,3,c.ink)+R(34,19,4,12,c.ink,0,.6)+R(122,19,4,12,c.ink,0,.6)+
 g('a-bob',L('M44 20 L48 46',c.coral,2.2)+L('M116 20 L112 46',c.coral,2.2)+Pa('M40 46 q40 36 80 0 q-40 8 -80 0z',c.teal)+L('M42 47 q38 28 76 0',c.cream,1.4,.6)+
 Pa('M62 44 q6 -2 10 0 l3 8 q-8 4 -14 0z',cr)+Pa('M80 44 q6 -2 10 0 l3 8 q-8 4 -14 0z',cr)+R(63,50,10,2,1,c.sun)+R(81,50,10,2,1,c.sun))+
 R(70,80,22,8,2,c.dsand)+C(130,64,3,c.sun,.7)},
A.p_cruisetags=function(){function tag(x,col,cl){return g(cl,L('M'+x+' 4 v14',c.ink,2.2)+R(x-14,18,28,40,4,cr)+R(x-14,18,28,7,3,col)+R(x-9,30,18,2,1,c.ink,.3)+R(x-9,36,12,2,1,c.ink,.3)+R(x-9,44,18,8,2,col,.9)+C(x,21.5,1.6,cr))}
 return bgp(c.sky)+R(0,70,160,30,c.sea,0,.55)+L('M0 74 q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0',c.cream,1.2,.6)+tag(34,c.coral,'a-bob')+tag(80,c.sea,'a-bob')+tag(126,c.sun,'a-bob')+C(144,14,6,c.sun,.8)},
A.p_badge=function(){return bgp(pb)+R(68,6,24,16,5,c.ink)+R(74,10,12,8,2,c.sea)+
 g('a-bob',L('M80 22 v26',c.ink,1.6)+R(76,46,8,8,2,c.ink)+R(52,52,56,36,4,c.cream)+R(52,52,56,9,3,c.sea)+R(58,66,16,16,2,c.sky)+C(66,71,3,c.coral)+R(80,68,22,3,1.5,c.ink,.3)+R(80,74,16,3,1.5,c.ink,.3)+R(80,80,20,3,1.5,c.ink,.3))+
 g('a-tw',C(124,22,3,c.sun)+C(32,30,2.4,c.coral))},
A.p_airtag=function(){return bgp(pb)+shadow(112,26)+
 g('a-pu',ring(52,46,34,c.sea,1.6,.5)+ring(52,46,26,c.sea,1.6,.7))+C(52,46,19,cr)+ring(52,46,19,c.ink,1.6,.5)+C(52,46,7,'#c9d1db')+C(52,46,3,c.ink,.55)+
 g('a-bob',R(92,40,40,42,5,c.coral)+R(92,40,40,6,3,c.ink,.25)+R(104,32,16,9,3,c.ink)+R(100,48,4,28,2,c.cream,.45)+R(121,48,4,28,2,c.cream,.45)+C(100,84,3,c.ink)+C(124,84,3,c.ink))},
A.p_powerbank=function(){return R(0,0,160,100,pb)+R(0,80,160,20,c.sand,0,.55)+shadow(78,34)+
 g('a-bob',R(44,12,68,70,8,c.ink)+R(50,18,56,44,4,'#2b3350')+
  R(56,26,8,28,2,c.green)+R(68,26,8,28,2,c.green)+R(80,26,8,28,2,c.green)+R(92,26,8,28,2,'#46507a')+R(52,68,52,5,2.5,c.cream,.5))+
 g('a-tw',Pa('M84 3 l-8 11 h6 l-3 9 l10 -12 h-6z',c.sun))+L('M112 70 q16 0 18 -10 v-18',c.ink,2.6)+R(125,34,10,9,2,c.ink)},
A.p_bottles=function(){function b(x,col,cl,hh){return g(cl,R(x,22+(40-hh),22,hh+18,5,col)+R(x+3,14+(40-hh),16,10,3,c.ink)+R(x+5,30+(40-hh),12,2,1,c.cream,.7)+R(x+5,36+(40-hh),9,2,1,c.cream,.5))}
 return bgp(pk)+shadow(80,50)+R(26,64,108,16,4,cr)+R(26,64,108,4,2,c.ink,.12)+b(32,c.sea,'a-bob',34)+b(58,c.coral,'a-bob',40)+b(84,c.teal,'a-bob',30)+b(110,c.plum,'a-bob',36)+C(142,18,4,c.sun,.8)},
A.sap_stub=null;
Object.keys(A).forEach(function(k){if(A[k]){F.add(k,A[k])}});
})();
