const data = JSON.parse(document.getElementById('data').textContent);
const sections = data.sections;
const images = data.images;

const nav = document.getElementById('nav');
const sectionsEl = document.getElementById('sections');
const allTextEl = document.getElementById('allText');
const searchInput = document.getElementById('searchInput');
const clearSearch = document.getElementById('clearSearch');
const toggleTheme = document.getElementById('toggleTheme');
const galleryGrid = document.getElementById('galleryGrid');

function escapeHtml(str){
  return str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}

function isBullet(line){
  return /^\s*(\d+[\)\.\uFE0F]?|[-•]|👉)\s+/.test(line);
}

function wrapMark(text, q){
  if(!q) return escapeHtml(text);
  const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(safe, 'ig');
  return escapeHtml(text).replace(re, (m)=>`<mark>${m}</mark>`);
}

function buildNav(list){
  nav.innerHTML = '';
  list.forEach((s, idx)=>{
    const a = document.createElement('a');
    a.className = 'navItem';
    a.href = `#${s.id}`;
    a.innerHTML = `<span class="pill">${idx+1}</span><span class="navText">${escapeHtml(s.title)}</span>`;
    nav.appendChild(a);
  });
}

function buildSections(list, q=''){
  sectionsEl.innerHTML = '';
  list.forEach((s, idx)=>{
    const details = document.createElement('details');
    details.className = 'section';
    details.id = s.id;

    const summary = document.createElement('summary');
    summary.innerHTML = `<span class="dot"></span><div class="h">${wrapMark(s.title, q)}</div><div class="meta">${s.body.length} строк</div>`;
    details.appendChild(summary);

    const body = document.createElement('div');
    body.className = 'sectionBody';

    let ul = null;
    const flushUL = ()=>{
      if(ul){
        body.appendChild(ul);
        ul = null;
      }
    };

    s.body.forEach(line=>{
      if(!line || !line.trim()) return;
      const chunks = String(line).split(/\n+/).map(x=>x.trim()).filter(Boolean);
      chunks.forEach(ch=>{
        if(isBullet(ch)){
          if(!ul) ul = document.createElement('ul');
          const li = document.createElement('li');
          const cleaned = ch.replace(/^\s*(\d+[\)\.\uFE0F]?|[-•]|👉)\s+/, '');
          li.innerHTML = wrapMark(cleaned, q);
          ul.appendChild(li);
        }else{
          flushUL();
          const p = document.createElement('p');
          p.innerHTML = wrapMark(ch, q);
          body.appendChild(p);
        }
      });
    });

    flushUL();
    details.appendChild(body);

    if(q){
      const hay = (s.title + ' ' + s.body.join(' ')).toLowerCase();
      if(hay.includes(q.toLowerCase())) details.open = true;
    }

    sectionsEl.appendChild(details);
  });
}

function buildAllText(){
  const text = sections.map(s=>`# ${s.title}\n${s.body.join('\n')}\n`).join('\n');
  allTextEl.textContent = text;
}

function buildGallery(){
  galleryGrid.innerHTML = '';
  if(!images.length){
    const p = document.createElement('p');
    p.className = 'muted';
    p.textContent = 'В файлах не найдено изображений (или они в формате, который браузер не показывает).';
    galleryGrid.appendChild(p);
    return;
  }
  images.forEach((img)=>{
    const fig = document.createElement('figure');
    fig.className = 'figure';
    fig.innerHTML = `
      <img loading="lazy" src="assets/${encodeURIComponent(img)}" alt="${escapeHtml(img)}" />
      <figcaption>${escapeHtml(img.replace(/_/g,' '))}</figcaption>
    `;
    galleryGrid.appendChild(fig);
  });
}

function setTheme(theme){
  if(theme === 'light'){
    document.documentElement.dataset.theme = 'light';
    toggleTheme.textContent = '☀';
  }else{
    delete document.documentElement.dataset.theme;
    toggleTheme.textContent = '☾';
  }
  localStorage.setItem('theme', theme);
}

// Initial render
buildNav(sections);
buildSections(sections);
buildAllText();
buildGallery();

// Search
function applySearch(){
  const q = searchInput.value.trim();
  if(!q){
    buildNav(seкиions);
    buildSections(sections);
    return;
  }
  const filtered = sections.filter(s => (s.title + ' ' + s.body.join(' ')).toLowerCase().includes(q.toLowerCase()));
  buildNav(filtered);
  buildSections(filtered, q);
}
searchInput.addEventListener('input', applySearch);
clearSearch.addEventListener('click', ()=>{
  searchInput.value = '';
  searchInput.focus();
  applySearch();
});

// Theme
const savedTheme = localStorage.getItem('theme') || 'dark';
setTheme(savedTheme);
toggleTheme.addEventListener('click', ()=>{
  const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  setTheme(current === 'light' ? 'dark' : 'light');
});
