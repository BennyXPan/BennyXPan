'use strict';
const $ = id => document.getElementById(id);
const git = 'https://github.com/BennyXPan';
const {projects, skills:library, tools, notes} = portfolio;
const routes = [
  ['about','ABOUT','个人介绍','M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2'],
  ['product','PRODUCT','作品档案','M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z'],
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
 const commands=['BennyPan OS v1.0.0 — Clear Light','加载作品索引 portfolio.app','挂载 /work/01   拾忆 · 游稿 · 云帆 Work','挂载 /work/02   理稿 · 循迹 · 跨境工作台','载入 /kit   06 skills · 03 tools','<b>BennyPan@studio ~ %</b> whoami','潘新宙 · AI Product Manager','<b>BennyPan@studio ~ %</b> cat focus.md','语音记忆 × 创作工具 × 智能体评测','<b>BennyPan@studio ~ %</b> open bennypan.os'];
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
     <div class="actions">${link('#product','浏览我的项目 →','primary')}${link('#notes','读 Ask Benny')}</div>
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
 const intro=topLine('PROJECT '+p.num+' / 06 · '+p.tag,p.name,p.desc);
 main.innerHTML='<div class="pad case"><section>'+intro+'<figure><button class="shot" aria-label="查看'+p.name+'完整界面"><img src="'+p.img+'" alt="'+p.name+' · '+p.kind+'演示界面"></button><figcaption>'+p.limit+'</figcaption></figure></section>'+
 '<section class="journey"><div class="kicker">CASE STUDY</div><h2>'+p.question+'</h2><p>'+p.why+'</p>'+p.steps.map(([t,v],i)=>'<h3><b>0'+(i+1)+'</b>'+t+'</h3><p>'+v+'</p>').join('')+
 '<div class="actions">'+(p.demo?link(p.demo,'在线体验 ↗','primary'):'')+link('#skill/'+p.skill,library.find(s=>s.id===p.skill).title+' Skill',p.demo?'btn':'primary')+link('#project/'+next.id,next.name+' →')+'</div></section></div>'+
 '<dialog aria-label="产品界面"><button type="button" autofocus>关闭 ×</button><img src="'+p.img+'" alt="'+p.name+'完整演示界面"></dialog>';
 const dialog=main.querySelector('dialog');main.querySelector('.shot').onclick=()=>dialog.showModal();dialog.onclick=()=>dialog.close();
}
const skillPage=s=>git+'/BennyXPan/blob/main/docs/skills/'+s.id+'/SKILL.md';
const zip=s=>`<a class="btn download" href="skills/${s.id}.zip" download aria-label="下载${s.title}技能包">下载 ZIP ↓</a>`;
function skills(s){
 if(!s){
   main.innerHTML=`<section class="pad catalog">
     ${topLine('SKILLS','Codex 技能','我把常用的工作步骤整理成了六个技能。点开名称可以看示例和安装方法。')}
     <div class="skill-list">${library.map(item=>`
       <div class="skill-row">
         <a class="skill-link" href="#skill/${item.id}">
           <h2>${item.title} <span aria-hidden="true">→</span></h2><p>${item.intro}</p>
         </a>
         ${zip(item)}
       </div>`).join('')}
     </div>
   </section>`;
   return;
 }
 const [input,answer]=skillDocs[s.id].split('## 示例')[1].split('**输出**');
 const prompt=s.prompt+'\n\n'+input.replace('**输入**','').trim().replace(/^> /gm,'');
 main.innerHTML=`<article class="pad instructions">
   ${topLine('CODEX SKILL',s.title,s.intro)}
   <div class="actions">${zip(s)}${link(skillPage(s),'查看完整规则 ↗')}</div>
   <h2>在 Codex 中使用</h2>
   <p>解压 ZIP，把 <code>${s.id}</code> 文件夹放进项目根目录的 <code>.agents/skills/</code> 里。在这个项目中打开 Codex，试试下方指令，也可以把示例材料换成自己的。</p>
   <section class="example"><header><h2>示例指令</h2><button class="btn" id="copy" type="button">复制指令</button></header>
   <p id="prompt"></p><span role="status" id="copied"></span></section>
   <h2>参考回答</h2><div class="prose" id="read"></div>
   <div class="actions">${link('#skills','← 所有技能')}</div>
 </article>`;
 $('prompt').textContent=prompt;
 $('copy').onclick=async()=>{
   const status=$('copied');
   try { await navigator.clipboard.writeText(prompt);status.textContent='已复制，可以粘贴到 Codex 了。' }
   catch {window.getSelection().selectAllChildren($('prompt'));status.textContent='已选中示例，请手动复制。'}
 };
 renderAnswer(answer);
}
function renderAnswer(s){
  const read=$('read');
  let table,list,columns;
  function write(el,v){
   for(const [i,x] of v.split('**').entries()){
    if(i%2){const strong=document.createElement('strong');strong.textContent=x;el.append(strong)}
    else el.append(x)
   }
  }
  for (let line of s.split('\n')){
   line=line.trim();if(!line||line.startsWith('# '))continue;
   if(line[0]==='|'){
    const cells=line.slice(1,-1).split('|').map(x=>x.trim());
    if(cells.every(x=>/^[-:]+$/.test(x)))continue;
    const first=!table;
    if(first){table=document.createElement('table');read.append(table);columns=cells}
    const row=table.insertRow();
    for(const [i,v] of cells.entries()){
     const cell=document.createElement(first?'th':'td');cell.dataset.label=columns[i];write(cell,v);row.append(cell)
    }
    continue
   }
   table=null;
   if(line.startsWith('- ')){
    if(!list){list=document.createElement('ul');read.append(list)}
    const li=document.createElement('li');write(li,line.slice(2));list.append(li);continue
   }
   list=null;
   const item=document.createElement(line.startsWith('## ')?'h2':line.startsWith('### ')?'h3':'p');
   write(item,line.replace(/^#{2,3} /,''));read.append(item)
  }
}
const icons={
 scope:'M4 3h16v18H4zM8 7h8M8 12h1m3 0h.1M16 12h.1M8 16h1m3 0h.1M16 16h.1',
 specs:'M3 6h17l-3-3m3 3-3 3M21 18H4l3 3m-3-3 3-3M8 12h8',
 evals:'M2 13l4 4L16 7M11 17l2 2 9-10'
};
function toolIndex(){
 main.innerHTML=`<section class="pad catalog">
  ${topLine('TOOLS','在线工具','打开就能用，无需安装。数据只在浏览器里处理，离开工具页后清空。')}
  <div class="tool-list">${tools.map(t=>`
    <a class="tool-link" href="#tool/${t.id}">
     <svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[t.id]}"/></svg>
     <div><h2>${t.title}</h2><p>${t.intro}</p>
     <div class="preview"><span>示例</span> ${t.preview[0]} <b>→</b> ${t.preview[1]}</div></div>
     <span class="try">打开 <b>→</b></span>
    </a>`).join('')}
  </div>
 </section>`;
}
function articles(n){
 if(n)main.innerHTML='<article class="pad prose">'+topLine('ASK BENNY · '+n.kind,n.title)+n.body+'<div class="actions">'+link('#notes','← 返回文章')+'</div></article>';
 else main.innerHTML='<section class="pad notes">'+topLine('WRITING · 03','Ask Benny')+notes.map(n=>'<a href="#note/'+n.id+'" class="note"><div><div class="kicker">'+n.kind+'</div><h2>'+n.title+'</h2></div><span>→</span></a>').join('')+'</section>';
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
 $('context').href=detail?'#'+tab[0]:tab[0]==='about'?'#product':'#about';
 $('context').textContent=detail?'← '+tab[2]:tab[0]==='about'?'作品档案 →':'← 首页';
 document.title=(p?.name||s?.title||n?.title||t?.title||tab[2])+' · BennyPan OS';
 if(tab[0]==='product'){
  if(p)showCase(p);
  else{main.innerHTML='<div id="shelf"></div>';clearShelf=window.mountShelf($('shelf'),projects)}
 } else if(tab[0]==='skills')skills(s);
 else if(tab[0]==='tools')t?window.renderTool(main,t):toolIndex();
 else if(tab[0]==='notes')articles(n);
 else about();
 (main.querySelector('#shelf .archive')||main).focus({preventScroll:true});window.scrollTo(0,0)
}
document.querySelector('.skip').onclick=e=>{e.preventDefault();if($('boot').hidden)main.focus();else enter()};
window.addEventListener('hashchange',render);render();
