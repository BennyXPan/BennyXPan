(() => {
  const ink = ['#2145bd', '#166c56', '#155888', '#af3c30', '#214585', '#25735b'];
  const categories = {
    shiyi:'VOICE ASSISTANT', playdraft:'GAME STUDIO', yunfan:'AI WORKSPACE',
    draftline:'PRD REVIEW', traceeval:'AGENT EVALUATION', localize:'IMAGE STUDIO'
  };
  const lastSelection = new WeakMap();
  const pad = n => String(n).padStart(2, '0');

  function part(type, className, parent, text) {
    const element = document.createElement(type);
    element.className = className;
    if (text != null) element.textContent = text;
    if (type === 'button') element.type = 'button';
    if (parent) parent.append(element);
    return element;
  }

  function picture(parent, project) {
    const image = part('img', 'vhs-image', parent);
    image.src = project.img;
    image.alt = '';
    image.draggable = false;
  }

  function arrow(parent, direction) {
    const button = part('button', 'vhs-arrow', parent);
    button.setAttribute('aria-label', direction === -1 ? '上一个项目' : '下一个项目');
    button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 28 24" width="28" height="24" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M2 12h23M19 6l6 6-6 6"/></svg>';
    return button;
  }

  window.mountShelf = function mountShelf(el, projects) {
    el.replaceChildren();
    if (!projects.length) return;
    const count = projects.length;
    const slot = i => (i % count + count) % count;
    let selected = slot(lastSelection.get(projects) || 0);
    const stage = part('div', 'vhs-stage', el);
    stage.setAttribute('role', 'region');
    stage.setAttribute('aria-roledescription', '轮播');
    stage.setAttribute('aria-label', '项目档案');
    const header = part('div', 'vhs-top', stage);
    part('span', 'vhs-sign', header, 'BENNYPAN');
    part('span', 'vhs-line', header);
    part('span', '', header, 'PROJECT ARCHIVE');
    part('span', 'vhs-total', header, 'PROJECTS (' + pad(count) + ')');
    const letters = part('div', 'vhs-letters', stage);
    letters.setAttribute('aria-hidden', 'true');
    part('span', '', letters, '作品');
    part('span', '', letters, 'の記録');

    const fan = part('div', 'vhs-fan', stage);
    const books = part('div', 'vhs-wings', fan);
    books.setAttribute('aria-hidden', 'true');
    const cover = part('a', 'vhs-cover', fan);
    cover.draggable = false;
    const jacket = part('span', 'vhs-front', cover);
    const play = part('span', 'vhs-play', cover);
    play.setAttribute('aria-hidden', 'true');

    // The outer spines recede at a constant ratio. The numbered controls
    // provide an equivalent target for every project, even on narrow screens.
    const spines = [];
    for (const sign of [-1, 1]) {
      let offset = .416;
      for (let depth = 1; depth <= 10; depth++) {
        const size = 0.876 ** depth;
        const spine = part('span', sign < 0 ? 'vhs-volume left' : 'vhs-volume', books);
        spine.style.setProperty('--dx', (sign * offset).toFixed(4));
        spine.style.setProperty('--scale', size.toFixed(4));
        spine.style.zIndex = String(11 - depth);
        const side = part('span', 'vhs-side', spine);
        const face = part('span', 'vhs-spine', spine);
        spines.push({ spine, side, face, delta: depth * sign });
        offset += .19 * size;
      }
    }

    const caption = part('div', 'vhs-caption', stage);
    const prev = arrow(caption, -1);
    const heading = part('div', 'vhs-title', caption);
    heading.setAttribute('aria-live', 'polite');
    heading.setAttribute('aria-atomic', 'true');
    const name = part('span', 'vhs-name', heading);
    const genre = part('span', 'vhs-genre', heading);
    const index = part('span', 'vhs-index', heading);
    const next = arrow(caption, 1);
    const ruler = part('div', 'vhs-ruler', stage);
    ruler.setAttribute('role', 'group');
    ruler.setAttribute('aria-label', '选择项目');
    const dots = projects.map((project, i) => {
      const dot = part('button', 'vhs-tick', ruler);
      dot.setAttribute('aria-label', '选择 ' + project.name);
      dot.title = project.name;
      part('span', '', dot, pad(i + 1));
      dot.addEventListener('click', () => select(i));
      return dot;
    });

    function select(i, animate = true) {
      const target = slot(i);
      if (target === selected && animate) return;
      const ahead = slot(target - selected) <= count / 2 ? 1 : -1;
      selected = target;
      lastSelection.set(projects, selected);
      const current = projects[selected];
      const number = pad(selected + 1);
      const title = current.name;
      cover.href = '#project/' + encodeURIComponent(current.id);
      cover.setAttribute('aria-label', '查看项目 ' + title);
      cover.style.setProperty('--ink', ink[selected % ink.length]);
      jacket.replaceChildren();
      part('span', 'vhs-kicker', jacket, 'A BENNYPAN PROJECT  ·  ARCHIVE ' + number + ' / ' + pad(count));
      part('strong', 'vhs-project', jacket, title);
      part('span', 'vhs-tag', jacket, current.tag);
      picture(jacket, current);
      part('span', 'vhs-type', jacket, current.kind);
      part('span', 'vhs-sub', jacket, current.question);
      const foot = part('span', 'vhs-footer', jacket);
      part('span', '', foot, 'GITHUB.COM/BENNYXPAN');
      part('b', '', foot, 'VHS ' + number);
      name.textContent = title;
      genre.textContent = current.tag;
      index.textContent = number + ' / ' + pad(count) + '  —  ' + (categories[current.id] || current.kind);
      dots.forEach((dot, n) => {
        dot.setAttribute('aria-pressed', String(n === selected));
        dot.tabIndex = n === selected ? 0 : -1;
      });
      for (const {spine, side, face, delta} of spines) {
        const neighbor = slot(selected + delta);
        const project = projects[neighbor];
        spine.style.setProperty('--ink', ink[neighbor % ink.length]);
        spine.dataset.position = String(neighbor);
        spine.title = project.name;
        face.replaceChildren();
        picture(face, project);
        part('span', 'vhs-backtitle', face, project.name);
        part('span', 'vhs-label', face, 'BENNYPAN');
        part('span', 'vhs-labelno', face, 'N°' + pad(neighbor + 1));
        if (delta < 0) {
          side.replaceChildren();
          part('span', '', side, project.name);
          picture(side, project);
        }
      }
      if (animate && jacket.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        jacket.getAnimations().forEach(a => a.cancel());
        jacket.animate([
          {transform: 'perspective(530px) translateX(' + ahead * 24 + '%) rotateY(' + ahead * -34 + 'deg) scale(.91)'},
          {transform: 'perspective(530px) translateX(0) rotateY(0) scale(1)'}
        ], {duration: 300, easing:'cubic-bezier(.19,.72,.3,1)'});
      }
    }

    prev.addEventListener('click', () => select(selected - 1));
    next.addEventListener('click', () => select(selected + 1));
    books.addEventListener('click', event => {
      const pressed = event.target.closest('.vhs-volume');
      if (pressed) select(Number(pressed.dataset.position));
    });
    stage.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const keys = {ArrowLeft: selected - 1, ArrowRight: selected + 1, Home: 0, End: count - 1};
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      select(keys[event.key]);
      if (ruler.contains(event.target)) dots[selected].focus({preventScroll: true});
    });

    let gesture = null;
    let swiped = false;
    fan.addEventListener('pointerdown', event => {
      swiped = false;
      if (!event.isPrimary || event.button !== 0) return;
      gesture = {id:event.pointerId, x:event.clientX, y:event.clientY};
      event.target.setPointerCapture(event.pointerId);
    });
    fan.addEventListener('pointercancel', () => { gesture = null; });
    fan.addEventListener('pointerup', event => {
      if (!gesture || gesture.id !== event.pointerId) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      gesture = null;
      if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        swiped = true;
        select(selected + (dx < 0 ? 1 : -1));
      }
    });
    fan.addEventListener('click', event => {
      if (swiped && event.detail) {
        event.preventDefault();
        event.stopPropagation();
        swiped = false;
      }
    }, true);
    select(selected, false);
  };
})();
