// Pure calculators. Input and output are plain text, never HTML.
(() => {
  'use strict';

  const clean = s => typeof s === 'string' ? s.trim() : '';
  const normalize = s => s.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
  const round = n => String(Number(n.toFixed(1)));
  const join = a => a.length ? a.join('、') : '无';

  // Retain line numbers even when there are blank or rejected rows.
  function parse(text, kind, decode) {
    const rows = [], notes = [], first = new Map();
    const issue = (n, reason) => notes.push('第 ' + n + ' 行' + reason);
    if (clean(text)) text.split(/\r\n?|\n/).forEach((line, index) => {
      if (!line.trim()) return;
      const n = index + 1;
      const fields = line.split(/[|｜]/).map(s => s.trim());
      const key = normalize(fields[0]);
      if (!key) return issue(n, '缺少' + kind + '名。');
      const row = decode(fields);
      if (row.error) return issue(n, row.error);
      if (first.has(key)) {
        return issue(n, '的' + kind + '「' + fields[0] + '」重复，仅计第 ' + first.get(key) + ' 行。');
      }
      first.set(key, n);
      rows.push(row);
    });
    if (rows.length) return { rows, notes };
    return { error: '没有可统计的' + kind + '。' + (notes.join(' ') || '请先输入数据。') };
  }

  function scope(text) {
    const parsed = parse(text, '任务', fields => {
      if (fields.length !== 3) return { error: '应按「任务名 | 人天 | P0/P1/P2」填写。' };
      const raw = normalize(fields[1]).replace(/\s*人天$/, '');
      const priority = normalize(fields[2]).toUpperCase();
      if (!/^P[012]$/.test(priority)) return { error: '优先级应为 P0、P1 或 P2。' };
      if (!/^(?:\d+(?:\.\d{1,4})?|\.\d{1,4})$/.test(raw) || Number(raw) <= 0) {
        return { error: '人天应为正数，最多保留四位小数。' };
      }
      // Integer ten-thousandths prevent losses in decimal addition.
      const [whole, part = ''] = raw.split('.');
      const days = Number(whole + part.padEnd(4, '0'));
      if (!Number.isSafeInteger(days)) return { error: '人天数过大，请检查单位。' };
      return { name: fields[0], days, priority };
    });
    if (parsed.error) return parsed;
    const { rows, notes } = parsed;
    const total = rows.reduce((a, b) => a + b.days, 0);
    if (!Number.isSafeInteger(total)) return { error: '合计人天过大，请检查输入。' };
    const days = n => {
      const digits = String(n).padStart(5, '0');
      const fraction = digits.slice(-4).replace(/0+$/, '');
      return digits.slice(0, -4) + (fraction ? '.' + fraction : '') + ' 人天';
    };
    const lines = ['共 ' + rows.length + ' 项，合计 ' + days(total) + '。'];
    for (const p of ['P0', 'P1', 'P2']) {
      const group = rows.filter(r => r.priority === p);
      const sum = group.reduce((a, b) => a + b.days, 0);
      lines.push(p + ' · ' + group.length + ' 项 · ' + days(sum) +
        (group.length ? ' · ' + join(group.map(r => r.name)) : ''));
      if (p === 'P0') {
        const peak = group.reduce((a, b) => !a || b.days > a.days ? b : a, null);
        notes.push(peak ? 'P0 占 ' + round(100 * sum / total) + '%，先确认「' + peak.name + '」的依赖和验收条件。'
          : '没有 P0，确认本次是否有必须交付的任务。');
      }
    }
    notes.push('人天是工作量，排期还需核对可用人力和任务先后顺序。');
    return { title: '需求工作量', lines: lines.concat('核对项', notes) };
  }

  function evals(text) {
    const parsed = parse(text, '用例', fields => {
      if (fields.length < 2 || fields.length > 3) return { error: '应按「用例名 | 通过/失败/待定 | 可选备注」填写。' };
      if (!['通过', '失败', '待定'].includes(fields[1])) return { error: '结果应为通过、失败或待定。' };
      return { name: fields[0], status: fields[1], note: fields[2] };
    });
    if (parsed.error) return parsed;
    const { rows, notes } = parsed;
    const failed = rows.filter(r => r.status === '失败');
    const pending = rows.filter(r => r.status === '待定');
    const decided = rows.length - pending.length, passed = decided - failed.length;
    const lines = [
      decided ? '有效通过率 ' + round(passed * 100 / decided) + '%（' + passed + '/' + decided + '，不含待定）。'
        : '有效通过率暂不可算，全部用例待定。',
      '通过 ' + passed + ' 项，失败 ' + failed.length + ' 项，待定 ' + pending.length + ' 项。'
    ];
    for (const [status, group] of [['失败', failed], ['待定', pending]]) {
      lines.push(status + '清单' + (group.length ? '' : ' · 无'));
      for (const row of group) lines.push('• ' + row.name + (row.note ? ' — ' + row.note : ''));
    }
    if (notes.length) lines.push('未计入的行');
    return { title: '用例结果汇总', lines: lines.concat(notes) };
  }

  // Each group shares a dimension. Exponents are powers of ten in its base unit.
  // Deliberately do not infer weight from volume, a pack size from count, or oz from fl oz.
  const units = new Map();
  function unit(dimension, power, aliases) {
    for (const alias of aliases.split(' ')) units.set(normalize(alias), { dimension, power });
  }
  unit('质量', 3, 'kg 千克 公斤 kilograms kilogram');
  unit('质量', 0, 'g 克 grams gram');
  unit('质量', -3, 'mg 毫克');
  unit('质量', -6, 'μg ug 微克');
  unit('体积', 3, 'l 升 liters liter litres litre');
  unit('体积', 1, 'cl 厘升');
  unit('体积', 0, 'ml 毫升 毫升装');
  unit('长度', 3, 'km 千米 公里');
  unit('长度', 0, 'm 米');
  unit('长度', -2, 'cm 厘米 公分');
  unit('长度', -3, 'mm 毫米');
  unit('像素', 0, 'px 像素 pixels pixel');
  unit('功率', 3, 'kw 千瓦');
  unit('功率', 0, 'w 瓦 瓦特');
  unit('能量', 3, 'kwh 千瓦时');
  unit('能量', 0, 'wh 瓦时');
  unit('电荷', 0, 'ah 安时');
  unit('电荷', -3, 'mah 毫安时');
  unit('电压', 0, 'v 伏 伏特');
  unit('电压', -3, 'mv 毫伏');
  unit('电流', 0, 'a 安 安培');
  unit('电流', -3, 'ma 毫安');
  unit('频率', 0, 'hz 赫兹');
  unit('频率', 3, 'khz 千赫兹');
  unit('频率', 6, 'mhz 兆赫兹');
  unit('频率', 9, 'ghz 吉赫兹');
  unit('件数', 0, 'pcs pc pieces piece 件 个');
  for (const name of ['%', '°c', '°f', 'dpi', 'gb', 'mb', 'tb', '瓶', '袋', '片', '盒', '包', '支', '套', '枚']) {
    unit(name, 0, name);
  }
  const alternatives = Array.from(units.keys()).sort((a, b) => b.length - a.length)
    .map(s => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&')).join('|');
  const token = new RegExp('([+-]?(?:[0-9]+(?:[.,][0-9]+)*|[.][0-9]+))(?:[ \\t]*(' +
    alternatives + ')(?:(?![a-z0-9])|(?=x[ \\t]*[0-9])))?', 'giu');

  // Decimal-string canonicalization gives exact comparisons without float tolerances.
  function canonical(value, measure) {
    const [whole, fraction = ''] = value.replace(/^[+-]/, '').split('.');
    const digits = (whole + fraction).replace(/^0+/, '');
    if (!digits) return measure.dimension + ':0';
    let end = digits.length;
    while (digits[end - 1] === '0') --end;
    const compact = digits.slice(0, end);
    const exponent = measure.power - fraction.length + digits.length - compact.length;
    return [measure.dimension, value.startsWith('-') ? '-' : '+', compact, exponent].join(':');
  }

  function extract(raw) {
    const text = raw.normalize('NFKC').replace(/[−–—]/g, '-').replace(/(\d)-(?=\d)/g, '$1至');
    const parts = Array.from(text.matchAll(token), m => ({
      start: m.index, end: m.index + m[0].length, value: m[1], symbol: m[2] || '',
      measure: m[2] && units.get(normalize(m[2]))
    }));
    // Only dimensions can inherit a trailing unit. “2 × 500 ml” is not 2 ml.
    for (let i = parts.length - 2; i >= 0; --i) {
      const a = parts[i], b = parts[i + 1];
      if (!a.measure && b.measure && ['长度', '像素'].includes(b.measure.dimension) &&
          /^\s*[×x*]\s*$/i.test(text.slice(a.end, b.start))) {
        a.measure = b.measure;
        a.symbol = b.symbol;
      }
    }
    const values = [], unsure = [];
    for (const part of parts) {
      const { value, symbol, measure } = part;
      const label = value + (symbol ? ' ' + symbol : '');
      // Ambiguous separators, naked numbers and mixed units must be checked manually.
      if (!measure || value.includes(',') || value.split('.').length > 2 ||
          /^[ \t]*\/[ \t]*[a-z°μ]/i.test(text.slice(part.end, part.end + 12))) {
        unsure.push(label);
      } else {
        values.push({ label, key: canonical(value, measure) });
      }
    }
    return { values, unsure };
  }

  function specs(source, target) {
    if (!clean(source) || !clean(target)) return { error: '请同时填写原稿和成图文字。' };
    const a = extract(source), b = extract(target);
    if (!a.values.length && !b.values.length) {
      return { error: '未识别到可比对的数字和单位。请按「500 ml」「20 × 10 cm」填写，含逗号的数值请先确认小数点。' };
    }
    const byKey = new Map(), matched = [], missing = [];
    for (const v of b.values) {
      if (!byKey.has(v.key)) byKey.set(v.key, []);
      byKey.get(v.key).push(v);
    }
    for (const v of a.values) {
      const hit = byKey.get(v.key)?.pop();
      if (hit) {
        hit.used = true;
        matched.push(v.label === hit.label ? v.label : v.label + ' = ' + hit.label);
      } else missing.push(v.label);
    }
    const extra = b.values.filter(v => !v.used).map(v => v.label);
    const lines = [
      '匹配 ' + matched.length + ' 项 · ' + join(matched),
      '成图缺失 ' + missing.length + ' 项 · ' + join(missing),
      '成图额外 ' + extra.length + ' 项 · ' + join(extra)
    ];
    if (a.unsure.length) lines.push('原稿需人工确认 · ' + join(a.unsure));
    if (b.unsure.length) lines.push('成图需人工确认 · ' + join(b.unsure));
    lines.push('只比对数字、单位和出现次数。尺寸顺序、规格归属、范围及包装关系需人工确认。');
    return { title: '商品规格核对', lines };
  }

  globalThis.BennyKit = Object.freeze({ scope, specs, evals });
})();
