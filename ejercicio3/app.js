document.querySelectorAll('.pc-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.pc-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.pc-section').forEach(s => s.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
    if (tab.dataset.tab === 'stats') animateBars();
  });
});

document.getElementById('searchInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') fetchPokemon();
});

function fetchRandom() {
  const id = Math.floor(Math.random() * 898) + 1;
  document.getElementById('searchInput').value = id;
  fetchPokemon();
}

async function fetchPokemon() {
  const query = document.getElementById('searchInput').value.trim().toLowerCase();
  if (!query) return;

  document.getElementById('errorMsg').textContent = '';
  document.getElementById('pokeCard').classList.remove('show');
  document.getElementById('loader').classList.add('show');

  try {
    const res  = await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error('Pokémon no encontrado. Verifica el nombre o número.');
    const data = await res.json();

    let happiness = '—';
    try {
      const sRes  = await fetch(data.species.url);
      const sData = await sRes.json();
      happiness = sData.base_happiness ?? '—';
    } catch (_) {}

    renderCard(data, happiness);
  } catch (err) {
    document.getElementById('errorMsg').textContent = `❌ ${err.message}`;
  } finally {
    document.getElementById('loader').classList.remove('show');
  }
}

function renderCard(d, happiness) {
  document.getElementById('pcNum').textContent  = `#${String(d.id).padStart(4, '0')}`;
  document.getElementById('pcName').textContent = d.name.replace(/-/g, ' ');

  document.getElementById('pcTypes').innerHTML = d.types.map(t =>
    `<span class="type-badge type-${t.type.name}">${t.type.name}</span>`
  ).join('');

  const sprite =
    d.sprites?.other?.['official-artwork']?.front_default ||
    d.sprites?.front_default || '';
  document.getElementById('pcSprite').src = sprite;
  document.getElementById('pcSprite').alt = d.name;

  document.getElementById('pcHeight').textContent = `${(d.height / 10).toFixed(1)} m`;
  document.getElementById('pcWeight').textContent = `${(d.weight / 10).toFixed(1)} kg`;
  document.getElementById('pcExp').textContent    = d.base_experience ?? '—';
  document.getElementById('pcHappy').textContent  = happiness;

  const statNames = {
    hp: 'HP', attack: 'Ataque', defense: 'Defensa',
    'special-attack': 'Sp. Atk', 'special-defense': 'Sp. Def', speed: 'Velocidad'
  };
  document.getElementById('statsContainer').innerHTML = d.stats.map(s => `
    <div class="stat-row">
      <span class="stat-name">${statNames[s.stat.name] || s.stat.name}</span>
      <span class="stat-val">${s.base_stat}</span>
      <div class="stat-bar-wrap">
        <div class="stat-bar" data-val="${s.base_stat}" style="width:0%"></div>
      </div>
    </div>`).join('');

  document.getElementById('movesContainer').innerHTML = d.moves.slice(0, 20).map(m =>
    `<div class="move-chip">${m.move.name.replace(/-/g, ' ')}</div>`
  ).join('');

  document.getElementById('abilitiesContainer').innerHTML = d.abilities.map(a =>
    `<span class="ability-chip ${a.is_hidden ? 'hidden' : ''}">
      ${a.ability.name.replace(/-/g, ' ')}${a.is_hidden ? ' (oculta)' : ''}
    </span>`
  ).join('');

  document.getElementById('pcFooter').textContent =
    `${d.moves.length} movimientos · ${d.abilities.length} habilidades`;

  // Reset tabs
  document.querySelectorAll('.pc-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.pc-section').forEach(s => s.classList.remove('active'));
  document.querySelector('[data-tab="info"]').classList.add('active');
  document.getElementById('tab-info').classList.add('active');

  document.getElementById('pokeCard').classList.add('show');
}

function animateBars() {
  document.querySelectorAll('.stat-bar').forEach(bar => {
    const pct = Math.min((parseInt(bar.dataset.val) / 255) * 100, 100);
    bar.style.width = `${pct}%`;
  });
}