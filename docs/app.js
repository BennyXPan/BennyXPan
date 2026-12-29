'use strict';
const $ = id => document.getElementById(id);
const git = 'https://github.com/BennyXPan';
const {projects, skills:library, tools, notes} = portfolio;
const routes = [
  ['about','ABOUT','个人介绍','M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2'],
  ['product','PROJECTS','项目书架','M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z'],
  ['skills','SKILLS','全部技能','M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18'],
  ['tools','TOOLS','在线工具','M4 3h6v7H3V3zM15 3h6v7h-7V3zM4 14h6v7H3v-7zM15 14h6v7h-7v-7z'],
  ['notes','NOTES','文章','M5 2h10l4 4v16H5zM14 2v5h5M9 12h6M9 16h5']
];
const link=(href,txt,cls='btn')=>'<a href="'+href+'" class="'+cls+'">'+txt+'</a>';
const topLine=(label,title,desc='')=>'<div class="kicker">'+label+'</div><h1>'+title+'</h1>'+(desc?'<p>'+desc+'</p>':'');
$('menu').innerHTML=routes.map(([id,name,cn,d])=>
 '<a id="nav-'+id+'" href="#'+id+'" aria-label="'+name+' · '+cn+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>'+name+'</a>').join('');
const main=$('main');
let bootTimer, clearShelf;
function enter(){
 if($('boot').hidden)return;
 clearTimeout(bootTimer);
 location.replace('#about');
}
$('boot').addEventListener('click',e=>{if(!e.target.closest('a'))enter()});
document.addEventListener('keydown',e=>{
 if(!$('boot').hidden&&['Enter',' '].includes(e.key)&&!e.target.closest('a')){e.preventDefault();enter()}
});
function boot(){
 $('boot').hidden=false;
 $('desktop').hidden=true;
 const commands=['BennyPan OS v1.0.0 — Clear Light','加载作品索引 portfolio.app','挂载 /work/01   拾忆 · 游稿 · 云帆 Work','挂载 /work/02   理稿 · 循迹 · 跨境工作台','载入 /kit   06 skills · 03 tools','<b>BennyPan@studio ~ %</b> whoami','潘新宙 · AI Product Manager','<b>BennyPan@studio ~ %</b> cat focus.md','语音记忆 × 创作工具 × 智能体评测','<b>BennyPan@studio ~ %</b> open portfolio'];
 $('lines').innerHTML=commands.map((line,i)=>'<div class="row '+(!i?'start':i===8?'gold':'')+'" style="--delay:'+i*235+'ms">'+(i>0&&i<5?'[ <strong class="green">OK</strong> ] ':'')+line+'</div>').join('');
 bootTimer=setTimeout(enter,matchMedia('(prefers-reduced-motion:reduce)').matches?0:3100);
}
function about(){
 main.innerHTML=`<div class="pad about">
   <header>
     <div class="kicker">Hello, I'm BennyPan</div>
     <h1>潘新宙</h1>
     <div class="role" lang="en">AI Product Manager</div>
     <svg class="signal" viewBox="0 -26 340 157" fill="none" aria-hidden="true">
       ${Array.from({length:25},(_,i)=>`<path d="M1 54 C70 54 65 ${-74+i*6} 155 ${44+i*.8} S263 ${18+i*7} 339 38" stroke="currentColor" stroke-width=".85" opacity="${0.28+i*.023}"/>`).join('')}
     </svg>
     <div class="actions">${link('#product','浏览项目 →','primary')}${link('#notes','读 Ask Benny')}</div>
   </header>
   <section class="bio">
     <h2>我专注于 AI 智能体和创作工具。</h2>
     <p>做产品时，我先判断哪些任务值得交给 AI，再明确它可以做哪些决定，什么时候需要停下来请人确认。</p>
     <p>我会用同一组任务比较不同方案，既看完成率，也看出错的代价。判断产品到底省了多少时间时，我会把用户核对和返工的时间也算进去。</p>
     <p>我也在公众号 Ask Benny 写文章，用日常生活里的例子讲 AI 是怎么工作的。</p>
   </section>
 </div>`;
}
function showCase(p){
 const next=projects[(projects.indexOf(p)+1)%projects.length];
 const intro=topLine(p.num+' / 06　'+p.tag,p.name,p.desc);
 main.innerHTML='<div class="pad case"><section>'+intro+'<figure><button class="shot" aria-label="查看'+p.name+'完整界面"><img src="'+p.img+'" alt="'+p.name+' · '+p.kind+'演示界面"></button><figcaption>'+p.limit+'</figcaption></figure></section>'+
 '<section class="journey"><div class="kicker">产品思路</div><h2>'+p.question+'</h2><p>'+p.why+'</p>'+p.steps.map(([t,v],i)=>'<h3><b>0'+(i+1)+'</b>'+t+'</h3><p>'+v+'</p>').join('')+
 '<div class="actions">'+(p.demo?link(p.demo,'在线体验 ↗','primary'):'')+link('#skill/'+p.skill,library.find(s=>s.id===p.skill).title+' Skill',p.demo?'btn':'primary')+link('#project/'+next.id,next.name+' →')+'</div></section></div>'+
 '<dialog aria-label="产品界面"><button type="button" autofocus>关闭 ×</button><img src="'+p.img+'" alt="'+p.name+'完整演示界面"></dialog>';
 const dialog=main.querySelector('dialog');main.querySelector('.shot').onclick=()=>dialog.showModal();dialog.onclick=()=>dialog.close();
}
function articles(n){
 if(n)main.innerHTML='<article class="pad prose">'+topLine('ASK BENNY · '+n.kind,n.title)+n.body+'<div class="actions">'+link('#notes','← 返回文章')+'</div></article>';
 else main.innerHTML='<section class="pad notes">'+topLine('公众号文章','Ask Benny')+notes.map(n=>'<a href="#note/'+n.id+'" class="note"><div><div class="kicker">'+n.kind+'</div><h2>'+n.title+'</h2></div><span>→</span></a>').join('')+'</section>';
}
function render(){
 clearShelf?.();clearShelf=null;
 clearTimeout(bootTimer);const [r,id]=location.hash.slice(1).split('/');
 if(r==='boot'){boot();return}
 const p=projects.find(o=>o.id===id),t=tools.find(o=>o.id===id),s=library.find(o=>o.id===id),n=notes.find(o=>o.id===id);
 const active=({project:p?'product':null,tool:t?'tools':null,skill:s?'skills':null,note:n?'notes':null})[r]||r;
 const tab=routes.find(a=>a[0]===active)||routes[0];
 $('boot').hidden=true;$('desktop').hidden=false;
 for(const [name] of routes){const a=$('nav-'+name);if(name===tab[0])a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 const detail=tab[0]!==r&&tab[0]!=='about';
 $('section').textContent=tab[1];$('cmd').textContent='portfolio/'+tab[0];$('path').textContent='~/'+$('cmd').textContent;
 $('context').href=detail?'#'+tab[0]:tab[0]==='about'?'https://bennyxpan.github.io/':'#about';
 $('context').textContent=detail?'← '+tab[2]:tab[0]==='about'?'个人网站 ↗':'← 首页';
 document.title=(p?.name||s?.title||n?.title||t?.title||tab[2])+' · BennyPan OS';
 if(tab[0]==='product'){
  if(p)showCase(p);
  else{main.innerHTML='<div id="shelf"></div>';clearShelf=window.mountShelf($('shelf'),projects)}
 } else if(tab[0]==='skills')window.showLibrary(main,library,s,skillDocs);
 else if(tab[0]==='tools')t?window.renderTool(main,t):window.showTools(main,tools);
 else if(tab[0]==='notes')articles(n);
 else about();
 (main.querySelector('#shelf .archive')||main).focus({preventScroll:true});window.scrollTo(0,0)
}
document.querySelector('.skip').onclick=e=>{e.preventDefault();if($('boot').hidden)main.focus();else enter()};
window.addEventListener('hashchange',render);render();
