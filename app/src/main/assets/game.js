const C=document.getElementById('c'),X=C.getContext('2d'),H=720,G=640;let W=1280,S=1;
function fit(){C.width=innerWidth;C.height=innerHeight;S=C.height/H;W=C.width/S}onresize=fit;fit();
const I={},img=p=>I[p]||(I[p]=Object.assign(new Image(),{src:p+'.png'}));
const sfx=n=>{if(save.mute)return;const a=new Audio('sfx/'+n+'.ogg');a.play()?.catch(()=>{})};
let save={coins:0,own:['bobo'],ch:'bobo',best:{},lv:0,mute:false,nomusic:false,cos:[],eq:{},ach:[]};try{Object.assign(save,JSON.parse(localStorage.bb||'{}'))}catch(e){}
const store=()=>{try{localStorage.bb=JSON.stringify(save)}catch(e){}};
// mass, elasticity, spin, gravity, cost, ability
const CH={bobo:[1,.6,4,1,0,'Balanced Bounce'],jelly:[.8,.82,4,1,30,'Super Bounce'],rocky:[2,.35,2.5,1.1,60,'Heavy Impact'],puff:[.6,.55,4,.7,90,'Air Float'],twisty:[.8,.6,8,1,120,'Turbo Spin'],buzzy:[.7,.65,4.5,1,150,'Chain Spark']};
const WORLD=['toy_factory','candy_hills','windy_park','junkyard','cloud_island','crazy_workshop'];
const KIT=[['spring_pad','conveyor','wooden_crate','lever','rotating_platform'],['jelly_platform','candy_trampoline','rubber_ball','sticky_surface','sugar_balloon'],['wind_fan','windmill','balloon','parachute','floating_platform'],['metal_container','wooden_plank','stacked_structure','pendulum','magnet'],['floating_platform','bubble','balloon','air_current','trampoline'],['lever','hinged_board','conveyor','spring_launcher','mechanical_wheel']];
const dir=n=>/star|coin|token|mystery|orb/.test(n)?'reward':/tramp|spring_pad|jelly|mushroom|rubber/.test(n)?'bounce':/crate|domino|glass|metal|stack|plank/.test(n)?'destruction':/balloon|bubble|parachute|floating|air_c/.test(n)?'floating':/star|coin|token|mystery|orb/.test(n)?'reward':'reaction';
const BOUNCE={trampoline:[0,950],candy_trampoline:[0,1000],spring_pad:[400,1050],spring_launcher:[700,900],jelly_platform:[100,850],mushroom:[150,900],rubber_ball:[200,700],floating_platform:[0,550],hinged_board:[350,850],rotating_platform:[300,700]};
const HP={wooden_crate:2,wooden_plank:2,glass_block:1,stacked_structure:3,metal_container:5,domino:1,tnt:1};
const MODE=['free','puzzle','distance','chaos','daily'],NAME=['Free Bounce','Puzzle Playground','Distance Challenge','Chaos Challenge','Daily Playground'];
let st='menu',mode=0,level=0,world=0,O=[],P,R,btn=[],drag,slow=0,cool=0,cam=0,t=0,fx=[],seed=1,paused=false;
const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
function add(n,x,y,w=110){O.push({n,x,y,w,h:w*.8,vx:0,vy:0,hp:HP[n]||0,cd:0,move:false,dead:false})}
function start(m,l=save.lv){mode=m;level=l;st='aim';paused=false;cam=0;slow=cool=0;fx=[];O=[];
 seed=m==4?Math.floor(Date.now()/864e5):m==1?1000+l*77:Date.now()%1e6+1;world=m==1?l%6:Math.floor(rnd()*6);
 const k=KIT[world],end=m==1?2600+l*200:12000;
 for(let x=550;x<end;x+=190+rnd()*170){const r=rnd();
  if(r<.3){const n=['wooden_crate','glass_block','domino','tnt'][rnd()*4|0];for(let i=0;i<(n=='domino'?4:3);i++)add(n,x+(n=='domino'?i*55:0),n=='domino'?G-45:G-45-i*88,n=='domino'?70:110)}
  else if(r<.55){const n=['trampoline','mushroom','rubber_ball','spring_pad'][rnd()*4|0];add(n,x,G-40,130)}
  else{const n=k[rnd()*k.length|0];add(n,x,dir(n)=='floating'?200+rnd()*250:G-50,140)}
  if(rnd()<.7)add(['star','star','coin','coin','combo_orb','golden_token','mystery_bubble'][rnd()*7|0],x+90,130+rnd()*350,60)}
 P={x:180,y:500,vx:0,vy:0,a:0,w:0,anim:'idle',at:0,rest:0,used:false,boost:0,chute:0,bub:0,sq:0,spin:0,tr:0};
 R={score:0,dist:0,hit:0,broke:0,combo:0,max:0,ct:0,stars:0,coins:0,style:0,types:new Set(),land:'',win:false}}
