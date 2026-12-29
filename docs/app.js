'use strict';
const $ = id => document.getElementById(id);
const {projects, skills:library, tools, notes} = portfolio;
const routes = [
  ['about','ABOUT','个人介绍','M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2'],
  ['product','PROJECTS','项目书架','M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z'],
  ['skills','SKILLS','全部技能','M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18'],
  ['tools','TOOLS','在线工具','M4 3h6v7H3V3zM15 3h6v7h-7V3zM4 14h6v7H3v-7zM15 14h6v7h-7v-7z'],
  ['notes','NOTES','文章','M5 2h10l4 4v16H5zM14 2v5h5M9 12h6M9 16h5']
];
const destinations = {
  about: '/#about', product: '/#homeProjects', notes: '/#articles',
  skills: '#skills', tools: '#tools'
};
$('menu').innerHTML=routes.map(([id,name,cn,d])=>
 '<a id="nav-'+id+'" href="'+destinations[id]+'" aria-label="'+name+' · '+cn+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>'+name+'</a>').join('');
const main=$('main');

// Keep old bookmarks useful without maintaining a second copy of the portfolio.
function render() {
  const [route, id] = location.hash.slice(1).split('/');
  if (route === 'project') {
    const project = projects.some(p => p.id === id) || ['shiyi', 'zhunxing', 'dinggao'].includes(id);
    return location.replace('/#projects' + (project ? '/' + id : ''));
  }
  if (route === 'note') {
    return location.replace('/#articles' + (notes.some(n => n.id === id) ? '/' + id : ''));
  }
  const showSkills = route === 'skills' || route === 'skill';
  const showTools = route === 'tools' || route === 'tool';
  if (!showSkills && !showTools) {
    return location.replace(Object.hasOwn(destinations, route) ? destinations[route] : '/');
  }
  const key = showSkills ? 'skills' : 'tools';
  const tab = routes.find(([name]) => name === key);
  const item = (route === 'skill' || route === 'tool')
    ? (showSkills ? library : tools).find(entry => entry.id === id)
    : null;
  for (const [name] of routes) {
    const anchor = $('nav-' + name);
    if (name === key) anchor.setAttribute('aria-current', 'page');
    else anchor.removeAttribute('aria-current');
  }
  $('path').textContent = tab[2];
  $('context').href = item ? '#' + key : '/';
  $('context').textContent = item ? '← ' + tab[2] : '← 首页';
  document.title = (item?.title || tab[2]) + ' · BennyPan';
  if (showSkills) window.showLibrary(main, library, item, skillDocs);
  else if (item) window.renderTool(main, item);
  else window.showTools(main, tools);
  main.focus({preventScroll:true});
  window.scrollTo(0,0);
}
document.querySelector('.skip').onclick = e => {e.preventDefault(); main.focus()};
window.addEventListener('hashchange', render);
render();
