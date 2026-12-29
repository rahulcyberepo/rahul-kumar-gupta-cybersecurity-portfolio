const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
function toggle(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close ×' : 'Menu ☰';
}
menu.onclick = () => toggle(!nav.classList.contains('open'));
document.addEventListener('click', e => { if(!menu.contains(e.target)&&!e.target.closest("#arcade")) toggle(false); });
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && nav.classList.contains('open')) {
    toggle(false);
    menu.focus();
  }
});
const sections = Array.from(document.querySelectorAll('section'));
function highlight(){
  const current = sections.filter(s => s.getBoundingClientRect().top <= 150).pop();
  for(const link of nav.links || nav.querySelectorAll('a')){
    link.classList.toggle('active', link.hash === (current?.id==='home'?'#top':'#'+current?.id));
  }
}
window.addEventListener('scroll',highlight,{passive:true});
highlight();

// Local text responses only. No shell or remote commands.
const responses = new Map([
  ['help','whoami · skills · projects · github · clear'],
  ['whoami','Rahul Kumar Gupta (Y45H) | Kolkata, India | Aspiring Red Teamer & AI Security Specialist'],
  ['skills','Networking, Linux, Nmap and web analytics'],
  ['projects','NETSENTINAL | Compare service changes in a simulated three-machine lab.'],
  ['github','https://github.com/rahulcyberepo'],
  ['clear','']
]);
document.querySelector('form').onsubmit = event => {
  event.preventDefault();
  const cmd = document.querySelector('#cmd');
  document.querySelector('output').textContent = responses.get(cmd.value.trim().toLowerCase()) ?? 'Unknown command. Type help.';
  cmd.value = '';
};
function selectMode(selector,render,initial=0){
 const group=[...document.querySelectorAll(selector+' .switch button')];
 function change(i){group.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));render(i)}
 group.forEach((b,i)=>b.onclick=()=>change(i));change(initial)
}
const byId=id=>document.getElementById(id);
const ticket=byId('ticket'),save=byId('save');
const samples=[
 'Customer CUST-4802 cannot open an invoice. Contact alex@example.test or +91 90000 00000. Please summarize the issue for the billing team.',
 'Review the failed sync for CUST-2108. The log contains api_key=DEMO_ONLY_1234 and owner@example.test. Notify owner@example.test when CUST-2108 is back online.'
];
let currentSample=0;
function invalidate(){
 byId('clean').textContent='Run the check to preview the masked text.';
 byId('counts').textContent='Waiting for review';
 save.hidden=true;save.removeAttribute('href')
}
function loadSample(index){currentSample=index;ticket.value=samples[index];invalidate()}
selectMode('#redactor',loadSample);
byId('reset').onclick=()=>loadSample(currentSample);
ticket.oninput=invalidate;
byId('mask').onclick=()=>{
 const input=ticket.value.trim(),clean=byId('clean');
 if(!input){invalidate();byId('counts').textContent='Enter fictional text first.';ticket.focus();return}
 const pattern=/(?:api_key|token)\s*[:=]\s*[^\s,;]+|[\w.+-]+@[\w.-]+\.[a-z]{2,}|\bCUST-\d{4,}\b|(?<!\d)(?:\+?91[ -]?)?[6-9](?:[ -]?\d){9}(?!\d)/gi;
 const labels=new Map(),counts={};let last=0,total=0;clean.replaceChildren();
 for(const match of input.matchAll(pattern)){
  const value=match[0],type=/^(?:token|api_key)\s*[:=]/i.test(value)?'SECRET':value.includes('@')?'EMAIL':/^cust-/i.test(value)?'ID':'PHONE';
  if(!labels.has(value))labels.set(value,'['+type+'_'+(counts[type]=(counts[type]||0)+1)+']');
  const badge=document.createElement('mark');badge.textContent=labels.get(value);
  clean.append(input.slice(last,match.index),badge);last=match.index+value.length;total++
 }
 clean.append(input.slice(last));
 byId('counts').textContent=total?total+' masked · '+labels.size+' distinct · Review before use':'No supported patterns detected. Review manually.';
 save.href='data:text/plain;charset=utf-8,'+encodeURIComponent(clean.textContent);save.hidden=false;
 if(matchMedia('(max-width: 720px)').matches)clean.scrollIntoView({block:'nearest'})
};

