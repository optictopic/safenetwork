(() => {
'use strict';
const $ = (selector, base = document) => base.querySelector(selector);
const all = s => [...document.querySelectorAll(s)];
const root = document.documentElement;
const icon = (button, name, label) => {
  $('use', button).setAttribute('href','#' + name);
  button.title = label;
  button.setAttribute('aria-label',label);
};
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
let still = motionQuery.matches;
function setMotion(value) {
  still = value;
  root.classList.toggle('still', still);
  root.classList.toggle('user-motion', !still);
  $('footer .motion').textContent = still ? 'Resume animations' : 'Pause animations';
  if (still) {
    resetGlide();
    all('.waiting').forEach(el => el.classList.remove('waiting'));
  }
}
const hero = $('.hero');
let dx=0,dy=0,x=0,y=0,ticking=false;
function resetGlide(){
  dx=dy=x=y=0;
  ['--px','--py','--y'].forEach(key => hero.style.removeProperty(key));
}
setMotion(still);
all('.motion').forEach(b => b.onclick = () => setMotion(!still));
motionQuery.addEventListener('change', e => setMotion(e.matches));
const menu = $('.menu'), links=$('#links');
function toggleMenu(open) {
  links.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
// Keep the tab order in step with the header at both widths.
const smallHeader=matchMedia('(max-width:1000px)');
function arrangeLinks(){
  toggleMenu(false);
  if(smallHeader.matches)menu.after(links);
  else $('.join').before(links);
}
arrangeLinks();
smallHeader.addEventListener('change',arrangeLinks);
menu.onclick = () => toggleMenu(!links.classList.contains('open'));
document.addEventListener('click', e => { if(!menu.contains(e.target)) toggleMenu(false); });
document.addEventListener('focusin', e => {
  if (menu.getAttribute('aria-expanded')==='true' && !e.target.closest('#links,.menu')) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && links.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
function showCode(){if(location.hash === '#code') $('#code').open = true;}
$('.code').onclick = () => {$('#code').open = true;};
showCode();
window.addEventListener('hashchange',showCode);
if (!still && 'IntersectionObserver' in window) {
  const enter = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) {e.target.classList.remove('waiting'); enter.unobserve(e.target);}
  }),{threshold:0,rootMargin:'260px 0px 260px'});
  all('.appear').forEach(e => {
    if (e.getBoundingClientRect().top > innerHeight) {e.classList.add('waiting');enter.observe(e);}
  });
}
// Stop work outside the viewport, including when the story covers the scene.
if ('IntersectionObserver' in window) {
  const atmosphere = new IntersectionObserver(events => {
    for (const e of events) e.target.classList.toggle('out-of-view', !e.isIntersecting);
  });
  all('.sky, .night').forEach(el => atmosphere.observe(el));
}
// Tiny fireflies in the tree and in the evening sky.
for(const field of all('.glints')) {
  const night = field.parentElement.classList.contains('night');
  for(let i = 0; i < (night ? 30 : 48); i++) {
    const node = document.createElement('i');
    const angle = 2 * Math.PI * Math.random();
    const r = Math.sqrt(Math.random());
    let x = 73 + 23 * Math.cos(angle) * r, y = 33 + 18 * Math.sin(angle) * r;
    if (i % 3 === 0) { x = 51 + Math.random()*42; y = 45 + Math.random()*26; }
    if(night) {x = 1 + Math.random()*98;y = 53 + Math.random()*42;}
    node.style.cssText = 'top:'+y+'%;left:'+x+'%;--d:'+(1.3+Math.random()*2.8)+'px;--time:'+(3.2+Math.random()*5)+'s;animation-delay:'+(-Math.random()*8)+'s';
    if(i%7===0) node.className = 'star';
    field.append(node);
  }
}
function glide(){
  ticking=false;
  if(still || document.hidden || scrollY > hero.offsetHeight) return;
  x += (dx-x)*.07; y += (dy-y)*.07;
  hero.style.setProperty('--px',x.toFixed(3));
  hero.style.setProperty('--py',y.toFixed(3));
  if(Math.abs(dx-x)+Math.abs(dy-y)>.01) requestGlide();
}
function requestGlide(){ if(!ticking && !still){ticking=true;requestAnimationFrame(glide);} }
hero.addEventListener('pointermove', e => {
  if(e.pointerType!=='mouse')return;
  dx=(e.clientX/innerWidth-.5)*2; dy=(e.clientY/innerHeight-.5)*2;requestGlide();
});
hero.addEventListener('pointerleave',()=>{dx=dy=0;requestGlide();});
window.addEventListener('scroll',()=>{
  if(!still && scrollY < hero.offsetHeight+20)
    hero.style.setProperty('--y',Math.max(0,scrollY*.115)+'px');
},{passive:true});
// Morning in the Village Square, take one. Load only on request.
const music=$('.audio'), track=new Audio();
track.loop=true;
track.preload='none';
let audio, master, resumeOnReturn=false, failed=false, attempt=0;
function musicState(label, playing=false){
  music.classList.toggle('playing',playing);
  icon(music,playing?'pause':'play',label);
  $('span',music).textContent=label;
}
function musicError(){
  failed=true;
  resumeOnReturn=false;
  track.pause();
  musicState('Retry music');
}
track.addEventListener('play',()=>{if(!track.paused)musicState('Pause music',true);});
track.addEventListener('pause',()=>{if(track.paused && !failed)musicState('Play music');});
track.addEventListener('error',musicError);
async function playMusic(){
  failed=false;
  const id=++attempt;
  try{
    if(!track.src){
      const Context=window.AudioContext||window.webkitAudioContext;
      if(Context){
        audio=new Context();
        master=audio.createGain();
        master.connect(audio.destination);
        audio.createMediaElementSource(track).connect(master);
      }else track.volume=.18;
      track.src='morning-in-the-village-square.mp3';
    }
    if(track.error)track.load();
    if(audio){
      master.gain.cancelScheduledValues(audio.currentTime);
      master.gain.setValueAtTime(0,audio.currentTime);
      master.gain.linearRampToValueAtTime(.18,audio.currentTime+1.6);
    }
    await Promise.all([audio?.resume(),track.play()]);
  }catch{
    if(id===attempt && !document.hidden)musicError();
  }
}
music.onclick=()=>{
  if(track.paused)playMusic();
  else{attempt++;track.pause();}
};
const film=$('.film'), feedback=$('.feedback');
all('.exit').forEach(b=>b.onclick=()=>b.closest('dialog').close());
all('dialog').forEach(d=>d.onclick=e=>{
  if (e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
});
const frames=[
 ['valley','A stool sits in a shed.','You haven’t used it in a year. Two streets over, someone could use it every day.'],
 ['stool','You decide what to share.','Your list stays private. You choose which photo and details a buyer can see.'],
 ['garden','A neighbor finds you.','Your neighbor finds the stool on another site. You can agree on a price or lend it for the day.'],
 ['panorama','Imagine that everywhere.','Try selling the stool yourself. It’s just practice. No money changes hands.']
];
let scene=0,elapsed=0,last=0,running=false,frameId,pan;
const duration=8200;
const strips=frames.map(()=>$('.timeline').appendChild(document.createElement('i')));
function progress(){
  strips.forEach((s,i)=>s.style.setProperty('--amount',i<scene?1:i===scene?elapsed/duration:0));
  if(pan)pan.currentTime=elapsed;
}
function playStory(on){
  running=on;
  $('#playpause').textContent=on?'Pause story':elapsed===duration?'Replay story':elapsed?'Resume story':'Play story';
  cancelAnimationFrame(frameId);
  if(on){last=performance.now();frameId=requestAnimationFrame(tick);}
}
function tick(time){
  if(!running)return;
  elapsed=Math.min(duration,elapsed+Math.max(0,time-last)); last=time;
  progress();
  if(elapsed>=duration) {
    if(scene===frames.length-1){playStory(false);return;}
    showScene(scene+1);
  }
  frameId=requestAnimationFrame(tick);
}
function showScene(i){
  scene=i;elapsed=0;
  const [image,title,line]=frames[i];
  const pic=$('.slide img');
  pic.src=image+'.webp';
  pic.style.objectPosition=['73% 45%','50% 16%','55% 45%','50% 52%'][i];
  $('#storytitle').textContent=title;$('#storyline').textContent=line;
  $('#previous').disabled=i===0;
  $('#next').textContent=scene===frames.length-1?'Try it':'Next';
  if(pan){pan.cancel();pan=null;}
  if(!still && pic.animate){
    pan=pic.animate([{transform:'scale(1.02)'},{transform:'scale(1.115)'}],{duration,fill:'both'});
    pan.pause();
  }
  progress();
}
$('#watch').onclick=()=>{
  $('.music-story').append(music);
  showScene(0);
  film.showModal();
  root.classList.add('watching');
  playStory(!still);
};
$('#playpause').onclick=()=>{if(elapsed===duration)showScene(0);playStory(!running);};
$('#previous').onclick=()=>{if(scene>0){showScene(scene-1);playStory(running);}};
$('#next').onclick=()=>{if(scene===frames.length-1){film.close();startExample();}else{showScene(scene+1);playStory(running);}};
film.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight' && scene<frames.length-1)$('#next').click();
  if(e.key==='ArrowLeft')$('#previous').click();
});
film.addEventListener('close',()=>{
  $('.music-home').append(music);
  root.classList.remove('watching');
  playStory(false);
  if(pan){pan.cancel();pan=null;}
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    resumeOnReturn=!track.paused;
    attempt++;
    track.pause();
  }else if(resumeOnReturn){
    resumeOnReturn=false;
    playMusic();
  }
  if(document.hidden && film.open)playStory(false);
});
// Only fictional, local examples. Practice approval cannot create a real listing.
const steps = {
 initial:['Only you can see this','Garden stool','Collection · Garden shed','Keep it on your list or get it ready to sell.',[['Keep','kept'],['Sell','draft']]],
 kept:['Kept private','Garden stool','Collection · Garden shed','Only you can see it. You can change your mind at any time.',[['Sell','draft']]],
 draft:['Still private','Garden stool','Asking price · $35','You chose Sell. Nobody else can see it yet.',[['Keep','kept'],['Review listing','review']]],
 review:['Buyer preview · Still private','Garden stool · $35','Wooden stool with green legs.','Buyers would see just this photo, title, price, and description. Your name and collection stay private.',[['Go back','draft'],['Post practice listing','posted']]],
 posted:['Listed in practice','Garden stool · $35','A pretend offer came in.','A neighbor offers $25. Would you like to accept?', [['Decline','declined'],['Accept $25','sold'],['Withdraw listing','withdrawn']]],
 declined:['Listed in practice','Offer declined','The price is still $35.','No one bought the stool.',[['Withdraw listing','withdrawn'],['See offer again','posted']]],
 withdrawn:['Only you can see this','Listing withdrawn','The stool is back on your private list.','No one bought it. You can try again.',[['Try again','draft'],['Write feedback','feedback']]],
 sold:['Practice complete','Agreed at $25','You and your neighbor each get the same note.','Garden stool · $25 agreed. The listing is closed. No money changed hands.',[['Write feedback','feedback']]]
};
let practiceState='initial';
const sample=$('#sample'),practice=$('#practice');
function practiceStep(id,active=true){
  if(id==='feedback'){openFeedback();return;}
  practiceState=id;
  const [hint,title,subtitle,details,actions]=steps[id];
  practice.replaceChildren();
  const img=document.createElement('img');
  img.src='stool.webp';img.alt='Wooden garden stool with green legs';img.loading='lazy';
  if(!['initial','kept','draft','review'].includes(id))img.className='small';
  practice.classList.toggle('preview',id==='review');
  practice.append(img);
  for(const [tag,t,cls] of [['p',hint,'hint'],['h3',title,''],['p',subtitle,''],['p',details,'']]){
    const block=document.createElement(tag);
    block.textContent=t;block.className=cls;practice.append(block);
  }
  const row=document.createElement('div');row.className='buttons';
  for(const [label,to] of actions){
    const button=document.createElement('button');
    button.textContent=label;button.className='pill '+(['kept','declined','withdrawn'].includes(to)||label==='Go back'?'soft':'solid');
    button.onclick=()=>practiceStep(to);row.append(button);
  }
  practice.append(row);
  $('.reset').hidden=id==='initial';
  sample.classList.toggle('used',id!=='initial');
  if(active){
    sample.focus({preventScroll:true});
    const rect=sample.getBoundingClientRect();
    if(rect.top<5||rect.bottom>innerHeight-6)sample.scrollIntoView({block:'center'});
  }
}
function startExample(){
  if(practiceState==='sold'||practiceState==='withdrawn')practiceStep('initial',false);
  if(location.hash!=='#sample')location.hash='#sample';
  sample.focus({preventScroll:true});
  sample.scrollIntoView({block:'center'});
}
all('a[href="#sample"]').forEach(link=>link.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  startExample();
}));
$('.reset').onclick=()=>practiceStep('initial');
practiceStep('initial',false);
const note=$('#note'),result=$('#result'),form=$('form',feedback);
function openFeedback(){
  result.textContent='Nothing is sent automatically.';
  feedback.showModal();
  feedback.scrollTop=0;
}
all('[data-feedback]').forEach(b=>b.onclick=openFeedback);
note.oninput=()=>{note.setCustomValidity('');result.textContent='Nothing is sent automatically.';};
function getNote(){
  const entry=note.value.trim();
  if(!entry){note.setCustomValidity('Please write a short note first.');note.reportValidity();return '';}
  return 'SafeNetwork · Garden stool test\n'+entry;
}
form.onsubmit=async e=>{
  e.preventDefault();const text=getNote();if(!text)return;
  try{
    await navigator.clipboard.writeText(text);
    result.textContent='Copied. Paste your note into a message to the person who invited you.';
  }catch{
    note.focus();note.select();result.textContent='Your note is selected. Choose Copy on your device, then paste it in a message.';
  }
  result.scrollIntoView({block:'nearest'});
};
if(navigator.share){
  $('#share').hidden=false;
  $('#share').onclick=async()=>{
    const text=getNote();if(!text)return;
    try{await navigator.share({title:'SafeNetwork feedback',text});result.textContent='Check your chosen app to confirm delivery.';}
    catch(err){result.textContent=err.name==='AbortError'?'Sharing canceled. Your note is still here.':'Use Copy note to share your note instead.';}
  };
}
$('#save').onclick=()=>{
  const text=getNote();if(!text)return;
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  a.download='SafeNetwork-feedback.txt';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  result.textContent='Look in your downloads for SafeNetwork-feedback.txt. You can send the file to the person who invited you.';
  result.scrollIntoView({block:'nearest'});
};
})();