function anim(n){if(P.anim!=n){P.anim=n;P.at=0}}
function burst(x,y,c){for(let i=0;i<10;i++)fx.push({x,y,vx:Math.random()*400-200,vy:Math.random()*-350,t:.7,c})}
function chain(o,pts){R.hit++;R.combo=R.ct>0?R.combo+1:1;R.ct=2.2;R.max=Math.max(R.max,R.combo);R.types.add(o.n);check();
 R.score+=pts*R.combo+(save.ch=='buzzy'&&P.boost>0&&R.combo>2?100:0);if(R.combo==3)sfx('chain_reaction');else if(R.combo>3)sfx('combo')}
function damage(o,p){if(!HP[o.n]||o.dead)return;o.hp-=p;sfx(/glass/.test(o.n)?'glass_break':/metal/.test(o.n)?'metal_hit':'wood_break');
 if(o.hp<=0){o.dead=true;R.broke++;chain(o,100);burst(o.x,o.y,'#c84');if(o.n=='tnt'){sfx('impact_heavy');for(const q of O)if(!q.dead&&Math.hypot(q.x-o.x,q.y-o.y)<260){q.move=dir(q.n)!='reward';q.vx+=(q.x-o.x)*4;q.vy-=500;damage(q,3)}if(Math.hypot(P.x-o.x,P.y-o.y)<260){P.vx+=600;P.vy=-800}}}}
function ability(){if(st!='fly'||P.used)return;P.used=true;sfx('ability');anim('ability');const c=save.ch;P.boost=c=='bobo'||c=='jelly'?99:3;
 if(c=='twisty')P.w=16;if(c=='puff')P.vy=Math.min(P.vy,-150);if(c=='rocky')P.vx*=1.35}
