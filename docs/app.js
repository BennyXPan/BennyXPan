'use strict';
const $ = id => document.getElementById(id);
const git = 'https://github.com/BennyXPan';
const {projects, tools, notes} = portfolio;
const routes = [
  ['about','ABOUT','个人介绍','M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2'],
  ['product','PRODUCT','作品档案','M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z'],
  ['skills','SKILLS','技能包','M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18'],
  ['tools','TOOLS','在线工具','M4 3h6v7H3V3zM15 3h6v7h-7V3zM4 14h6v7H3v-7zM15 14h6v7h-7v-7z'],
  ['notes','NOTES','文章','M5 2h10l4 4v16H5zM14 2v5h5M9 12h6M9 16h5']
];
const link=(href,txt,cls='btn')=>'<a href="'+href+'" class="'+cls+'">'+txt+'</a>';
const topLine=(label,title,desc='')=>'<div class="kicker">'+label+'</div><h1>'+title+'</h1>'+(desc?'<p>'+desc+'</p>':'');
$('menu').innerHTML=routes.map(([id,name,cn,d])=>
 '<a id="nav-'+id+'" href="#'+id+'" aria-label="'+name+' · '+cn+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>'+name+'</a>').join('');
const main=$('main');
let bootTimer;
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
 const commands=['BennyPan OS v1.0.0 — Clear Light','加载作品索引 portfolio.app','挂载 /products   拾忆 · 游稿 · 云帆 Work','挂载 /tools   理稿 · 循迹 · 跨境工作台','载入 /kit   06 skills · 03 tools','<b>BennyPan@studio ~ %</b> whoami','潘新宙 · AI Product Manager','<b>BennyPan@studio ~ %</b> cat focus.md','语音记忆 × 创作工具 × 智能体评测','<b>BennyPan@studio ~ %</b> open bennypan.os'];
 $('lines').innerHTML=commands.map((line,i)=>'<div class="row '+(!i?'start':i===8?'gold':'')+'" style="--delay:'+i*235+'ms">'+(i>0&&i<5?'[ <strong class="green">OK</strong> ] ':'')+line+'</div>').join('');
 bootTimer=setTimeout(enter,matchMedia('(prefers-reduced-motion:reduce)').matches?0:3100);
}
function about(){
 const pairs=[
 ['一段面试回答','下一次练习','上次的回答里有“准确率提高了”，却没有给出对照数据。拾忆把这个缺口留给下一次练习。',0],
 ['一份上新说明','两份岗位清单','优惠券还在审批。运营需要无券预案，产品要补齐领取失败时的验收条件。云帆把同一份材料分别交给两个岗位。',2],
 ['一次工具调用','一条授权边界','“先帮我看看”只授权了查询。循迹把用户原话和工具调用放在一起，让越权提交的那一步看得见。',4]];
 main.innerHTML='<div class="pad about"><section><div class="kicker">HELLO, I\'M BENNYPAN</div><h1>潘新宙</h1><div class="role">AI Product Manager</div><div class="lead">让 AI 记得上次的对话，<br>也知道何时该停下来问你。</div><p>我做语音记忆、游戏创作和办公协作产品，也为需求评审和智能体测试写工具。</p><div class="actions">'+link('#product','查看产品案例 →','primary')+link('#skills','浏览技能')+link('#tools','使用工具')+'</div></section><section class="flows"><div class="kicker">PRODUCT DECISIONS · 选择一个场景</div>'+pairs.map(([a,b],i)=>'<button type="button" class="flow" aria-controls="explain"><span><small>INPUT 0'+(i+1)+'</small>'+a+'</span><i>→</i><span><small>OUTPUT 0'+(i+1)+'</small>'+b+'</span></button>').join('')+'<p id="explain" aria-live="polite"></p></section></div>';
 const buttons=main.querySelectorAll('.flow');
 const select=i=>{buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));const p=projects[pairs[i][3]];$('explain').innerHTML=pairs[i][2]+link('#project/'+p.id,'查看'+p.name+' →','')};
 buttons.forEach((b,i)=>b.onclick=()=>select(i));select(0);
}
function showCase(p){
 const next=projects[(projects.indexOf(p)+1)%projects.length];
 const intro=topLine('PROJECT '+p.num+' / 06 · '+p.tag,p.name,p.desc);
 main.innerHTML='<div class="pad case"><section>'+intro+'<figure><button class="shot" aria-label="查看'+p.name+'完整界面"><img src="'+p.img+'" alt="'+p.name+' · '+p.kind+'演示界面"></button><figcaption>'+p.limit+'</figcaption></figure></section>'+
 '<section class="journey"><div class="kicker">CASE STUDY</div><h2>'+p.question+'</h2><p>'+p.why+'</p>'+p.steps.map(([t,v],i)=>'<h3><b>0'+(i+1)+'</b>'+t+'</h3><p>'+v+'</p>').join('')+
 '<div class="actions">'+(p.demo?link(p.demo,'在线体验 ↗','primary'):'')+link('#skill/'+p.skill,p.sname+' Skill',p.demo?'btn':'primary')+link('#project/'+next.id,next.name+' →')+'</div></section></div>'+
 '<dialog aria-label="产品界面"><button type="button" autofocus>关闭 ×</button><img src="'+p.img+'" alt="'+p.name+'完整演示界面"></dialog>';
 const dialog=main.querySelector('dialog');main.querySelector('.shot').onclick=()=>dialog.showModal();dialog.onclick=()=>dialog.close();
}
const skillPage=p=>git+'/BennyXPan/blob/main/docs/skills/'+p.skill+'/SKILL.md';
const zip=p=>'<a class="btn" href="skills/'+p.skill+'.zip" download aria-label="下载'+p.sname+'技能包">下载 ZIP ↓</a>';
function skills(p){
 const list=p?[p]:projects;
 main.innerHTML='<div class="pad">'+topLine('BENNYPAN · SKILLS',p?p.sname:'技能库',p?p.intro:'点击技能名称查看用法和示例。每个压缩包都含有独立的 SKILL.md 与配置文件。')+
 (p?'<section class="prose" id="read"></section>':'<div class="grid">'+list.map(p=>'<section class="tile"><div class="kicker">'+p.name+'</div><h2>'+link('#skill/'+p.skill,p.sname+' →','')+'</h2><p>'+p.intro+'</p><div class="actions">'+link(skillPage(p),'查看源文件 ↗')+zip(p)+'</div></section>').join('')+'</div>')+
 (p?'<div class="actions">'+zip(p)+link(skillPage(p),'查看源文件 ↗')+link('#project/'+p.id,'关联项目 · '+p.name)+'</div>':'')+'</div>';
 if(p){
  const read=$('read');
  const s=skillDocs[p.skill].replace(/^---[\s\S]*?\n---/,'').trim();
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
}
function calculator(t){
 main.innerHTML='<section class="pad">'+topLine('BENNYPAN · TOOLKIT',t.title,'计算只在当前浏览器中进行。输入内容不会上传，离开本页即清空。')+
 '<nav class="toolbar" aria-label="选择计算工具">'+tools.map(x=>'<a class="pick" '+(x===t?'aria-current="page" style="background:#305edd;color:white"':'')+' href="#tool/'+x.id+'">'+x.title+'</a>').join('')+'</nav>'+
 '<div class="editor"><form>'+t.fields.map((v,i)=>'<label>'+v+'<textarea rows="'+(t.fields.length>1?3:6)+'" maxlength="12000" autocomplete="off" spellcheck="false" placeholder="粘贴文字或载入示例"></textarea></label>').join('')+
 '<p>'+t.hint+'</p><div class="actions"><button type="submit" class="primary">'+t.action+'</button><button type="button" class="btn" id="sample">载入示例</button><button type="button" class="btn" id="clear">清空</button></div></form><section class="output" aria-live="polite"><h2 id="result"></h2><div id="answers"></div></section></div></section>';
 const fields=[...main.querySelectorAll('textarea')];
 function compute(){const r=BennyKit[t.id](...fields.map(el=>el.value));$('result').textContent=r.error?'请检查输入':r.title;$('answers').replaceChildren();for(const l of r.error?[r.error]:r.lines){const row=document.createElement('p');row.textContent=l;$('answers').append(row)}}
 $('sample').onclick=()=>{fields.forEach((f,i)=>{f.value=t.examples[i]});compute()};
 $('clear').onclick=()=>{fields.forEach(f=>f.value='');$('result').textContent='等待输入';$('answers').replaceChildren();fields[0].focus()};
 fields.forEach(f=>f.oninput=()=>{$('answers').replaceChildren();$('result').textContent='输入已更新，请重新计算'});
 main.querySelector('form').onsubmit=e=>{e.preventDefault();compute()};
 $('sample').click()
}
function articles(n){
 if(n)main.innerHTML='<article class="pad prose">'+topLine('ASK BENNY · '+n.kind,n.title)+n.body+'<div class="actions">'+link('#notes','← 返回文章')+'</div></article>';
 else main.innerHTML='<section class="pad notes">'+topLine('WRITING · 03','Ask Benny')+notes.map(n=>'<a href="#note/'+n.id+'" class="note"><div><div class="kicker">'+n.kind+'</div><h2>'+n.title+'</h2></div><span>→</span></a>').join('')+'</section>';
}
function render(){
 clearTimeout(bootTimer);const [r,id]=location.hash.slice(1).split('/');
 if(r==='boot'){boot();return}
 const p=projects.find(o=>o.id===id),t=tools.find(o=>o.id===id),s=projects.find(o=>o.skill===id),n=notes.find(o=>o.id===id);
 const active=({project:p?'product':null,tool:t?'tools':null,skill:s?'skills':null,note:n?'notes':null})[r]||r;
 const tab=routes.find(a=>a[0]===active)||routes[0];
 $('boot').hidden=true;$('desktop').hidden=false;
 for(const [name] of routes){const a=$('nav-'+name);if(name===tab[0])a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 const detail=tab[0]!==r&&tab[0]!=='about';
 $('section').textContent=tab[1];$('cmd').textContent='portfolio/'+tab[0];$('path').textContent='~/'+$('cmd').textContent;
 $('context').href=detail?'#'+tab[0]:tab[0]==='product'?'#about':'#product';
 $('context').textContent=detail?'← '+tab[2]:tab[0]==='product'?'← 首页':'作品档案 →';
 document.title=(p?.name||s?.sname||n?.title||t?.title||tab[2])+' · BennyPan OS';
 if(tab[0]==='product'){
  if(p)showCase(p);
  else{main.innerHTML='<div id="shelf"></div>';window.mountShelf($('shelf'),projects)}
 } else if(tab[0]==='skills')skills(s);
 else if(tab[0]==='tools')calculator(t||tools[0]);
 else if(tab[0]==='notes')articles(n);
 else about();
 (main.querySelector('#shelf .vhs-cover')||main).focus({preventScroll:true});window.scrollTo(0,0)
}
document.querySelector('.skip').onclick=e=>{e.preventDefault();if($('boot').hidden)main.focus();else enter()};
window.addEventListener('hashchange',render);render();
