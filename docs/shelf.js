// The shelf is a real set of links. CSS supplies the covers, paper edges and spines.
(() => {
  const colors = {
    shiyi:['#142b49','#ffe5a7','拾忆','LEO'],
    playdraft:['#f56a4f','#261534','游稿','PLAYDRAFT'],
    yunfan:['#e7efe8','#164169','云帆','WORK'],
    draftline:['#ac291c','#fff3cb','理稿','DRAFTLINE'],
    traceeval:['#0b4149','#ffdb94','循迹','TRACEEVAL'],
    localize:['#ffd450','#2a221c','跨境工作台','LOCALIZE']
  };
  const blurbs={
    shiyi:'用语音找回上次的练习记录，接着没讲清楚的地方继续练。',
    playdraft:'从一句玩法开始，边试玩边改规则，做出自己的小游戏。',
    yunfan:'把上新计划拆成运营排期和产品验收项，标出需要确认的决定。',
    draftline:'从会议记录起草需求文档，对照原话找出冲突，补齐验收条件。',
    traceeval:'回看模拟任务中智能体的每次操作，找出未经授权的提交。',
    localize:'对照商品图和译文，核对规格，再按不同站点的尺寸导出。'
  };
  const pad=n=>String(n).padStart(2,'0');
  const website='https://bennyxpan.github.io/';
  const arrow='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg>';
  let last=0, straight=false;
  window.mountShelf=(root,projects)=>{
    const n=projects.length;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const select=s=>root.querySelector(s);
    root.innerHTML=`
      <div class="archive" tabindex="-1" role="region" aria-label="项目书架" aria-roledescription="轮播">
        <div class="s-head">
          <b>BENNYPAN</b><button class="s-index" aria-haspopup="dialog">目录</button>
          <span class="s-stamp" lang="en">ARCHIVE</span>
          <div class="s-toggle" role="group" aria-label="书架视图">
            <button lang="en" title="斜列封面" aria-label="Wave 斜列封面">Wave</button>
            <button lang="en" title="并排书脊" aria-label="Shelf 并排书脊">Shelf</button>
          </div>
          <button class="s-random" aria-label="随机选择项目"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 6h2c5 0 8 12 13 12h3m-4-4 4 4-4 4M3 18h2c2 0 3-1 5-4m3-5c2-2 3-3 5-3h3m-4-4 4 4-4 4"/></svg></button>
        </div>
        <div class="s-stage">
          ${projects.map((p,i)=>{
            const [c,ink,title,en]=colors[p.id];
            return `<a class="binding" href="${website}" style="--cloth:${c};--foil:${ink}" draggable="false" data-id="${p.id}" aria-label="${p.name}，打开个人网站">
              <span class="volume" aria-hidden="true">
                <span class="jacket"><img draggable="false" src="editions/${p.id}.svg" alt=""></span>
                <span class="backboard"><b>${title}</b>BP · ${pad(i+1)}</span>
                <span class="spine"><b>${title}</b> ${en} <i>${pad(i+1)}</i></span>
                <span class="fore-edge"></span><span class="page-top"></span><span class="page-base"></span>
              </span>
            </a>`;
          }).join('')}
        </div>
        <a class="s-tip" tabindex="-1" aria-hidden="true"><b></b><span>个人网站 ↗</span></a>
        <div class="s-rule" role="group" aria-label="选择项目">
          ${projects.map((p,i)=>`<button aria-label="选中${p.name}">${pad(i+1)}</button>`).join('')}
        </div>
        <div class="s-detail">
          <div aria-live="polite" aria-atomic="true"><div class="s-meta"></div><h1><a class="s-name"></a></h1></div>
          <p></p>
          <a class="s-site">个人网站 ↗</a><div class="s-move"><button aria-label="上一个项目">${arrow}</button><button aria-label="下一个项目">${arrow}</button></div>
        </div>
        <dialog aria-label="项目目录" class="s-dialog">
          <header>项目案例 <button aria-label="关闭目录">×</button></header>
          ${projects.map((p,i)=>`<a href="#project/${p.id}"><small>${pad(i+1)}</small>${p.name}<span>→</span></a>`).join('')}
        </dialog>
      </div>`;
    const scene=select('.archive'),stage=select('.s-stage'),books=Array.from(root.querySelectorAll('.binding'));
    const marks=root.querySelectorAll('.s-rule button'),modes=root.querySelectorAll('.s-toggle button');
    const tip=select('.s-tip'),title=select('.s-name'),dialog=select('dialog');
    const wrap=i=>((i%n)+n)%n;
    let pos=last,goal=last,grid=Number(straight),raf=0,then=0,drag=null,skipClick=false;
    let W,H,U,compact;
    function paint(){
      const wide=!compact;
      const unit=U, b=unit*1.39, normal=b/2;
      const rise=wide ? .56*unit : Math.max(.58*unit,66), mix=(from,to)=>from+(to-from)*grid;
      const spacing=Math.min(W/(n+2),b*.32);
      const span=(n-1)/2;
      let tagX,tagY;
      for(const [i,book] of books.entries()){
        // Keep one copy per project. Wrap distant books outside the focus area.
        const offset=wrap(i-pos+2.5)-2.5;
        const current=Math.max(0,1-Math.abs(offset));
        const relative=i-pos;
        const dx=(offset*1.33+.44-.36*current)*unit;
        const x=mix(dx,(i-span)*spacing+Math.sign(relative)*Math.min(Math.abs(relative),1)*spacing*.6);
        const y=mix(offset*.55*unit-rise,compact ? -33 : -unit*.22);
        const z=mix((-1.36*offset+.72*current)*unit,(current*.83-.48)*unit);
        const ry=mix(-42+current*11,90),rx=mix(10-current*3,0),rz=mix(20-current*4,0);
        const zoom=mix(1,compact ? .83 : 1.06);
        const edge=Math.min(1,(offset+2.5)*3,(3.5-offset)*3);
        const opacity=mix(Math.max(0,edge),1);
        book.style.opacity=String(opacity);
        book.style.pointerEvents=opacity<.2?"none":"";
        book.style.transform=`translate3d(${x}px,${y}px,${z}px) rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${zoom})`;
        if(i===last){
          tagX=W/2+x+mix(normal*1.50,normal*.18);
          tagY=H/2+y-mix(normal*1.35,normal*(compact ? 1.55 : 1.87)+52);
        }
      }
      const end=W-(compact ? 96 : 134);
      tip.style.left=Math.min(end,Math.max(16,tagX))+'px';
      tip.style.top=Math.max(62,tagY)+'px';
    }
    function measure(){
      W=scene.clientWidth;H=scene.clientHeight;
      compact=W<635;
      U=Math.min(W/(compact ? 3.96 : 7.86),compact ? Math.max(54,(H-223)/3.32) : H/5.45);
      stage.style.setProperty('--bw',(1.39*U)+'px');
      stage.style.perspective=U*10+'px';
      paint();
    }
    function frame(t){
      const dt=Math.min(55,(t-then)||16);then=t;
      const k=motion.matches?1:1-Math.exp(-dt*(drag?.moving ? .03 : .012));
      pos+=(goal-pos)*k;
      grid+=(Number(straight)-grid)*k;
      if(Math.abs(pos-goal)<.002&&Math.abs(grid-Number(straight))<.002){
        grid=Number(straight);pos=goal;raf=0;
      }else raf=requestAnimationFrame(frame);
      paint();
    }
    function run(){if(!raf){then=performance.now();raf=requestAnimationFrame(frame)}}
    function show(i){
      last=wrap(i);const p=projects[last];
      for(const [j,book] of books.entries()){
        book.toggleAttribute('data-current',j===last);
        book.tabIndex=j===last?0:-1;
        marks[j].setAttribute('aria-pressed',String(j===last));
      }
      title.href=tip.href=select('.s-site').href=website;
      title.textContent=p.name;
      title.setAttribute('aria-label',p.name+'，打开个人网站');
      select('.s-meta').innerHTML=`<b>${pad(last+1)} / ${pad(n)}</b>　${p.tag}　·　BENNYPAN`;
      select('.s-detail p').textContent=blurbs[p.id];
      select('.s-tip b').textContent=p.name;
    }
    function move(i){
      const focus=books.includes(document.activeElement);
      goal=wrap(i);
      if(!straight && Math.abs(goal-pos)>n/2)pos+=Math.sign(goal-pos)*n;
      show(goal);run();
      if(focus)books[last].focus({preventScroll:true});
    }
    function layout(s){
      straight=s;
      modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(s))));
      scene.classList.toggle('straight',s);
      run();
    }
    modes[0].onclick=()=>layout(false);modes[1].onclick=()=>layout(true);
    marks.forEach((m,i)=>m.onclick=()=>move(i));
    select('.s-index').onclick=()=>dialog.showModal();
    select('.s-dialog button').onclick=()=>dialog.close();
    dialog.onclick=e=>{
      const link=e.target.closest('a');
      if(link)last=projects.findIndex(p=>'#project/'+p.id===link.hash);
      if(e.target===dialog||link)dialog.close();
    };
    select('.s-random').onclick=()=>move(last+1+Math.floor(Math.random()*(n-1)));
    select('.s-move button:first-child').onclick=()=>move(last-1);
    select('.s-move button:last-child').onclick=()=>move(last+1);
    scene.onkeydown=e=>{
      if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
      if(e.key==='Enter'&&e.target===scene){e.preventDefault();title.click();return}
      const step={ArrowLeft:last-1,ArrowRight:last+1,Home:0,End:n-1}[e.key];
      if(step!==undefined){e.preventDefault();move(step)}
    };
    stage.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      skipClick=false;drag={x:e.clientX,y:e.clientY,start:last,id:e.pointerId,moving:false};
    };
    stage.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x;
      if(!drag.moving){
        if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.clientY-drag.y))return;
        drag.moving=true;skipClick=true;stage.setPointerCapture(e.pointerId);
      }
      goal=Math.min(n-1,Math.max(0,drag.start-dx/(U*(straight ? .55 : 1.2))));
      if(last!==Math.round(goal))show(Math.round(goal));
      run();
    };
    stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=()=>{
      if(drag?.moving)move(Math.round(goal));
      drag=null;
    };
    stage.onpointerleave=()=>{if(!drag?.moving)drag=null};
    books.forEach((book,i)=>{
      book.onclick=e=>{
        if(e.detail&&skipClick){e.preventDefault();skipClick=false;return}
        if(i!==last&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();move(i)}
      };
    });
    show(last);layout(straight);measure();
    const resize=new ResizeObserver(measure);resize.observe(scene);
    return ()=>{resize.disconnect();cancelAnimationFrame(raf)};
  };
})();