// Decorative embers rise from the shoulders. Pause when hidden or off screen.
const canvas=document.querySelector('.portrait canvas'),ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let visible=false,frame,last=0;
const embers=Array.from({length:72},(_,i)=>({
 side:i%2?1:-1,offset:.12+Math.random()*.24,phase:Math.random(),
 duration:1900+Math.random()*3300,size:.7+Math.random()*1.7,drift:Math.random()*.14
}));
function glow(now){
 frame=requestAnimationFrame(glow);
 if(now-last<32)return;last=now;
 const w=canvas.width;ctx.clearRect(0,0,w,w);
 ctx.globalCompositeOperation='lighter';
 for(const e of embers){
  const t=(now/e.duration+e.phase)%1;
  const x=w*(.5+e.side*(e.offset+e.drift*t+.014*Math.sin(9*t+e.phase*20)));
  const y=w*(.86-.69*t+.06*Math.cos(e.phase*27));
  const r=e.size*w/660;
  ctx.globalAlpha=Math.sin(Math.PI*t)*.92;
  ctx.shadowBlur=r*5;ctx.shadowColor='#ff1500';ctx.fillStyle=e.size>2?'#ff6126':'#fa1823';
  ctx.beginPath();ctx.ellipse(x,y,r*.63,r*2.1,e.side*.3,0,Math.PI*2);ctx.fill()
 }
}
function play(){
 cancelAnimationFrame(frame);
 if(!ctx)return;
 if(reduced.matches||document.hidden||!visible){ctx.clearRect(0,0,canvas.width,canvas.height);return}
 canvas.width=canvas.height=Math.min(1050,Math.ceil(canvas.clientWidth*Math.min(devicePixelRatio,2)));
 frame=requestAnimationFrame(glow)
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()}).observe(canvas);
new ResizeObserver(play).observe(canvas);
reduced.addEventListener('change',play);document.addEventListener('visibilitychange',play);
const hosts=[
 ['Kali Linux','22','Closed','Closed','No change. The sample shows no SSH listener reachable on this port in either snapshot.'],
 ['Windows 7','445','Filtered','Open','Newly reachable. Confirm whether file sharing is expected and which machines should have access.'],
 ['Metasploitable','80','Open','Filtered','Visibility changed. Check the network path and logs before concluding that the web service stopped.']
];
const nodes=[...document.querySelectorAll('.map button')];
function inspectHost(i){
 nodes.forEach((n,j)=>n.setAttribute('aria-pressed',i===j));
 const [name,port,old,now,note]=hosts[i];
 byId('reading').innerHTML='<small>'+name+' / TCP '+port+'</small><div class="states"><div>Baseline<strong>'+old+'</strong></div>→<div>Follow-up<strong>'+now+'</strong></div></div><p>'+note+'</p>';
}
nodes.forEach((n,i)=>n.onclick=()=>inspectHost(i));inspectHost(1);
byId('export').href='data:text/plain;charset=utf-8,'+encodeURIComponent('NETSENTINAL / Simulated service review\nBaseline to follow-up. Sample records only.\n\n'+hosts.map(([n,p,a,b,d])=>n+' TCP '+p+' | '+a+' -> '+b+'\n'+d).join('\n\n'));
const inbox=[
 ['Payroll update','accounts@payroll-help.test','Your salary is on hold. Reply with the one-time code we just sent to release it.',true,'A one-time code is a secret. Contact payroll through a known channel.'],
 ['Room change','office@studio.test','Today’s design review moved to Room 4. Your calendar has the new location.',false,'This is an expected internal update. You can check your calendar independently.'],
 ['From the director','director@stud1o.test','I’m in a meeting. Buy three gift cards now and send me the codes privately.',true,'The domain swaps i for 1. A private rush payment adds another warning sign.'],
 ['Monthly report','reports@studio.test','The report you requested is ready. Open your usual bookmarked dashboard to view it.',false,'The message points to a familiar bookmark and asks for no sensitive information.'],
 ['Shared invoice','billing@studio.test','Enable macros in the attached spreadsheet to see the amount due.',true,'Even an internal sender can be compromised. Verify the file separately before opening it.']
];
let pos=0,points=0;
function progress(){byId('round').textContent='STUDIO.TEST   /   EMAIL '+(pos+1)+' OF 5   ·   SCORE '+points+'/5'}
function showMail(){
 progress();const [title,from,msg]=inbox[pos];
 byId('mail').innerHTML='<small>Your company domain is studio.test</small><h3>'+title+'</h3><code>'+from+'</code><p>'+msg+'</p>';
 byId('why').textContent='';byId('next').hidden=true;byId('flag').parentElement.hidden=false;
}
function answer(flag){
 const ok=flag===inbox[pos][3];if(ok)points++;
 progress();byId('why').textContent=(ok?'Correct. ':'Take another look. ')+inbox[pos][4];
 byId('flag').parentElement.hidden=true;byId('next').hidden=false;
 byId('next').textContent=pos===4?'Play again ↻':'Next email →';byId('next').focus({preventScroll:true})
}
byId('flag').onclick=()=>answer(true);byId('pass').onclick=()=>answer(false);
byId('next').onclick=()=>{if(++pos===5)pos=points=0;showMail();byId('flag').focus({preventScroll:true})};showMail();
let timer;
function shuffle(){
 clearTimeout(timer);const grid=byId('grid');grid.replaceChildren();
 const deck=['HTTPS','443','SSH','22','DNS','53','HTTP','80','SMTP','25','NTP','123'].map((label,i)=>({label,pair:i>>1}));
 for(let i=11;i;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 let first=null,locked=false,moves=0,count=0;
 function score(){byId('score').textContent=(count===6?'CLEARED!  ':'')+count+' / 6 PAIRS   ·   '+moves+' MOVES'}score();
 deck.forEach(({label,pair},i)=>{
 const tile=document.createElement('button');grid.append(tile);
 function hide(){tile.textContent='?';tile.setAttribute('aria-label','Hidden tile '+(i+1));tile.className=''}hide();
 tile.onclick=()=>{
 if(locked||tile.className)return;
 tile.textContent=label;tile.removeAttribute('aria-label');tile.className='up';
 if(!first){first={tile,pair,hide};return}
 moves++;
 if(first.pair===pair){count++;first.tile.className=tile.className='matched';first.tile.disabled=tile.disabled=true;first=null}
 else{locked=true;timer=setTimeout(()=>{hide();first.hide();first=null;locked=false},1100)}
 score()
 }
 })
}
byId('again').onclick=shuffle;shuffle();
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){if(!reduced.matches)e.target.animate([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:550,easing:'ease-out'});reveal.unobserve(e.target)}}));
document.querySelectorAll('.block').forEach(el=>reveal.observe(el));