function step(d){t+=d;const c=CH[save.ch];
 for(const f of fx){f.x+=f.vx*d;f.y+=f.vy*d;f.vy+=900*d;f.t-=d}fx=fx.filter(f=>f.t>0);
 if(st!='fly')return;R.ct-=d;P.boost-=d;P.at+=d;
 const fl=save.ch=='puff'&&P.boost>0;P.vy+=900*c[3]*(fl?.25:1)*d;P.x+=P.vx*d;P.y+=P.vy*d;P.a+=P.w*d;P.w*=1-d*.6;
 P.chute-=d;P.bub-=d;P.sq*=1-d*8;if(P.chute>0)P.vy=Math.min(P.vy,160);if(P.bub>0){P.vy=-90;P.vx*=1-d}
 P.spin+=Math.abs(P.w)*d;if(P.spin>6.28){P.spin-=6.28;R.style+=100;burst(P.x,P.y,'#8ff')}
 if(save.eq.trail&&(P.tr-=d)<0){P.tr=.08;fx.push({x:P.x,y:P.y,vx:0,vy:-40,t:.5,p:save.eq.trail})}
 if(P.y<-500)P.vy=Math.max(P.vy,0);if(P.at>.45)anim(P.vy>250?'falling':'flying');
 for(const o of O){if(o.dead)continue;o.cd-=d;o.x0??=o.x;o.y0??=o.y;
  if(o.n=='pendulum')o.x=o.x0+Math.sin(t*2)*90;if(o.n=='floating_platform')o.y=o.y0+Math.sin(t*1.5+o.x0)*70;
  if(o.n=='metal_container')for(const q of O)if(q.n=='magnet'&&Math.abs(q.x-o.x)<260)o.x+=Math.sign(q.x-o.x)*60*d;
  if(o.n=='conveyor'&&Math.abs(P.x-o.x)<o.w/2&&Math.abs(P.y-o.y)<o.h){P.vx+=900*d;P.vy=Math.min(P.vy,0)}
  if(o.move){o.vy+=900*d;o.x+=o.vx*d;o.y+=o.vy*d;if(o.y>G-o.h/2){o.y=G-o.h/2;if(o.vy>500)damage(o,1);o.vy*=-.3;o.vx*=.9}
   if(Math.hypot(o.vx,o.vy)>90)for(const q of O)if(q!=o&&!q.dead&&!q.move&&dir(q.n)!='reward'&&Math.abs(q.x-o.x)<(q.w+o.w)/2&&Math.abs(q.y-o.y)<(q.h+o.h)/2){q.move=true;q.vx=o.vx*.8;q.vy=o.vy-150;o.vx*=.6;chain(q,60);damage(q,1)}}
  const dx=P.x-o.x,dy=P.y-o.y;
  if(o.n=='magnet'&&Math.hypot(dx,dy)<300){P.vx-=dx*d;P.vy-=dy*d}
  if(/wind_fan|air_c/.test(o.n)&&Math.abs(dx)<120&&dy<60&&dy>-350){P.vy-=1800*d/c[0];P.vx+=200*d}
  if(Math.abs(dx)>o.w/2+40||Math.abs(dy)>o.h/2+40||o.cd>0)continue;o.cd=.6;
  if(dir(o.n)=='reward'){o.dead=true;sfx('collectible');chain(o,50);if(o.n=='star')R.stars++;else R.coins+=o.n=='golden_token'?10:o.n=='mystery_bubble'?1+(Math.random()*8|0):1;burst(o.x,o.y,'#fd4');continue}
  const b=BOUNCE[o.n],sp=Math.hypot(P.vx,P.vy);
  if(b){P.sq=.35;if(save.eq.bounce)fx.push({x:P.x,y:P.y+30,vx:0,vy:0,t:.35,p:save.eq.bounce,s:130});const boost=P.boost>0&&(save.ch=='jelly'||save.ch=='bobo')?1.35:1;if(boost>1)P.boost=0;
   P.vy=-Math.max(b[1]*(.6+c[1]*.6),Math.abs(P.vy)*c[1])*boost;P.vx=P.vx*.95+b[0]*.5+Math.sin(P.a)*350;P.w+=P.vx/300;
   R.style+=Math.abs(Math.sin(P.a))*40|0;sfx(boost>1?'bounce_super':'bounce');anim('bounce');chain(o,80);if(o.n=='rubber_ball'){o.move=true;o.vx=sp*.5;o.vy=-300}}
  else if(HP[o.n]){const heavy=save.ch=='rocky'&&P.boost>0;o.move=o.n!='tnt';o.vx=P.vx*c[0]*.6;o.vy=-250;damage(o,heavy?5:sp>600?2:1);chain(o,60);const k=heavy?.95:1-.3/c[0];P.vx*=k;P.vy=-Math.abs(P.vy)*.5-150;anim('impact')}
  else if(o.n=='parachute'){P.chute=3;o.dead=true;chain(o,70)}else if(o.n=='bubble'){P.bub=1.4;o.dead=true;sfx('balloon_pop');chain(o,70)}
  else if(/lever|windmill|mechanical_wheel/.test(o.n)){for(const q of O)if(q!=o&&!q.dead&&HP[q.n]&&Math.abs(q.x-o.x)<420){q.move=true;q.vx=250;q.vy=-350;chain(q,60);damage(q,1)}
   if(o.n=='mechanical_wheel'){P.vx+=350;P.vy=-750}else P.vy=Math.min(P.vy,-450);sfx('impact');chain(o,120)}
  else{if(o.n=='sticky_surface'){P.vx*=.4;P.vy*=.3}else if(/parachute|bubble|balloon/.test(o.n)){P.vy=-420;P.vx*=.95;sfx('balloon_pop');o.dead=!/para/.test(o.n)}
   else{P.vx=Math.max(P.vx,0)+260;P.vy=-600;sfx('impact')}anim('bounce');chain(o,70)}}
 if(P.y>G-45){P.y=G-45;const v=P.vy,tilt=Math.abs(Math.atan2(Math.sin(P.a),Math.cos(P.a)));
  if(v>220){P.vy=-v*c[1]*.8;P.vx*=.82;P.w=P.vx/200;sfx(v>800?'impact_heavy':'landing');anim('bounce');if(v>800)R.land='Impact';else R.land='Bounce';burst(P.x,G,'#ddd')}
  else{P.vy=0;P.vx*=1-d*(tilt<.5?3:1.4);P.w=P.vx/80;anim(tilt<.5?'landing':'rolling');R.land=R.land||(tilt<.5?'Normal':Math.abs(P.vx)>200?'Rolling':'Sliding');
   if(Math.abs(P.vx)<30){if((P.rest+=d)>.6)finish(tilt<.5)}}}
 R.dist=Math.max(R.dist,(P.x-180)/50|0);if(P.x<0)P.vx=Math.abs(P.vx);cam=Math.max(0,P.x-W*.35)}
