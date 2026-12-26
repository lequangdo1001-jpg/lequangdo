(function(g){
// màu chính + sắc đậm đi kèm (D)
var G='#5BC24C',O='#FF8B3D',Y='#FFC93C',B='#3DA5F4',K='#FF7896',V='#A274E8',N='#2B3A67',WH='#fff',GR='#D3DCE8',BR='#A9683C',SK='#FFC49B',SK2='#B8734A',SK3='#FFDCC2',SV='#E9ECF5';
var D={};D[G]='#43A336';D[O]='#E86F22';D[Y]='#F0AE17';D[B]='#2388DA';D[K]='#E8587A';D[V]='#8557D0';D[N]='#1E2A4F';D[WH]='#E3EAF4';D[GR]='#B4C1D3';D[BR]='#88502B';D[SK]='#F2A273';D[SK2]='#975835';D[SK3]='#F5B893';D[SV]='#CDD3E3';
function C(x,y,r,f,a){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" '+(a||'')+'/>'}
function R(x,y,w,h,r,f,a){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" '+(a||'')+'/>'}
function E(x,y,a,b,f,t){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'" '+(t||'')+'/>'}
function P(d,f,a){return '<path d="'+d+'" fill="'+(f||'none')+'" '+(a||'')+'/>'}
function L(d,s,w,a){return '<path d="'+d+'" fill="none" stroke="'+s+'" stroke-width="'+(w||6)+'" stroke-linecap="round" stroke-linejoin="round" '+(a||'')+'/>'}
function T(x,y,s,t,f){return '<text x="'+x+'" y="'+y+'" font-size="'+s+'" font-weight="800" text-anchor="middle" fill="'+(f||N)+'" font-family="Bricolage Grotesque,sans-serif">'+t+'</text>'}
function U(x,y,s,c,a){return '<g transform="translate('+x+' '+y+') scale('+s+')" '+(a||'')+'>'+c+'</g>'}
var id=0;
function frame(bg,c){var i='fr'+(++id)+Math.random().toString(36).slice(2,6);return '<svg viewBox="0 0 240 180" aria-hidden="true"><clipPath id="'+i+'"><rect width="240" height="180" rx="22"/></clipPath><g clip-path="url(#'+i+')">'+R(0,0,240,180,0,bg)+c+'</g></svg>'}
function ground(x,y,w,f){return E(x,y,w,w*.11,f||'#000','opacity="'+(f?1:.1)+'"')}
// mắt to: tròng trắng, con ngươi, chấm sáng. lk = hướng nhìn [-1..1,-1..1]; lid = màu mí (mắt lim dim/giận)
function eyes(x,y,s,lk,lid,gap){lk=lk||[0,0];gap=gap||9.5;return '<g class="bl" style="animation-delay:-'+(x*37+y*13+(++id)*170)%600/100+'s">'+[-1,1].map(function(i){var ex=x+i*gap*s;return E(ex,y,7.6*s,9.4*s,WH)+C(ex+lk[0]*2.6*s,y+lk[1]*3*s+.6*s,5*s,N)+C(ex+lk[0]*2.6*s+1.8*s,y+lk[1]*3*s-1.6*s,1.7*s,WH)+(lid?P('M'+(ex-8.6*s)+' '+(y-10.5*s)+' H'+(ex+8.6*s)+' V'+(y-(i<0?1.5:5)*s)+' L'+(ex-8.6*s)+' '+(y-(i<0?5:1.5)*s)+'Z',lid):'')}).join('')+'</g>'}
function mouth(x,y,s,m,c){c=c||N;return m=='open'?P('M'+(x-8.5*s)+' '+(y-3*s)+' H'+(x+8.5*s)+' Q'+(x+8*s)+' '+(y+8*s)+' '+x+' '+(y+8*s)+' Q'+(x-8*s)+' '+(y+8*s)+' '+(x-8.5*s)+' '+(y-3*s)+'Z','#8E2F45')+E(x,y+5.2*s,4.6*s,2.6*s,K):m=='sad'?L('M'+(x-6*s)+' '+(y+3*s)+' Q'+x+' '+(y-4*s)+' '+(x+6*s)+' '+(y+3*s),c,3*s):m=='flat'?L('M'+(x-6*s)+' '+y+' H'+(x+6*s),c,3*s):m=='o'?E(x,y+1*s,4.6*s,5.6*s,'#8E2F45'):L('M'+(x-7*s)+' '+(y-1*s)+' Q'+x+' '+(y+6*s)+' '+(x+7*s)+' '+(y-1*s),c,3*s)}
// nhân vật toàn thân, chân ở (x,y), cao ~125. la/ra = tay trái/phải [cx,cy,x,y]
function kid(x,y,s,o){o=o||{};var k=o.sk||SK,h=o.h||N,t=o.sh||B,p=o.p||N,c='',H=o.hair||'short';
 function arm(sx,a){return L('M'+sx+' -58 Q'+a[0]+' '+a[1]+' '+a[2]+' '+a[3],D[t],12.5)+C(a[2],a[3],7.6,k)}
 if(H=='long')c+=P('M-31 -98 Q-31 -128 0 -128 Q31 -128 31 -98 V-66 Q31 -58 22 -58 H-22 Q-31 -58 -31 -66Z',D[h]);
 if(H=='bun')c+=C(0,-130,12,D[h]);
 c+=L('M-10 -22 V-6',p,12)+L('M10 -22 V-6',D[p]||p,12)+P('M-20 0 Q-20 -10 -10 -10 Q-3 -10 -3 0Z M4 0 Q4 -10 12 -10 Q21 -10 21 0Z',o.shoe||WH);
 if(o.back)c+=o.back;
 c+=P('M-25 -24 V-50 Q-25 -76 0 -76 Q25 -76 25 -50 V-24 Q25 -15 16 -15 H-16 Q-25 -15 -25 -24Z',t)+P('M9 -74.500 Q25 -70 25 -50 V-24 Q25 -15 16 -15 H9 Q18 -44 9 -74.500Z',D[t]);
 c+=C(-26,-94,6,k)+C(26,-94,6,D[k])+R(-26,-121,52,50,23,k);
 if(o.beard)c+=P('M-26 -96 Q-27 -64 0 -64 Q27 -64 26 -96 Q20 -87 0 -87 Q-20 -87 -26 -96Z',h);
 else c+=E(-16,-84,4.6,3,K,'opacity=".45"')+E(16,-84,4.6,3,K,'opacity=".45"');
 c+=eyes(0,-99,1,o.lk,o.mad?k:0)+E(0,-89,4,3,D[k]);
 if(o.mad)c+=L('M-17 -109 L-5 -104 M17 -109 L5 -104',D[h],3.6);
 c+=mouth(0,-80,o.beard?.95:1,o.m||'smile',o.beard?D[N]:N);
 if(H=='curly')c+=[[-24,-108,10],[-16,-120,11],[0,-125,12],[16,-120,11],[24,-108,10]].map(function(a){return C(a[0],a[1],a[2],h)}).join('');
 else if(H=='bald')c+=C(-26,-104,7,h)+C(26,-104,7,h);
 else if(H=='long')c+=P('M-29 -96 Q-32 -128 0 -128 Q32 -128 29 -96 Q26 -111 4 -115 Q-20 -112 -29 -96Z',h);
 else c+=P('M-28 -100 Q-31 -128 -2 -128 Q8 -134 14 -127 Q31 -122 28 -100 Q24 -112 12 -113 Q-10 -110 -18 -114 Q-24 -110 -28 -100Z',h);
 c+=arm(-22,o.la||[-36,-46,-30,-30])+arm(22,o.ra||[36,-46,30,-30]);
 return U(x,y,s,c)}
function cloud(x,y,s,f,a){return U(x,y,s,C(-26,0,18,f)+C(0,-12,24,f)+C(26,-2,18,f)+R(-44,-2,88,20,10,f),a)}
function spark(x,y,r,f){return P('M'+x+' '+(y-r)+' Q'+x+' '+y+' '+(x+r)+' '+y+' Q'+x+' '+y+' '+x+' '+(y+r)+' Q'+x+' '+y+' '+(x-r)+' '+y+' Q'+x+' '+y+' '+x+' '+(y-r)+'Z',f,'class="tw" style="animation-delay:-'+(x%5)*.6+'s"')}
function gear(x,y,r,f,hole,rev){var c='';for(var i=0;i<8;i++)c+=R(-r*.22,-r*1.3,r*.44,r*.5,3,f,'transform="rotate('+i*45+')"');return U(x,y,1,'<g class="'+(rev?'spinr':'spin')+'">'+c+C(0,0,r,f)+C(0,0,r*.4,hole)+'</g>')}
function cross(x,y,s,c){return L('M'+(x-s)+' '+(y-s)+' l'+2*s+' '+2*s+' M'+(x+s)+' '+(y-s)+' l'+(-2*s)+' '+2*s,c||K,s*.75)}
var A={
biography:frame('#FFE3D3',ground(120,164,92)
 +P('M120 42 Q76 20 22 34 V146 Q76 134 120 156Z',WH)+P('M120 42 Q164 20 218 34 V146 Q164 134 120 156Z',D[WH])
 +P('M22 146 Q76 134 120 156 Q164 134 218 146 V156 Q164 146 120 168 Q76 146 22 156Z',O)
 +R(40,48,60,76,12,'#BFE4FF')+'<clipPath id="bio"><rect x="40" y="48" width="60" height="76" rx="12"/></clipPath><g clip-path="url(#bio)">'+kid(70,170,.86,{sh:G,h:BR,m:'open'})+'</g>'
 +['M142 62 Q168 52 196 56','M142 84 Q168 74 196 78','M142 106 Q160 99 176 99'].map(function(d,i){return L(d,D[GR],8)+L(d,B,8,'pathLength="100" class="wr w'+i+'"')}).join('')+spark(200,112,11,Y)),
absurd:frame('#D5F3CF',ground(120,160,84)
 +[70,172].map(function(x){return C(x,130,25,WH)+C(x,130,25,'none','stroke="'+N+'" stroke-width="9"')+U(x,130,1,'<g class="roll">'+L('M0 -19 V19 M-16.500 -9.500 L16.500 9.500 M-16.500 9.500 L16.500 -9.500',GR,2.5)+'</g>')+C(x,130,5,N)}).join('')
 +L('M70 130 L100 92 H152 L172 130 M100 92 L120 130 L152 92 M70 130 H120 M152 92 L148 74 H168',O,8)
 +'<g class="bob">'+P('M62 58 L30 32 Q40 58 30 84Z',D[B])+P('M54 58 Q82 14 142 24 Q188 32 194 58 Q184 92 136 94 Q84 94 54 58Z',B)+P('M60 65 Q92 92 136 94 Q184 92 194 58 Q160 84 60 65Z',D[B])
 +P('M96 24 Q108 4 134 8 Q128 18 132 24Z',Y)+P('M104 60 Q126 56 124 76 Q106 78 104 60Z',Y)+eyes(160,46,1.15,[.6,.2],0,8.5)+mouth(170,68,1.05,'open')+'</g>'),
legacy:frame('#FFEFC2',ground(62,164,40)+ground(184,164,32)
 +kid(62,164,1.12,{h:SV,sh:V,beard:1,hair:'bald',lk:[.8,.2],ra:[44,-46,48,-62]})
 +kid(184,164,.86,{sh:G,h:BR,m:'open',lk:[-.8,-.5],la:[-46,-58,-44,-78]})
 +'<g class="bob">'+C(128,46,14,'none','stroke="'+Y+'" stroke-width="10"')+L('M128 62 V100 M128 84 H140 M128 98 H142',Y,10)+L('M132 64 V100',D[Y],3)+'</g>'+spark(158,28,9,O)+spark(102,32,7,O)),
profound:frame('#BFE6FF',R(0,64,240,120,0,B)+R(0,112,240,70,0,D[B])+R(0,148,240,34,0,'#1B6BB5')
 +C(206,30,15,Y)+'<g class="bob">'+P('M82 66 L98 26 Q104 16 114 22 L142 38 Q150 44 156 66Z',WH)+P('M118 25 L142 38 Q150 44 156 66 H128Z',D[WH])
 +P('M58 66 H182 Q196 88 184 108 L146 158 Q132 172 112 164 L70 128 Q46 98 58 66Z','#E4F5FF')+P('M140 66 H182 Q196 88 184 108 L146 158 Q138 168 124 167 Q152 112 140 66Z','#BFE2FA')
 +P('M58 66 H100 L88 112 L70 128 Q46 98 58 66Z',WH)+L('M104 92 L98 116 M122 128 L118 146','#BFE2FA',5)+'</g>'+L('M14 84 h20 M206 92 h16',"#8CCBFA",5)
 +[[34,120,O],[212,136,Y]].map(function(a,i){return '<g class="swim" style="animation-delay:-'+i*3+'s">'+P('M'+(a[0]-9)+' '+a[1]+' l-9 -7 v14Z',a[2])+E(a[0],a[1],12,7.5,a[2])+C(a[0]+6,a[1]-1.5,1.8,N)+'</g>'}).join('')),
ingenuity:frame(N,'<g class="pulse">'+C(120,76,66,Y,'opacity=".16"')+'</g>'+P('M120 22 Q172 22 172 74 Q172 100 150 116 Q146 120 146 130 H94 Q94 120 90 116 Q68 100 68 74 Q68 22 120 22Z',Y)
 +P('M140 26 Q172 38 172 74 Q172 100 150 116 Q146 120 146 130 H128 Q166 80 140 26Z',D[Y])
 +gear(104,62,17,O,Y)+gear(136,88,12,WH,Y,1)+gear(101,99,8,B,Y)
 +R(94,130,52,12,6,GR)+R(97,143,46,11,5.5,D[GR])+R(106,155,28,10,5,GR)
 +L('M44 76 H34 M206 76 H196 M58 28 L50 20 M182 28 L190 20',Y,7)+spark(34,128,9,K)+spark(206,130,11,B)),
tolerance:frame('#CFE4F8','<g class="rain">'+[[12,20],[34,84],[60,8],[92,-26],[128,14],[160,-14],[186,26],[212,70],[230,4],[10,128],[226,136],[30,-52]].map(function(a){var y=(a[1]+180)%180;return L('M'+a[0]+' '+y+' l-4 13 M'+a[0]+' '+(y-180)+' l-4 13','#8CC4F2',4.5)}).join('')+'</g>'+P('M44 86 H198 L206 180 H36Z','#CFE4F8')
 +U(24,34,.8,ground(120,168,98)+'<g class="sway">'+L('M120 40 V104',N,7)
 +P('M22 62 Q28 4 120 4 Q212 4 218 62 Q204 48 186 62 Q170 48 153 62 Q137 48 120 62 Q103 48 87 62 Q70 48 54 62 Q36 48 22 62Z',O)+P('M120 4 Q212 4 218 62 Q204 48 186 62 Q170 48 153 62 Q160 18 120 4Z',D[O])+'</g>'
 +kid(56,168,.76,{sh:G,h:N,sk:SK2,hair:'curly',m:'open',lk:[.6,0]})+kid(184,168,.76,{sh:K,h:SV,lk:[-.6,0],p:V})+kid(120,170,.8,{sh:Y,h:BR,sk:SK3,hair:'long',m:'open'}))),
prejudice:frame('#E8ECF7',ground(62,164,54)+ground(194,164,30)
 +kid(38,164,.88,{sh:B,mad:1,m:'flat',lk:[1,0]})+kid(92,164,.88,{sh:V,h:BR,hair:'long',mad:1,m:'flat',lk:[1,0],ra:[42,-60,24,-44],la:[-40,-52,-14,-42]})
 +[132,148].map(function(x){return P('M'+x+' 166 V88 L'+(x+7)+' 78 L'+(x+14)+' 88 V166Z',x==132?GR:D[GR])}).join('')+R(126,104,42,8,4,D[GR])+R(126,138,42,8,4,D[GR])
 +kid(200,164,.88,{sh:O,sk:SK2,hair:'curly',m:'sad',lk:[-.5,.8]})
 +'<g class="bob">'+R(40,8,50,36,14,WH)+P('M56 40 L60 54 L72 40Z',WH)+cross(65,26,8)+'</g>'),
immense:frame('#CDEBFF',C(34,30,14,Y)+cloud(176,34,.62,WH,'class="drift"')+R(0,120,240,60,0,B)
 +'<g class="bob big">'+L('M92 34 q-2 -18 -18 -18 M96 34 q2 -18 18 -18',B,8)+P('M10 108 Q14 40 98 40 Q174 42 190 92 Q206 88 202 62 Q216 62 218 78 Q226 64 238 70 Q236 112 206 128 Q180 156 104 156 Q10 156 10 108Z',N)
 +P('M12 118 Q60 138 120 134 Q166 132 194 134 Q168 156 104 156 Q22 156 12 118Z',WH)+L('M58 140 v10 M80 143 v10 M102 143 v10',D[WH],4)+eyes(58,96,1.3,[.9,-.3])+E(34,114,7,4,K,'opacity=".7"')+E(84,114,7,4,K,'opacity=".7"')+mouth(58,116,1.1,'smile',WH)+'</g>'
 +'<g class="boat">'+U(202,150,1,P('M-18 -4 H18 L11 9 H-11Z',O)+L('M0 -4 V-26',BR,3.5)+P('M3 -27 L18 -8 H3Z',WH))+'</g>'+P('M-120 154 Q-90 144 -60 154 T0 154 T60 154 T120 154 T180 154 T240 154 V180 H-120Z',D[B],'class="wv"')),
artificial:frame('#FFDCE4',ground(112,166,46)+L('M112 80 V124',D[G],10)+U(112,62,1,'<g class="mill">'+[0,60,120,180,240,300].map(function(a){return '<g transform="rotate('+a+')">'+R(-15,-54,30,40,14,a%120?K:D[K])+'</g>'}).join('')+'</g>')
 +C(112,62,25,Y)+P('M118 38 A25 25 0 0 1 118 86 Q130 62 118 38Z',D[Y])+C(110,62,12,GR)+L('M104 68 L116 56',N,4.5)
 +P('M78 120 H146 L138 158 Q136 166 128 166 H96 Q88 166 86 158Z',B)+P('M126 120 H146 L138 158 Q136 166 128 166 H116 Q130 146 126 120Z',D[B])+R(72,114,80,14,7,D[B])
 +L('M132 76 Q156 92 178 80',N,3)+'<g class="tag">'+R(170,72,58,32,10,WH)+C(178,80,2.5,N)+T(201,94,17,'FAKE',O)+'</g>')
};
g.ART=A;g.DUO={C:C,R:R,E:E,P:P,L:L,T:T,U:U,frame:frame,ground:ground,eyes:eyes,mouth:mouth,kid:kid,cloud:cloud,spark:spark,gear:gear,cross:cross};
})(typeof window!=='undefined'?window:globalThis);
