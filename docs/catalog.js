(() => {
  'use strict';

  // Drawings are decorative. Names, descriptions and examples stay selectable.
  const strokes = {
    'review-prd-evidence': 'M14 3H5v18h14V8l-5-5Zm0 0v5h5M8.5 11h6M8.5 15.5l2.4 2.3 4.5-4.6',
    'check-listing-specs': 'M3 7l9-4.5L21 7v10l-9 4.5L3 17V7Zm0 0 9 4.5L21 7m-9 4.5v10M7.5 4.8l9 4.5v3.5',
    'plan-approval-reply': 'M18 4H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h2v3l5-3h5a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3ZM8 11l2.5 2.5 5-5',
    'trace-review': 'M12 2.5 4 5.8v5c0 5.6 4.2 9 8 10.7 3.8-1.7 8-5.1 8-10.7v-5L12 2.5ZM12 8v4m0 3.5h.01',
    'playtest-rules': 'M8 5.5h8c3.5 0 4.3 3 5 7l.6 3.7c.5 3.2-2.2 4.4-4.4 2.1L15 16H9l-2.2 2.3c-2.2 2.3-5 1.1-4.4-2.1L3 12.5c.7-4 1.5-7 5-7ZM6 11h4M8 9v4m7-1h.1M18 10h.1',
    'memory-recap': 'M3 10a9 9 0 1 1 2 8M3 4.5V10h5.5M12 7v5l3 2',
    download: 'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
    copy: 'M10 8h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM4 15V5a2 2 0 0 1 2-2h9',
    next: 'M9 5l7 7-7 7',
    previous: 'M15 5l-7 7 7 7',
    external: 'M5 19 18 6M6 6h12v12'
  };

  function add(parent, tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    parent.append(el);
    return el;
  }

  function link(parent, cls, href, name) {
    const a = add(parent, 'a', cls, name);
    a.href = href;
    return a;
  }

  function icon(parent, key) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    const path = document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',strokes[key]);
    svg.append(path);
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.classList.add('bp-glyph');
    parent.append(svg);
  }

  function download(parent, item) {
    const a = link(parent,'download','skills/' + item.id + '.zip');
    a.download = '';
    a.setAttribute('aria-label','下载 ZIP · ' + item.title + '技能包');
    icon(a, 'download');
    a.append('下载 ZIP');
  }

  function page(main, cls, title, intro, detail = false) {
    main.replaceChildren();
    const root = add(main, detail ? 'article' : 'section', 'bp-lib ' + cls);
    const header = add(root,'header','bp-heading');
    const name = add(header,'div');
    add(name,'h1','',title);
    add(name,'p','',intro);
    return {root, header};
  }

  function listSkills(main, library) {
    const {root} = page(main,'catalog bp-skills','Codex 技能','点开技能查看使用示例，或下载 ZIP，在自己的项目里使用。');
    const list = add(root,'div','skill-list');
    for (const item of library) {
      const row = add(list,'div','skill-row');
      const a = link(row,'skill-link','#skill/' + item.id);
      icon(a,item.id);
      const heading = add(a,'h2','',item.title);
      icon(heading,'next');
      add(a,'p','',item.intro);
      download(row,item);
    }
  }

  // Only interpret the small Markdown subset used in the packaged answers.
  function renderAnswer(read, answer) {
    let table, list, columns;
    const write = (el, line) => {
      line.split('**').forEach((part,i) => {
        if (i % 2) add(el,'strong','',part);
        else el.append(part);
      });
    };
    for (let row of answer.split('\n')) {
      row = row.trim();
      if (!row || row.startsWith('# ')) continue;
      if (row.startsWith('|')) {
        list = null;
        const cells = row.slice(1,-1).split('|').map(x=>x.trim());
        if (cells.every(x=>/^[-:]+$/.test(x))) continue;
        const first = !table;
        if (first) {
          table = add(read,'table');
          columns = cells;
        }
        const tr = first ? table.createTHead().insertRow() :
          (table.tBodies[0] || table.createTBody()).insertRow();
        cells.forEach((v,i) => {
          const cell = add(tr, first ? 'th' : 'td');
          if (first) cell.scope = 'col';
          else cell.dataset.label = columns[i];
          write(cell, v);
        });
        continue;
      }
      table = null;
      if (row.startsWith('- ')) {
        list ||= add(read,'ul');
        write(add(list,'li'),row.slice(2));
        continue;
      }
      list = null;
      const tag = row.startsWith('## ') ? 'h3' : row.startsWith('### ') ? 'h4' : 'p';
      write(add(read,tag),row.replace(/^#{2,3} /,''));
    }
  }

  window.showLibrary = function showLibrary(main, library, s, skillDocs) {
    if (!s) return listSkills(main, library);
    const {root,header} = page(main,'instructions',s.title,s.intro,true);
    const actions = add(header,'div','bp-links');
    download(actions,s);
    const rules = link(actions,'bp-rules','https://github.com/BennyXPan/BennyXPan/blob/main/docs/skills/' + s.id + '/SKILL.md','查看完整规则');
    icon(rules,'external');
    const layout = add(root,'div','bp-panes');
    const left = add(layout,'section','bp-setup');
    add(left,'h2','','在 Codex 中使用');
    const install = add(left,'p','','解压 ZIP，把 ');
    add(install,'code','',s.id);
    install.append(' 文件夹放进项目根目录下的 ');
    add(install,'code','','.agents/skills/');
    install.append('。用 Codex 打开这个项目，将下方示例换成自己的材料。');

    const sample = add(left,'section','bp-example');
    const head = add(sample,'header');
    add(head,'h3','','示例指令');
    const copy = add(head,'button');
    copy.id = 'copy';
    copy.type = 'button';
    icon(copy,'copy');
    copy.append('复制指令');
    const [input,answer] = skillDocs[s.id].split('## 示例')[1].split('**输出**');
    const prompt = s.prompt + '\n\n' + input.replace('**输入**','').trim().replace(/^> /gm,'');
    const text = add(sample,'p','',prompt);
    text.id = 'prompt';
    const status = add(sample,'p');
    status.id = 'copied';
    status.setAttribute('role','status');
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(prompt);
        status.textContent = '已复制，可以粘贴到 Codex 了。';
      } catch {
        if (!text.isConnected) return;
        const selection = window.getSelection();
        selection?.selectAllChildren(text);
        status.textContent = selection?.toString() ? '已选中示例，请手动复制。' : '请选中上方示例，手动复制。';
      }
    };
    const right = add(layout,'section','bp-reply');
    add(right,'h2','','参考回答');
    const read = add(right,'div');
    read.id = 'read';
    renderAnswer(read,answer);
    const back = link(root,'bp-return','#skills');
    icon(back,'previous');
    back.append('所有技能');
  };

  window.showTools = function showTools(main, tools) {
    const {root} = page(main,'catalog bp-tools','在线工具','无需安装。数据只在当前浏览器中处理，离开工具页后清空。');
    const list = add(root,'div','tool-list');
    for (const t of tools) {
      const a = link(list,'tool-link','#tool/' + t.id);
      const heading = add(a,'h2','',t.title);
      add(a,'p','',t.intro);
      const preview = add(a,'div','bp-preview');
      const chart = add(preview,'div','bp-chart bp-' + t.id);
      chart.setAttribute('aria-hidden','true');
      // The scope bars show the actual ratios from the supplied sample.
      if (t.id === 'scope') {
        const days = t.examples.map(row => Number(row[1]));
        const max = Math.max(...days);
        days.forEach(n => add(chart,'i').style.height = (100*n/max) + '%');
      } else if (t.id === 'specs') {
        add(chart,'i');
        add(chart,'i');
      }
      add(preview,'span','','示例 · ' + t.preview[0]);
      add(preview,'strong','',t.preview[1]);
      const open = add(a,'div','bp-open','打开工具');
      open.setAttribute('aria-hidden','true');
      icon(open,'next');
    }
  };
})();