const goal=()=>[`Skor ${1500+level*400}`,`${2+level%3} bintang`,`Hancurkan ${3+level}`,`Combo ${4+(level>>1)}`][level%4];
function finish(perfect){st='result';R.score+=R.dist*10+R.style+R.types.size*50+(perfect?500:0);if(perfect)R.land='Perfect';
 R.win=mode==1?[R.score>=1500+level*400,R.stars>=2+level%3,R.broke>=3+level,R.max>=4+(level>>1)][level%4]:mode==3?R.max>=5&&R.types.size>=3:true;
 if(mode==1&&R.win)save.lv=level+1;save.coins+=R.coins+(R.score/500|0);save.best[mode]=Math.max(save.best[mode]||0,mode==2?R.dist:R.score);check(true);store();sfx(R.win?'result_win':'ui_back')}
function pic(p,x,y,w,h){const m=img(p);if(m.width)X.drawImage(m,x,y,w,h||w*m.height/m.width)}
function text(s,x,y,z=30,c='#fff'){X.font=`900 ${z}px sans-serif`;X.textAlign='center';X.lineWidth=z/6;X.strokeStyle='#213';X.strokeText(s,x,y);X.fillStyle=c;X.fillText(s,x,y)}
function button(s,x,y,w,f,c='#f63'){X.fillStyle=c;X.beginPath();X.roundRect(x-w/2,y-32,w,64,20);X.fill();text(s,x,y+10,27);btn.push([x-w/2,y-32,w,64,f])}
function icon(n,x,y,f){pic('ui/hud/btn_'+n,x-45,y-45,90,90);btn.push([x-45,y-45,90,90,f])}
function sprite(n,a,x,y,s,r=0){const A=ATLAS[n],an=A[a]||A[a=='ability'?'special_ability':'flying']||A.idle,i=(a==P?.anim?P.at:t)*an.fps|0,f=an.frames[an.loop?i%an.frames.length:Math.min(i,an.frames.length-1)],m=img('characters/'+n+'/'+n+'_sheet');if(!m.width)return;X.save();X.translate(x,y);X.rotate(r);X.drawImage(m,...f,-s/2,-s/2,s,s);X.restore()}
function draw(){btn=[];X.setTransform(S,0,0,S,0,0);const bg=img('worlds/'+WORLD[world]);X.fillStyle='#8cf';X.fillRect(0,0,W,H);
 if(bg.width){const w=bg.width*H/bg.height,o=-(cam*.3%(w*2));for(let i=0;i*w<W+w*2;i++){X.save();X.translate(o+i*w,0);if(i%2){X.translate(w,0);X.scale(-1,1)}X.drawImage(bg,0,0,w,H);X.restore()}}
 if(st=='menu'){pic('logo',W/2-250,20,500);hero('idle',W*.18,450,320);NAME.forEach((n,i)=>button(n,W/2,260+i*76,380,()=>start(i),i?'#47c':'#f63'));
  [['Karakter','chars'],['Koleksi','shop'],['Pencapaian','ach'],['Pengaturan','set']].forEach(([n,v],i)=>button(n,W*.83,300+i*78,230,()=>{st=v;sure=false},'#a4c'));text('Koin '+save.coins,W*.83,640);return}
 if(st=='shop'||st=='ach'||st=='set'){screen();return}
 if(st=='chars'){text('Pilih Karakter',W/2,70,48);Object.entries(CH).forEach(([n,c],i)=>{const x=W/2+(i%3-1)*330,y=220+(i/3|0)*260,has=save.own.includes(n);sprite(n,'idle',x,y,170);text(n.toUpperCase()+' · '+c[5],x,y+95,20);text(`Massa ${c[0]} · Pantul ${c[1]} · Putar ${c[2]}`,x,y+118,16);
   button(save.ch==n?'Dipakai':has?'Pakai':c[4]+' koin',x,y+152,180,()=>{if(!has){if(save.coins<c[4])return;save.coins-=c[4];save.own.push(n)}save.ch=n;store()},save.ch==n?'#385':'#47c')});button('Kembali',110,60,170,()=>st='menu');return}
 X.save();X.translate(-cam,0);X.fillStyle='#543';X.fillRect(cam,G,W,H-G);X.fillStyle='#7b4';X.fillRect(cam,G,W,14);
 for(const o of O)if(!o.dead&&o.x>cam-200&&o.x<cam+W+200){const m=img('objects/'+dir(o.n)+'/'+(o.n=='wooden_crate'&&o.hp<2?'crate_damaged':o.n));if(m.width){const h=o.w*m.height/m.width;o.h=Math.min(h,160);X.save();X.translate(o.x,o.y);if(/wheel|windmill/.test(o.n))X.rotate(t*2);if(o.n=='pendulum')X.rotate(Math.sin(t*2)*.6);X.drawImage(m,-o.w/2,-o.h/2,o.w,o.h);X.restore()}}
 X.save();X.translate(P.x,P.y);X.scale(1+P.sq,1-P.sq);hero(P.anim,0,0,140,P.a);X.restore();
 for(const f of fx){if(f.p)pic('cosmetics/'+f.p,f.x-(f.s||40)/2,f.y-(f.s||40)/2,f.s||40);else{X.fillStyle=f.c;X.fillRect(f.x,f.y,9,9)}}
 if(st=='aim'&&drag){const[vx,vy]=aim();X.strokeStyle='#fff';X.lineWidth=5;X.beginPath();X.moveTo(P.x,P.y);X.lineTo(P.x-vx*.12,P.y-vy*.12);X.stroke();X.fillStyle='#fff';for(let i=1;i<12;i++){const s=i*.08;X.fillRect(P.x+vx*s,P.y+vy*s+450*CH[save.ch][3]*s*s,8,8)}}X.restore();
 text(`Skor ${R.score}   x${Math.max(1,R.ct>0?R.combo:1)}   ★${R.stars}   ${R.dist} m`,W/2,45);if(mode==1)text(`Level ${level+1}: ${goal()}`,W/2,85,24,'#fd4');if(mode==3)text('Target: combo 5 + 3 jenis objek',W/2,85,24,'#fd4');
 if(st=='aim')text('Tarik ke belakang lalu lepas',W/2,150,28);icon('pause',60,60,()=>paused=true);
 if(st=='fly'){if(!P.used)icon('ability',W-80,H-70,ability);icon('slowmo',W-190,H-70,()=>{if(cool<=0){slow=3;cool=8;sfx('slowmo_in')}});if(cool>0)text(Math.ceil(cool),W-190,H-60);text('Geser untuk memutar',150,H-30,20)}
 if(st=='result'||paused){X.fillStyle='#000b';X.fillRect(0,0,W,H);text(paused?'Jeda':R.win?'Berhasil!':'Coba lagi!',W/2,150,60,'#fd4');
  if(!paused)[`Total ${R.score}  (terbaik ${save.best[mode]})`,`Jarak ${R.dist} m · Interaksi ${R.hit} · Hancur ${R.broke}`,`Combo ${R.max} · Bintang ${R.stars} · Koin ${R.coins}`,`Pendaratan: ${R.land}`].forEach((s,i)=>text(s,W/2,240+i*55));
  if(paused)button('Lanjut',W/2,330,260,()=>paused=false,'#385');button('Ulangi',W/2-280,560,230,()=>start(mode,level));button('Menu',W/2,560,230,()=>{st='menu';paused=false},'#47c');if(!paused)button('Lanjut',W/2+280,560,230,()=>start(mode,save.lv),'#385')}}
