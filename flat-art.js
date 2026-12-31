/* Flat minimalist art for every site image (inline SVG, 160x100, one shared palette). Hover animation via classes .a-* (see CSS in index.html). */
/* Minimalist vector scenes (inline SVG, viewBox 160x100). Shared palette, flat shapes, no outlines or gradients. */
(function(){
var c={ink:'#1b1f33',cream:'#f3ebd3',coral:'#ff6b4a',sun:'#ffd34a',teal:'#2aa7a0',sea:'#2f6fb0',deep:'#1d4a82',green:'#3f9a58',dgreen:'#2c7544',sand:'#e8c88a',dsand:'#d2ad6e',sky:'#cfeee8',plum:'#5a3a6e'};
function R(x,y,w,h,f,r,o){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(r||0)+'" fill="'+f+'"'+(o?' opacity="'+o+'"':'')+'/>'}
function C(x,y,r,f,o){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"'+(o?' opacity="'+o+'"':'')+'/>'}
function E(x,y,rx,ry,f,o){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+(o?' opacity="'+o+'"':'')+'/>'}
function Pa(d,f,o){return '<path d="'+d+'" fill="'+f+'"'+(o?' opacity="'+o+'"':'')+'/>'}
function L(d,s,w,o){return '<path d="'+d+'" stroke="'+s+'" stroke-width="'+w+'" fill="none" stroke-linecap="round"'+(o?' opacity="'+o+'"':'')+'/>'}
function cloud(x,y,s,f,o){return '<g class="a a-dr">'+E(x,y,9*s,3*s,f,o)+E(x+6*s,y-2*s,6*s,3.4*s,f,o)+E(x-5*s,y-1*s,5*s,2.6*s,f,o)+'</g>'}
function palm(x,y,h,s){var tx=x+2*s,ty=y-h;return L('M'+x+' '+y+' Q'+(x+4*s)+' '+(y-h/2)+' '+tx+' '+ty,c.ink,2.2)+
 [-1,-.55,0,.55,1].map(function(k){return L('M'+tx+' '+ty+' q'+(k*11)+' '+(-7+Math.abs(k)*5)+' '+(k*19)+' '+(3+Math.abs(k)*9),k%2?c.green:c.dgreen,2.6)}).join('')+C(tx-1,ty+2,1.6,c.ink)+C(tx+2,ty+3,1.6,c.ink)}
function star(x,y,r){return L('M'+(x-r)+' '+y+' h'+(2*r)+' M'+x+' '+(y-r)+' v'+(2*r),c.cream,.8)}
var S={
sap_resort:function(){var o=R(0,0,160,100,c.ink)+R(0,0,160,40,c.plum,1,.35)+C(128,24,10,c.cream)+C(133,21,9,c.ink)+C(124,27,1.4,c.sand)+
 '<g class="a a-tw">'+[[20,14],[48,26],[76,10],[100,30],[146,8],[34,38],[60,18],[92,16],[12,30]].map(function(p,i){return i%3?C(p[0],p[1],.9,c.cream):star(p[0],p[1],2)}).join('')+'</g>'+
 R(0,66,160,34,c.sea)+R(0,66,160,5,c.deep,0,.5)+L('M96 72 h22 M102 76 h14 M99 80 h18',c.sun,1.2,.8)+L('M6 74 h16 M12 78 h10',c.teal,1.2)+
 R(0,88,160,12,c.sand)+Pa('M0 92 Q80 86 160 92 V100 H0Z',c.dsand)+
 R(18,50,26,20,c.cream,2)+R(116,50,26,20,c.cream,2)+R(14,46,34,4,c.coral,2)+R(112,46,34,4,c.coral,2)+
 R(40,42,80,28,c.cream,2)+R(36,38,88,5,c.coral,2.5)+R(64,24,32,18,c.cream,2)+R(60,20,40,5,c.coral,2.5)+R(78,10,4,10,c.cream,2)+C(80,9,1.5,c.coral)+
 [0,1,2,3,4,5,6,7].map(function(i){return R(46+i*9.2,48,4.6,6,(i%3==1?c.ink:c.sun),1)+R(46+i*9.2,58,4.6,6,(i%4==2?c.sun:c.ink),1)}).join('')+
 [0,1,2].map(function(i){return R(70+i*9,28,5,7,i==1?c.sun:c.ink,1)}).join('')+R(66,64,28,6,c.deep,1)+R(42,54,76,1.4,c.coral,0,.6)+
 R(20,54,5,6,c.sun,1)+R(30,54,5,6,c.ink,1)+R(122,54,5,6,c.ink,1)+R(132,54,5,6,c.sun,1)+
 R(52,84,56,4,c.teal,2)+R(56,80,48,4,c.sea,2)+
 [[46,90],[116,90]].map(function(p){return R(p[0],p[1],10,3,c.cream,1.5)+R(p[0]+7,p[1]-3,3,4,c.cream,1)}).join('')+
 [[30,88],[130,88],[78,92]].map(function(p){return L('M'+p[0]+' '+p[1]+' v-7',c.ink,1)+C(p[0],p[1]-8,1.8,c.sun)}).join('')+
 palm(142,96,42,1)+palm(14,98,30,-1)+palm(152,98,22,-1);return o},
sap_boat:function(){return R(0,0,160,100,c.sky)+'<g class="a a-pu">'+C(126,22,11,c.sun)+C(126,22,16,c.sun,.25)+'</g>'+cloud(30,18,1.2,c.cream)+cloud(80,10,.9,c.cream,.9)+cloud(148,40,.8,c.cream,.8)+
 L('M104 14 q3 -3 6 0 q3 -3 6 0',c.ink,.9)+L('M92 22 q2 -2 4 0 q2 -2 4 0',c.ink,.8)+
 Pa('M0 52 Q30 34 60 50 T120 46 T160 50 V56 H0Z',c.dgreen)+Pa('M92 52 Q110 40 126 50 T160 48 V56 H92Z',c.green)+Pa('M0 54 Q18 44 40 52 V56 H0Z',c.green)+
 R(14,46,2,6,c.cream)+R(20,47,2,5,c.coral)+R(118,44,3,6,c.cream)+
 R(0,54,160,46,c.sea)+R(0,54,160,4,c.teal,0,.4)+
 Pa('M70 54 l5 -7 l5 7z',c.cream)+Pa('M74 54 l7 -4 l-1 4z',c.coral)+R(72,54,10,1.6,c.ink)+
 L('M0 64 q10-3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0',c.cream,1.2,.6)+L('M0 74 q10-3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0',c.cream,1.2,.5)+L('M0 90 q10-3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0',c.cream,1.2,.4)+
 Pa('M26 70 Q10 74 -2 71 L-2 76 Q14 78 28 75Z',c.cream,.85)+L('M30 78 q-12 3 -24 2 M36 80 q-14 4 -30 4',c.cream,1.6,.7)+
 '<g class="a a-bob">'+Pa('M34 62 H98 L90 74 H42Z',c.coral)+Pa('M34 62 H98 V65.5 H34Z',c.cream)+Pa('M42 74 H90 L88 76 H44Z',c.deep)+
 Pa('M56 62 L62 50 H82 L88 62Z',c.cream)+R(64,53,8,6,c.teal,1)+R(74,53,8,6,c.teal,1)+R(58,47,28,2,c.ink,1)+
 C(48,58,3,c.sand)+R(45,54,6,2,c.coral,1)+R(46,60,4,3,c.sea,1)+C(100,57,3,c.sand)+R(97,55,6,2,c.ink,1)+
 R(98,66,10,6,c.ink,2)+Pa('M104 70 q8 -2 14 -8 q-3 7 -10 11z',c.cream,.9)+
 [[108,60,1.6],[114,56,1.2],[112,64,1.2],[120,66,1],[118,52,1]].map(function(p){return C(p[0],p[1],p[2],c.cream,.9)}).join('')+'</g>'},
sap_horse:function(){return R(0,0,160,100,c.coral)+R(0,0,160,22,c.plum,0,.45)+R(0,22,160,14,c.plum,0,.18)+'<g class="a a-pu">'+C(116,58,20,c.sun)+C(116,58,28,c.sun,.2)+'</g>'+
 cloud(30,26,1.1,c.cream,.8)+cloud(78,14,.8,c.cream,.7)+cloud(148,30,.9,c.cream,.7)+
 L('M24 40 q3 -3 6 0 q3 -3 6 0',c.ink,.9)+L('M40 34 q2 -2 4 0 q2 -2 4 0',c.ink,.8)+L('M54 44 q2 -2 4 0 q2 -2 4 0',c.ink,.7)+
 R(0,58,160,42,c.sea)+R(94,58,44,3,c.sun,1,.8)+R(100,62,32,2,c.sun,1,.6)+R(106,66,20,2,c.sun,1,.4)+R(0,66,160,34,c.sand)+Pa('M0 70 Q80 64 160 70 V100 H0Z',c.dsand,.5)+
 L('M0 66 q10 3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0',c.cream,1.8)+L('M0 70 q10 3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0',c.cream,1,.5)+
 palm(10,76,30,1)+palm(148,74,24,-1)+
 R(8,88,6,2,c.dsand,1)+R(22,92,5,2,c.dsand,1)+R(120,90,6,2,c.dsand,1)+R(134,95,4,2,c.dsand,1)+C(50,92,1.6,c.cream)+C(104,95,1.4,c.coral)+C(144,86,1.3,c.cream)+
 '<g fill="'+c.ink+'"><rect x="40" y="52" width="50" height="17" rx="8"/><path d="M82 56 L92 38 Q95 34 99 36 L106 42 Q108 46 104 47 L98 46 L94 56Z"/><rect x="44" y="64" width="4.5" height="19" rx="2"/><rect x="54" y="66" width="4.5" height="17" rx="2"/><rect x="76" y="66" width="4.5" height="17" rx="2"/><rect x="85" y="64" width="4.5" height="19" rx="2"/><path d="M40 56 Q28 56 24 74 Q36 68 42 62Z"/><path d="M92 40 Q86 36 84 46 Q88 44 92 46Z"/></g>'+
 R(44,82,5,2,c.cream,1)+R(54,82,5,2,c.cream,1)+R(76,82,5,2,c.cream,1)+R(85,82,5,2,c.cream,1)+R(56,50,24,5,c.coral,2.5)+C(100,39,1,c.cream)+
 R(61,35,9,17,c.cream,4)+C(65.5,30,4,c.sand)+L('M60 28.5 H71',c.coral,2.4)+R(70,40,12,2.6,c.cream,1.3)+L('M64 52 v8',c.cream,2.4)+
 L('M26 78 q-6 4 -14 3 M30 80 q-8 5 -18 6',c.cream,1.2,.7)},
sap_paint:function(){return R(0,0,160,100,c.green)+R(0,0,160,30,c.dgreen,0,.5)+
 [8,26,44,62,80,98,116,134,152].map(function(x,i){return R(x,0,5,74-(i%2)*4,c.ink,2.5,i%2?.9:.65)}).join('')+
 [[4,18],[30,34],[56,12],[90,26],[110,8],[140,30],[70,40]].map(function(p){return E(p[0],p[1],10,5,c.dgreen,.8)+E(p[0]+4,p[1]+2,7,3,c.green,.9)}).join('')+
 R(0,72,160,28,c.sand)+Pa('M0 78 Q80 70 160 78 V100 H0Z',c.dsand,.55)+
 [[6,88],[40,92],[96,90],[150,86]].map(function(p){return R(p[0],p[1],8,2,c.dsand,1)}).join('')+
 R(12,56,36,22,c.teal,9)+R(12,64,36,3,c.sea,0,.5)+R(64,40,32,38,c.coral,9)+R(64,52,32,3,c.cream,0,.5)+R(112,52,38,26,c.sun,9)+R(112,62,38,3,c.dsand,0,.5)+
 L('M2 80 h6 M20 80 h24',c.ink,1,.3)+R(0,80,160,1.4,c.ink,0,.15)+
 '<g class="a a-tw">'+C(30,66,5,c.sun)+L('M30 66 l7 -4 M30 66 l-3 7 M30 66 l-8 -2',c.sun,1.6)+C(80,56,6,c.cream)+L('M80 56 l8 3 M80 56 l-6 7 M80 56 l1 -9',c.cream,1.6)+C(132,62,5,c.coral)+L('M132 62 l-7 3 M132 62 l5 6',c.coral,1.6)+C(92,70,3,c.teal)+C(48,70,2.4,c.coral)+C(106,46,2.4,c.sun)+C(18,60,2,c.cream)+'</g>'+
 R(24,44,12,12,c.ink,6)+R(21,42,18,4,c.coral,2)+R(26,48,8,3,c.sea,1.5)+R(34,50,16,3,c.ink,1.5)+R(48,49,3,5,c.cream,1)+
 R(76,28,12,12,c.ink,6)+R(73,26,18,4,c.cream,2)+R(78,32,8,3,c.sun,1.5)+R(64,34,14,3,c.ink,1.5)+R(62,33,3,5,c.cream,1)+
 R(128,38,12,12,c.ink,6)+R(125,36,18,4,c.teal,2)+R(130,42,8,3,c.sun,1.5)+R(118,44,12,3,c.ink,1.5)+
 L('M52 52 q16 -6 24 -12',c.cream,1,.8)+C(56,50,1.5,c.coral)+C(66,46,1.5,c.sun)+L('M60 20 v-8 l6 2 l-6 2',c.coral,1.2)},
sap_dive:function(){return R(0,0,160,100,c.sea)+R(0,40,160,60,c.deep,0,.55)+R(0,62,160,38,c.deep)+
 [[18,0],[54,0],[96,0],[130,0]].map(function(p){return Pa('M'+p[0]+' 0 l12 0 l22 70 l-18 0z',c.cream,.1)}).join('')+
 Pa('M0 90 Q40 80 80 90 T160 86 V100 H0Z',c.sand)+Pa('M0 94 Q60 90 120 96 T160 94 V100 H0Z',c.dsand)+
 Pa('M6 90 q-2 -10 6 -12 q8 2 6 12z',c.plum)+Pa('M130 90 q-4 -14 8 -16 q10 2 8 16z',c.plum)+
 [[26,72,c.sun],[60,68,c.coral],[96,74,c.sun],[140,70,c.coral],[42,78,c.coral],[112,78,c.sun]].map(function(p){return R(p[0],p[1],6,92-p[1],c.dsand==p[2]?c.sun:p[2],3)+C(p[0]+3,p[1],3,p[2])}).join('')+
 [[20,80,c.green],[84,82,c.green],[120,80,c.dgreen],[150,84,c.green]].map(function(p){return L('M'+p[0]+' 92 q-4 -6 0 -12 q4 -6 0 -12',p[2],2.2)+L('M'+(p[0]+4)+' 92 q4 -5 0 -10',p[2],1.8)}).join('')+
 E(70,92,10,4,c.cream)+C(70,89,2,c.coral)+C(110,89,1.8,c.sun)+
 '<g class="a a-sw">'+[[28,24,c.coral],[110,18,c.sun],[134,40,c.coral],[14,48,c.sun],[44,36,c.sun],[124,58,c.sun],[150,22,c.coral]].map(function(p,i){return E(p[0],p[1],6,3,p[2])+Pa('M'+(p[0]-5)+' '+p[1]+' l-5 -3 v6z',p[2])+C(p[0]+3,p[1]-.6,.7,c.ink)}).join('')+'</g>'+
 E(138,66,9,5,c.green)+C(147,66,3,c.green)+C(148,65,.7,c.ink)+Pa('M134 68 l-7 5 l3 -7z',c.dgreen)+E(138,64,6,2,c.dgreen)+
 E(78,48,15,5,c.cream)+C(93,47,4.5,c.sand)+C(94,46,2.2,c.teal)+L('M63 49 l-12 -3 M63 51 l-12 3',c.coral,3)+R(70,43,12,4,c.ink,2)+L('M84 44 q4 -6 8 -6',c.cream,1.4)+
 '<g class="a a-rise">'+[[100,38,2],[102,30,1.6],[100,23,1.2],[104,16,1]].map(function(p){return C(p[0],p[1],p[2],c.cream,.85)}).join('')+'</g>'+
 [[12,10],[60,30],[90,12],[150,50]].map(function(p){return C(p[0],p[1],1,c.cream,.5)}).join('')}
};

var EX={
sap_resort:function(){return L('M30 8 l16 5',c.cream,1,.9)+C(30,8,1.3,c.cream)+
 R(46,57,76,1,c.ink,0,.5)+R(46,67,76,1,c.ink,0,.5)+Pa('M70 64 h20 l-2 -4 h-16z',c.coral)+R(78,63,4,2,c.sun,1)+
 Pa('M80 94 a9 9 0 0 1 18 0z',c.coral)+Pa('M89 85 a9 9 0 0 1 9 9 h-9z',c.cream)+R(88.6,85,1.2,10,c.ink)+
 Pa('M118 96 a7 7 0 0 1 14 0z',c.cream)+Pa('M125 89 a7 7 0 0 1 7 7 h-7z',c.teal)+R(124.6,89,1.2,8,c.ink)+
 E(36,92,7,3,c.green)+E(128,92,5,2.4,c.dgreen)+C(33,90,1.1,c.coral)+C(38,89,1.1,c.sun)+C(30,92,1,c.cream)+
 L('M110 82 v-5 q2.5 -3 5 0 v5',c.cream,1)+L('M52 82 h56 M52 85 h56',c.cream,.6,.6)+
 C(52,18,1,c.sun)+C(68,36,1,c.sun)+C(106,12,1,c.sun)+C(150,34,1,c.sun)+
 R(140,70,8,2,c.coral,1)+R(143,66,1.4,4,c.ink)+Pa('M144 66 l7 4 h-7z',c.cream)},
sap_boat:function(){return R(140,38,4,11,c.cream,1)+R(139,36,6,3,c.coral,1)+C(142,35,1.6,c.sun)+R(140,42,4,1.6,c.coral)+
 C(20,86,2.6,c.coral)+R(18.8,81.6,2.4,3.6,c.ink,1)+C(142,82,2.6,c.sun)+R(140.8,77.6,2.4,3.6,c.ink,1)+
 Pa('M126 84 q10 -16 24 -2 q-6 -2 -10 -1 q-5 2 -14 3z',c.deep)+Pa('M138 71 l5 -4 l1 6z',c.deep)+L('M150 82 q3 1 4 -2',c.deep,1.6)+
 L('M36 62 v-9',c.ink,1)+Pa('M36 53 l7 2 l-7 2z',c.coral)+C(60,69,2.2,c.cream)+C(60,69,1,c.coral)+C(70,69,2.2,c.cream)+C(70,69,1,c.coral)+
 L('M84 28 q2 -2 4 0 q2 -2 4 0',c.ink,.8)+L('M118 36 q2 -2 4 0 q2 -2 4 0',c.ink,.8)+L('M44 28 q2 -2 4 0 q2 -2 4 0',c.ink,.8)+
 L('M8 96 q4 -2 8 0 M60 96 q4 -2 8 0 M120 96 q4 -2 8 0',c.cream,1.2,.45)+C(150,62,1.1,c.cream)+C(144,60,1,c.cream)+C(8,60,1,c.cream,.7)},
sap_horse:function(){return Pa('M26 58 l7 -10 v10z',c.ink,.85)+Pa('M24 58 l-5 -7 v7z',c.ink,.85)+R(18,58,16,1.6,c.ink,.8,.85)+Pa('M142 58 l4 -6 v6z',c.ink,.7)+
 R(14,89,16,2.6,c.ink,1.3,.55)+R(18,87,2.4,3,c.ink,1,.55)+
 E(130,94,3.4,2.2,c.coral)+L('M126 92 l-2 -3 M134 92 l2 -3',c.coral,1)+
 Pa('M96 86 a9 9 0 0 1 18 0z',c.cream)+Pa('M105 77 a9 9 0 0 1 9 9 h-9z',c.coral)+R(104.6,77,1.2,11,c.ink)+
 L('M154 100 q2 -8 -2 -12 M157 100 q0 -7 3 -10 M151 100 q-1 -5 -5 -7',c.green,1.4)+L('M2 100 q2 -7 -1 -10 M6 100 q1 -6 5 -8',c.green,1.4)+
 L('M72 41 q12 2 16 10',c.coral,1.2)+L('M70 54 v9',c.coral,1.4)+R(68,62,4,1.6,c.coral,.8)+
 L('M86 18 q2 -2 4 0 q2 -2 4 0',c.ink,.8)+L('M108 40 q2 -2 4 0 q2 -2 4 0',c.ink,.8)+L('M18 18 q2 -2 4 0 q2 -2 4 0',c.ink,.8)+
 L('M74 90 q3 -1 6 0 M92 94 q3 -1 6 0 M30 96 q3 -1 6 0',c.dsand,1.2)+C(60,86,1.2,c.cream)+C(40,94,1.2,c.coral)+
 L('M0 82 q4 -2 8 0 M150 80 q4 -2 8 0',c.cream,1.2,.6)},
sap_paint:function(){return R(52,2,58,11,c.cream,2)+R(56,5,9,5,c.coral,1.5)+R(67,5,9,5,c.teal,1.5)+R(78,5,9,5,c.sun,1.5)+R(89,5,9,5,c.ink,1.5)+L('M58 2 v-2 M104 2 v-2',c.ink,1)+
 R(99,67,10,13,c.teal,3)+R(99,71,10,1.6,c.cream)+R(99,75,10,1.6,c.cream)+
 E(57,76,5.4,2.6,c.ink)+E(57,72.6,5.4,2.6,c.ink)+E(57,72.6,2.2,1,c.sand)+
 R(0,80,160,1.4,c.ink,0,.2)+[4,28,52,100,124,150].map(function(x){return R(x,66,1.6,8,c.ink,0,.35)}).join('')+L('M0 70 h160',c.ink,.8,.3)+
 C(10,26,3,c.coral)+C(104,16,2.6,c.teal)+C(80,12,2.2,c.sun)+C(30,44,2,c.coral)+C(122,24,2.4,c.cream)+
 [[8,88,c.coral],[54,90,c.sun],[84,86,c.teal],[102,92,c.cream],[142,90,c.coral],[120,86,c.sun],[30,92,c.teal]].map(function(p){return C(p[0],p[1],1.5,p[2])}).join('')+
 R(2,50,10,12,c.plum,3)+R(2,50,10,4,c.cream,2)+R(148,40,8,10,c.plum,3)},
sap_dive:function(){return Pa('M46 85 l1.6 3.6 l3.8 .4 l-2.9 2.6 l.9 3.8 l-3.4 -2 l-3.4 2 l.9 -3.8 l-2.9 -2.6 l3.8 -.4z',c.coral)+
 Pa('M64 20 a6.5 6.5 0 0 1 13 0z',c.cream,.85)+L('M66 20 q-1 4 1 7 M70.5 20 q1 5 -1 9 M75 20 q-1 4 1 6',c.cream,1,.85)+
 Pa('M16 56 q10 -8 22 0 q-11 3 -22 0z',c.plum)+L('M38 56 q6 2 9 6',c.plum,1.4)+C(24,55,.8,c.cream)+
 R(98,85,15,8,c.dsand,1.5)+R(98,85,15,3,c.coral,1.5)+C(105.5,90,1.2,c.sun)+R(96,92,19,1.4,c.ink,.7,.5)+
 [[84,60],[90,64],[96,58],[88,68],[98,66],[104,62]].map(function(p){return E(p[0],p[1],2.6,1.2,c.cream,.85)}).join('')+
 Pa('M0 86 q4 -10 12 -8 l-2 10z',c.dgreen)+Pa('M150 90 q4 -8 10 -6 v8z',c.plum)+
 C(54,70,1.6,c.cream,.7)+C(120,80,1.6,c.cream,.7)+C(8,66,1.4,c.cream,.7)+C(152,12,1.4,c.cream,.6)+C(30,12,1.2,c.cream,.6)+
 L('M122 90 q2 -4 6 -2 M30 90 q3 -3 6 0',c.dsand,1.2)+E(8,95,4,1.6,c.dsand)+C(60,94,1.4,c.cream)+C(124,95,1.2,c.coral)}
};
Object.keys(EX).forEach(function(k){var o=S[k];S[k]=function(){return o()+EX[k]()}});
window.FlatArt={svg:function(k,label){return '<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label="'+(label||k.replace(/^[a-z]_|_/g,' '))+'" xmlns="http://www.w3.org/2000/svg">'+S[k]()+'</svg>'},has:function(k){return !!S[k]},add:function(k,f){S[k]=f},keys:function(){return Object.keys(S)},h:{c:c,R:R,C:C,E:E,Pa:Pa,L:L,cloud:cloud,palm:palm,star:star}};
})();
