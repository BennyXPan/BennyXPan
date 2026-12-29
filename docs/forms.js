// Accessible form views for the three local BennyKit calculators.
(() => {
  'use strict';

  const make = (parent, tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    if (tag === 'button') el.type = 'button';
    parent.append(el);
    return el;
  };
  const norm = value => value.normalize('NFKC').trim();
  const limit = 12000;
  const prompt = {
    scope: ['任务清单', '输入一项任务，或先载入示例。计算后可查看总人天和各优先级的工作量。'],
    specs: ['两份文字', '填好原稿与成图文字后，可查看匹配、缺失和额外出现的规格。'],
    evals: ['测试记录', '录入已有的测试记录，即可查看通过率、失败原因和待确认的用例。']
  };

  window.renderTool = function renderTool(main, t) {
    const specs = t.id === 'specs';
    const scope = t.id === 'scope';
    const choices = scope ? ['P0','P1','P2'] : ['通过','失败','待定'];
    const choiceIndex = scope ? 2 : 1;
    const examples = specs ? [t.examples] : t.examples;
    const [title, initial] = prompt[t.id];
    const label = scope ? '任务' : '用例';
    let nextId = 0;
    let rows = [];
    let restore = null;
    let calculated = false;

    main.replaceChildren();
    const root = make(main, 'section', 'pad tool-form');
    make(root, 'div', 'kicker', 'BENNYPAN · TOOLS');
    make(root, 'h1', '', t.title);
    make(root, 'p', 'tf-intro', t.intro);
    const grid = make(root, 'div', 'tf-layout');
    const form = make(grid, 'form', 'tf-fill');
    form.noValidate = true;
    form.autocomplete = 'off';
    form.setAttribute('aria-label', t.title);
    const head = make(form, 'div', 'tf-head');
    make(head, 'h2', '', title);
    const sample = make(head, 'button', 'btn', '载入示例');
    sample.id = 'load-example';
    const tip = make(form, 'p', 'tf-hint', t.hint);
    tip.id = 'tool-hint';
    const errors = make(form, 'div', 'tf-errors');
    errors.id = 'tool-errors';
    errors.tabIndex = -1;
    errors.hidden = true;
    errors.setAttribute('role','alert');
    const group = make(form, 'div', 'tf-list');
    group.dataset.form = t.id;
    const add = specs ? null : make(form, 'button', 'tf-add', '添加一行');
    if (add) {
      add.id = 'tool-add';
      add.setAttribute('aria-label','添加一行');
      make(form, 'p', 'tf-note', '也可以从表格复制多行，直接粘贴到“' + t.fields[0] + '”一栏。');
    }
    const actions = make(form, 'div', 'actions');
    const submit = make(actions, 'button', 'primary', t.action);
    submit.type = 'submit';
    submit.id = 'tool-submit';
    const clear = make(actions, 'button', 'btn', '清空');
    clear.id = 'tool-clear';
    const undo = make(actions, 'button', 'tf-undo', '撤销');
    undo.hidden = true;
    const feedback = make(form, 'p', 'tf-note tf-status');
    feedback.setAttribute('role','status');
    make(form, 'p', 'tf-note', '仅在本页计算。数据不会上传，离开后不保留。');

    const output = make(grid, 'section', 'tf-result');
    output.id = 'tool-result';
    output.tabIndex = -1;
    output.setAttribute('aria-labelledby', 'tool-title');
    const resultTitle = make(output, 'h2', '', '计算结果');
    resultTitle.id = 'tool-title';
    const answer = make(output, 'div', 'tf-answer');
    answer.setAttribute('aria-live','polite');
    answer.setAttribute('aria-atomic','true');

    function empty(message = initial) {
      calculated = false;
      resultTitle.textContent = '计算结果';
      answer.replaceChildren();
      make(answer, 'p', 'tf-empty', message);
    }
    function clearErrors() {
      if (errors.hidden) return;
      errors.replaceChildren();
      errors.hidden = true;
      group.querySelectorAll('[aria-invalid]').forEach(ctrl => {
        ctrl.removeAttribute('aria-invalid');
        ctrl.setAttribute('aria-describedby', tip.id);
      });
      group.querySelectorAll('.tf-warning').forEach(node => node.remove());
    }
    function reject(ctrl, message, rowNumber) {
      const issue = make(ctrl.parentNode,'span','tf-warning',message);
      issue.id = ctrl.id + '-error';
      ctrl.setAttribute('aria-invalid','true');
      ctrl.setAttribute('aria-describedby',issue.id);
      const action = make(errors,'button','tf-jump', (specs ? '' : '第 ' + rowNumber + ' 行，') + message);
      action.onclick = () => ctrl.focus();
    }
    function showErrors() {
      empty('请先核对标记的内容，再重新计算。');
      errors.hidden = false;
      errors.focus();
    }
    function changed(note = '') {
      const invalid = !errors.hidden;
      clearErrors();
      if (calculated || invalid) empty('数据已修改，点击“' + t.action + '”更新结果。');
      feedback.textContent = note;
    }
    function snapshot() {
      return rows.map(row => row.inputs.map(ctrl => ctrl.value));
    }
    function saveUndo() {
      const values = snapshot();
      restore = values.some(row => row.some(Boolean)) ? values : null;
      undo.hidden = !restore;
    }
    function rowLabels() {
      rows.forEach(({el, remove}, index) => {
        if (!remove) return;
        el.setAttribute('aria-label','第 ' + (index + 1) + ' 行' + label);
        remove.setAttribute('aria-label', '删除第 ' + (index + 1) + ' 行' + label);
        remove.title = '删除第 ' + (index + 1) + ' 行';
        remove.hidden = rows.length === 1;
      });
    }
    function rowFor(values = []) {
      const el = make(group, 'div', specs ? 'tf-pair' : 'tf-row');
      const inputs = t.fields.map((name, index) => {
        const field = make(el, 'div', 'tf-field');
        const caption = make(field, 'label', '', name);
        const select = !specs && choiceIndex === index;
        const ctrl = make(field, specs ? 'textarea' : select ? 'select' : 'input');
        ctrl.id = 'tool-field-' + (++nextId);
        caption.htmlFor = ctrl.id;
        ctrl.setAttribute('aria-describedby', tip.id);
        ctrl.required = scope || index < 2;
        if (select) {
          ctrl.add(new Option('请选择',''));
          choices.forEach(value => ctrl.add(new Option(value,value)));
        } else {
          ctrl.spellcheck = false;
          if (specs) ctrl.rows = 3;
          ctrl.placeholder = specs ? (index ? '例如 500 ml · 200 g' : '例如 0.5 L，250 g')
            : index === 0 ? (scope ? '例如 导入资料' : '例如 导出报表') : scope ? '例如 1.5' : '补充说明';
          if (scope && index === 1) ctrl.inputMode = 'decimal';
          if (!specs && index === 0) ctrl.addEventListener('paste', pasteRows);
        }
        ctrl.value = values[index] ?? '';
        return ctrl;
      });
      const row = {el, inputs};
      if (!specs) {
        el.setAttribute('role', 'group');
        const remove = make(el, 'button', 'tf-remove');
        row.remove = remove;
        make(remove, 'span', '', '删除');
        remove.onclick = () => {
          const position = rows.indexOf(row);
          saveUndo();
          changed('已删除第 ' + (position + 1) + ' 行。');
          el.remove();
          rows.splice(position,1);
          rowLabels();
          rows[Math.min(position,rows.length - 1)].inputs[0].focus();
        };
      }
      rows.push(row);
      return row;
    }
    function fill(values, note = '') {
      clearErrors();
      rows = [];
      group.replaceChildren();
      values.forEach(rowFor);
      rowLabels();
      feedback.textContent = note;
      empty();
    }

    // Accept spreadsheet rows, simple comma-separated notes and earlier exports.
    // Never insert clipboard contents into HTML or run formulas.
    function pasteRows(e) {
      const text = e.clipboardData?.getData('text/plain') || '';
      if (!/[\t\n\r|｜]/.test(text)) return;
      e.preventDefault();
      clearErrors();
      const at = rows.findIndex(row => row.inputs[0] === e.target);
      const warn = msg => { reject(e.target, msg, at + 1); showErrors(); };
      if (text.length > limit) return warn('请分批粘贴，每次最多 12000 个字符。');
      const incoming = [];
      for (const [n, raw] of text.split(/\r\n?|\n/).entries()) {
        if (!raw.trim()) continue;
        const divider = raw.includes('\t') ? '\t' : /[|｜]/.test(raw) ? /[|｜]/ : /[,，]/;
        const fields = raw.split(divider).map(value => value.trim());
        if (!incoming.length && fields[0] === t.fields[0] && fields[1] === t.fields[1]) continue;
        if (fields.length > 3 || fields.some(v => /[|｜]/.test(v))) {
          return warn('粘贴内容第 ' + (n+1) + ' 行无法分列，请按表头顺序复制三列。');
        }
        const choice = norm(fields[choiceIndex] || '').toUpperCase();
        if (choice && !choices.includes(choice)) {
          return warn('粘贴内容第 ' + (n+1) + ' 行的' + t.fields[choiceIndex] + '应为' + choices.join('、') + '。');
        }
        fields[choiceIndex] = choice;
        incoming.push(fields);
      }
      if (!incoming.length) return warn('请复制表头下方的数据行。');
      const old = snapshot();
      const count = old[at].some(Boolean) ? 0 : 1;
      old.splice(at,count,...incoming);
      if (old.length > 500) return warn('请分批处理，每次最多 500 行。');
      saveUndo();
      fill(old, '已插入 ' + incoming.length + ' 行，请核对后计算。');
      rows[at].inputs[0].focus();
    }

    function submitData(moveFocus) {
      clearErrors();
      const values = snapshot().map(row => row.map(value => value.trim()));
      let first = values.findIndex(row => row.some(Boolean));
      if (first < 0) first = 0;
      for (const [i,fields] of values.entries()) {
        if (i !== first && !fields.some(Boolean)) continue;
        fields.forEach((value,j) => {
          const ctrl = rows[i].inputs[j];
          if (!value && ctrl.required) {
            reject(ctrl, (ctrl.tagName === 'SELECT' ? '请选择' : '请填写') + t.fields[j] + '。', i+1);
          } else if (!specs && /[|｜]/.test(value)) {
            reject(ctrl, t.fields[j] + '中不能含有竖线，请改用空格或逗号。', i+1);
          } else if (scope && j === 1) {
            const days = norm(value).replace(/\s*人天$/, '');
            if (!/^(?:\d+(?:\.\d{1,4})?|\.\d{1,4})$/.test(days) || Number(days) <= 0) {
              reject(ctrl,'请填大于 0 的人天数，最多四位小数。', i+1);
            } else if (Number(days) > Number.MAX_SAFE_INTEGER / 10000) {
              reject(ctrl,'人天数过大，请核对单位。', i+1);
            }
          }
        });
      }
      if (errors.childElementCount) return showErrors();
      const data = specs ? values[0] : [values.map(r => r.some(Boolean) ? r.join('|') : '').join('\n')];
      const over = data.findIndex(value => value.length > limit);
      if (over >= 0) {
        reject(rows[first].inputs[over], '请分批处理，每次最多 12000 个字符。', first + 1);
        return showErrors();
      }
      const result = BennyKit[t.id](...data);
      if (result.error) {
        reject(rows[first].inputs[scope ? 1 : 0], result.error, first + 1);
        return showErrors();
      }
      calculated = true;
      resultTitle.textContent = result.title;
      answer.replaceChildren();
      result.lines.forEach((line, i) => {
        const heading = ['核对项','未计入的行','失败清单','待定清单'].includes(line);
        make(answer, heading ? 'h3' : 'p', !i ? 'tf-key' : '', line);
      });
      if (moveFocus) output.focus();
    }
    form.addEventListener('input', () => {
      restore = null;
      undo.hidden = true;
      changed();
    });
    form.onsubmit = event => {
      event.preventDefault();
      feedback.textContent = '';
      submitData(true);
    };
    if (add) add.onclick = () => {
      if (rows.length >= 500) {
        feedback.textContent = '请分批处理，每次最多 500 行。';
        return;
      }
      changed('已添加第 ' + (rows.length+1) + ' 行。');
      const row = rowFor();
      rowLabels();
      row.inputs[0].focus();
    };
    sample.onclick = () => {
      saveUndo();
      fill(examples, '示例已载入，可替换为自己的数据。');
      submitData(false);
    };
    clear.onclick = () => {
      saveUndo();
      fill([[]], '已清空。');
      rows[0].inputs[0].focus();
    };
    undo.onclick = () => {
      if (!restore) return;
      fill(restore, '已恢复之前的数据。');
      restore = null;
      undo.hidden = true;
      rows[0].inputs[0].focus();
    };
    fill([[]]);
  };
})();