// The arcade runs entirely inside a modal. No keystrokes are stored.
const hub=byId('arcade'), launch=byId('launcher'), choices=byId('choices'), modal=byId('play');
let activeGame=-1,hold,clock;
function dropdown(open){
 choices.hidden=!open;
 launch.setAttribute('aria-expanded',String(open))
}
launch.onclick=e=>dropdown(e.detail&&matchMedia('(hover:hover) and (min-width:861px)').matches?true:choices.hidden);
hub.onpointerenter=e=>{if(e.pointerType==='mouse'&&matchMedia('(min-width:861px)').matches)dropdown(true)};
hub.onpointerleave=e=>{if(e.pointerType==='mouse'&&!choices.contains(document.activeElement))dropdown(false)};
document.addEventListener('click',e=>{if(!hub.contains(e.target))dropdown(false)});
hub.onfocusout=e=>{if(e.relatedTarget&&!hub.contains(e.relatedTarget))dropdown(false)};
hub.onkeydown=e=>{
 if(e.key==='Escape'){e.stopPropagation();dropdown(false);launch.focus()}
 if(['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();dropdown(true);
  const list=[...choices.children],idx=list.indexOf(e.target);
  list[idx<0?0:(idx+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus()
 }
};
[...choices.children].forEach((button,i)=>button.onclick=()=>{
 activeGame=i;dropdown(false);toggle(false);
 byId('gameName').textContent=button.lastChild.textContent.trim();
 document.querySelectorAll('.game').forEach((g,j)=>g.hidden=i!==j);
 if(i===0)rewind();
 if(i===1)resetRush();
 modal.showModal();modal.scrollTop=0
});
byId('quit').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
modal.onclose=()=>{activeGame=-1;clearInterval(clock);stopTyping();(menu.offsetWidth?menu:launch).focus({preventScroll:true})};
const scriptLines=['// Y45H   |   NEON RELAY   |   LOCAL SIMULATION','const relay = new LightGrid(12, 24);','relay.setColor("#ff3145");','relay.boot();','[OK] optical link online',...Array.from({length:6},(_,i)=>[
 'channel['+i+'].sync(phase = '+(i+1)*12+');','  > reading pulse train ...','  > '+Array.from({length:32},()=>Math.random()<.5?0:1).join(''),'  [OK] channel '+i+' locked'
]).flat(),'relay.combine(channels);','[OK] SIGNAL STABLE','[OK] GATE OPEN'].join('\n');
let offset=0;
function paintCode(){
 const pct=Math.floor(offset*100/scriptLines.length),feed=byId('feed');
 feed.textContent=scriptLines.slice(0,offset);feed.scrollTop=feed.scrollHeight;
 byId('meter').value=pct;byId('percent').textContent=pct+'%';byId('win').hidden=pct!==100;
 if(pct===100)stopTyping()
}
function advance(){offset=Math.min(offset+13,scriptLines.length);paintCode()}
function stopTyping(){clearInterval(hold)}
function rewind(){stopTyping();offset=0;paintCode()}
byId('rewind').onclick=rewind;
byId('type').onpointerdown=e=>{stopTyping();e.currentTarget.setPointerCapture(e.pointerId);advance();hold=setInterval(advance,65)};
byId('type').onlostpointercapture=stopTyping;
byId('type').onclick=e=>{if(!e.detail)advance()};
window.addEventListener('blur',stopTyping);
const pads=byId('pads'),startRush=byId('startRush'),rushStatus=byId('rushStatus');
let target=-1,hits,deadline,moveAt,best=0;
function light(index){
 target=index;
 [...pads.children].forEach((b,j)=>{b.classList.toggle('lit',j===target);b.setAttribute('aria-label','Tile '+(j+1)+(j===target?' active':''))})
}
function moveSignal(){
 light((target+1+Math.floor(Math.random()*8))%9);
 moveAt=performance.now()+Math.max(480,1150-hits*24)
}
function resetRush(){
 clearInterval(clock);hits=0;light(-1);rushStatus.textContent='20 SEC · SCORE 0 · BEST '+best;
 startRush.textContent='Start round'
}
function tick(){
 const now=performance.now(),left=Math.ceil((deadline-now)/1000);
 if(left<=0){
  clearInterval(clock);light(-1);best=Math.max(best,hits);
  rushStatus.textContent='FINISHED · SCORE '+hits+' · BEST '+best;startRush.textContent='Play again';return
 }
 if(now>=moveAt)moveSignal();
 rushStatus.textContent=left+' SEC · SCORE '+hits+' · BEST '+best
}
function hit(i){
 if(target<0)return;
 tick();if(target<0)return;
 if(i===target){hits++;moveSignal()}else hits=Math.max(0,hits-1);
 tick()
}
for(let i=0;i<9;i++){
 const b=document.createElement('button');b.textContent=i+1;b.onclick=()=>hit(i);pads.append(b)
}
startRush.onclick=()=>{resetRush();startRush.textContent='Restart';deadline=performance.now()+20000;moveSignal();tick();clock=setInterval(tick,60)};
modal.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(activeGame===0&&/^[a-z0-9]$/i.test(e.key))advance();
 if(activeGame===1&&!e.repeat&&/^[1-9]$/.test(e.key))hit(Number(e.key)-1)
});
function openDemo(){
 if(location.hash==='#console'){
  byId('console').closest('.project').open=true;
  byId('console').scrollIntoView();
 }
}
document.querySelector('a[href="#console"]').addEventListener('click',()=>{byId('console').closest('.project').open=true});
window.addEventListener('hashchange',openDemo);
openDemo();
