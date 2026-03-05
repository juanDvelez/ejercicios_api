const API_URL = 'https://jsonplaceholder.typicode.com/photos';
const PER_PAGE = 20;

let allPhotos = [], filtered = [], currentPage = 1;

const gallery     = document.getElementById('gallery');
const pagination  = document.getElementById('pagination');
const stats       = document.getElementById('stats');
const searchInput = document.getElementById('searchInput');
const albumFilter = document.getElementById('albumFilter');

async function loadPhotos() {
  gallery.innerHTML = `<div class="loader"><div class="spinner"></div><p>Cargando fotos…</p></div>`;
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    allPhotos = await res.json();

    const albums = [...new Set(allPhotos.map(p => p.albumId))].sort((a, b) => a - b);
    albums.forEach(id => {
      const opt = document.createElement('option');
      opt.value = id;
      opt.textContent = `Álbum ${id}`;
      albumFilter.appendChild(opt);
    });

    applyFilters();
  } catch (err) {
    gallery.innerHTML = `<div class="error-msg">⚠️ Error al cargar fotos: ${err.message}</div>`;
  }
}

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const album = albumFilter.value;
  filtered = allPhotos.filter(p => {
    const matchTitle = p.title.toLowerCase().includes(query);
    const matchAlbum = album ? p.albumId == album : true;
    return matchTitle && matchAlbum;
  });
  currentPage = 1;
  render();
}

function render() {
  const total      = filtered.length;
  const totalPages = Math.ceil(total / PER_PAGE);
  const start      = (currentPage - 1) * PER_PAGE;
  const page       = filtered.slice(start, start + PER_PAGE);

  stats.innerHTML = `Mostrando <span>${start + 1}–${Math.min(start + PER_PAGE, total)}</span> de <span>${total}</span> fotos`;
  gallery.innerHTML = '';

  if (!page.length) {
    gallery.innerHTML = `<div class="loader"><p>Sin resultados.</p></div>`;
    pagination.innerHTML = '';
    return;
  }

  page.forEach((photo, i) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.animationDelay = `${i * 0.03}s`;
    card.innerHTML = `
      <div class="card-img-wrap">
        <img src="${photo.thumbnailUrl}" alt="${photo.title}" loading="lazy" />
        <span class="album-badge">Álbum ${photo.albumId}</span>
      </div>
      <div class="card-body">
        <div class="card-id">#${photo.id}</div>
        <div class="card-title">${photo.title}</div>
      </div>`;
    card.addEventListener('click', () => openModal(photo));
    gallery.appendChild(card);
  });

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  pagination.innerHTML = '';
  if (totalPages <= 1) return;

  const mkBtn = (label, page, active = false, disabled = false) => {
    const btn = document.createElement('button');
    btn.textContent = label;
    if (active) btn.classList.add('active');
    btn.disabled = disabled;
    btn.addEventListener('click', () => {
      currentPage = page;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    return btn;
  };

  pagination.appendChild(mkBtn('‹ Ant', currentPage - 1, false, currentPage === 1));

  const range = [];
  for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) range.push(i);
  if (range[0] > 1) {
    pagination.appendChild(mkBtn('1', 1));
    if (range[0] > 2) {
      const dots = document.createElement('span');
      dots.textContent = '…'; dots.style = 'padding:0 4px;color:var(--muted)';
      pagination.appendChild(dots);
    }
  }
  range.forEach(p => pagination.appendChild(mkBtn(p, p, p === currentPage)));
  if (range[range.length - 1] < totalPages) {
    if (range[range.length - 1] < totalPages - 1) {
      const dots = document.createElement('span');
      dots.textContent = '…'; dots.style = 'padding:0 4px;color:var(--muted)';
      pagination.appendChild(dots);
    }
    pagination.appendChild(mkBtn(totalPages, totalPages));
  }
  pagination.appendChild(mkBtn('Sig ›', currentPage + 1, false, currentPage === totalPages));
}

function openModal(photo) {
  document.getElementById('modalImg').src = photo.url;
  document.getElementById('modalImg').alt = photo.title;
  document.getElementById('modalTitle').textContent = photo.title;
  document.getElementById('modalDetails').textContent = `ID: ${photo.id}  |  Álbum: ${photo.albumId}`;
  document.getElementById('modalOverlay').classList.add('active');
}

document.getElementById('modalClose').addEventListener('click', () =>
  document.getElementById('modalOverlay').classList.remove('active'));
document.getElementById('modalOverlay').addEventListener('click', e => {
  if (e.target === e.currentTarget) e.currentTarget.classList.remove('active');
});

searchInput.addEventListener('input', applyFilters);
albumFilter.addEventListener('change', applyFilters);

loadPhotos();