const pos=e=>[e.clientX/S,e.clientY/S],ptr={};
function aim(){let x=(drag.x-drag.cx)*7,y=(drag.y-drag.cy)*7;const k=Math.min(1,1600/(Math.hypot(x,y)||1));return[x*k,y*k]}
C.onpointerdown=e=>{const[x,y]=pos(e);for(let i=btn.length;i--;){const[a,b,w,h,f]=btn[i];if(x>=a&&x<=a+w&&y>=b&&y<=b+h){sfx('ui_click');f();return}if(paused||st=='result')if(!i)return}
 if(st=='aim')drag={id:e.pointerId,x,y,cx:x,cy:y};else ptr[e.pointerId]=[x,y]};
C.onpointermove=e=>{const[x,y]=pos(e),p=ptr[e.pointerId];if(drag&&drag.id==e.pointerId){drag.cx=x;drag.cy=y}
 else if(p&&st=='fly'&&!paused){const dx=x-p[0],dy=y-p[1];P.w=Math.max(-16,Math.min(16,P.w+dx*CH[save.ch][2]/300));P.a+=dy/120;P.vx+=dx*.15;P.vy+=dy*.3;ptr[e.pointerId]=[x,y]}};
C.onpointerup=C.onpointercancel=e=>{delete ptr[e.pointerId];if(!drag||drag.id!=e.pointerId)return;const[vx,vy]=aim();drag=null;if(st!='aim'||Math.hypot(vx,vy)<200)return;P.vx=vx;P.vy=vy;st='fly';anim('launch');if(save.eq.launch)fx.push({x:P.x,y:P.y,vx:0,vy:0,t:.5,p:save.eq.launch,s:200});sfx('launch')};
function back(){if(st=='menu')return false;if(['chars','shop','ach','set','result'].includes(st)||paused){st='menu';paused=false}else paused=true;return true}
const COS={hat_cap:[20,'hat'],hat_party:[30,'hat'],hat_crown:[120,'hat'],glasses_round:[25,'glasses'],glasses_shade:[40,'glasses'],costume_scarf:[35,'costume'],costume_cape:[60,'costume'],trail_star:[50,'trail'],trail_bubble:[50,'trail'],trail_fire:[80,'trail'],fx_launch:[45,'launch'],fx_bounce:[45,'bounce']};
function hero(a,x,y,z,rot=0){sprite(save.ch,a,x,y,z,rot);X.save();X.translate(x,y);X.rotate(rot);for(const[k,dy,w]of[['costume',.18,.55],['glasses',-.07,.42],['hat',-.4,.45]]){const n=save.eq[k],m=n&&img('cosmetics/'+n);if(m?.width){const q=z*w,h=q*m.height/m.width;X.drawImage(m,-q/2,z*dy-h/2,q,h)}}X.restore()}
const ACH=[['First Bounce',()=>R.hit>0],['Chain Reaction',()=>R.max>=5],['Master of Rotation',()=>R.style>=500],['Big Collapse',()=>R.broke>=8],['Perfect Landing',()=>R.land=='Perfect'],['Longest Journey',()=>R.dist>=200],['Object Explorer',()=>R.types.size>=8]];
let toast='',tt=0,sure=false;
function check(){for(const[n,f]of ACH)if(!save.ach.includes(n)&&f()){save.ach.push(n);save.coins+=20;toast=n+' +20 koin';tt=Date.now()+2500;store()}}
function screen(){text({shop:'Koleksi',ach:'Pencapaian',set:'Pengaturan'}[st],W/2,70,48);button('Kembali',110,60,170,()=>st='menu');
 if(st=='ach')ACH.forEach(([n],i)=>text((save.ach.includes(n)?'✔ ':'🔒 ')+n,W/2,170+i*65,32,save.ach.includes(n)?'#fd4':'#999'));
 if(st=='set'){[['Efek suara','mute'],['Musik','nomusic']].forEach(([n,k],i)=>button(n+(save[k]?': Mati':': Aktif'),W/2,220+i*90,360,()=>{save[k]=!save[k];store()},'#385'));
  button(sure?'Ketuk lagi untuk hapus':'Hapus progres',W/2,460,360,()=>{if(!sure){sure=true;return}localStorage.bb='';location.reload()},'#c33')}
 if(st=='shop'){text('Koin '+save.coins,W-140,70);Object.entries(COS).forEach(([n,[cost,k]],i)=>{const x=W/2+(i%4-1.5)*270,y=180+(i/4|0)*195,has=save.cos.includes(n),on=save.eq[k]==n;pic('cosmetics/'+n,x-45,y-55,90);
   button(on?'Lepas':has?'Pakai':cost+' koin',x,y+80,190,()=>{if(!has){if(save.coins<cost)return;save.coins-=cost;save.cos.push(n)}save.eq[k]=on?null:n;store()},on?'#385':'#47c')})}}
// musik prosedural
let ac,beat=0;addEventListener('pointerdown',()=>{if(ac)return;ac=new AudioContext();setInterval(()=>{if(save.nomusic||document.hidden||ac.state!='running')return;const o=ac.createOscillator(),g=ac.createGain(),n=[0,4,7,12,9,7,4,2][beat++%8]+(beat%32>15?5:0);o.type='triangle';o.frequency.value=262*2**(n/12);g.gain.setValueAtTime(.06,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.22);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.25)},250)});
let last=0;function loop(n){const d=Math.min(.033,(n-last)/1000||0);last=n;if(!paused){if(slow>0&&(slow-=d)<=0)sfx('slowmo_out');cool-=d;const k=(slow>0?.3:1)*d/2;step(k);step(k)}draw();if(Date.now()<tt)text(toast,W/2,125,28,'#8f8');requestAnimationFrame(loop)}requestAnimationFrame(loop);
