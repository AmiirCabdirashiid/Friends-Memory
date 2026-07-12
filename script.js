const STORAGE_KEY = 'school-friends-memories-v1';
const fallbackImage = 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=85';
const themeNames = { ocean: 'Ocean blue', nature: 'Nature green', purple: 'Purple dream', sunset: 'Sunset orange', dark: 'Dark mode' };
const seedMemories = [
  { id: 'seed-1', school: 'Riverside Academy', author: 'Amelia Carter', friends: ['Noah Benson', 'Lina Brooks', 'Priya Shah', 'Eli Bennett'], title: 'The last Friday bell', description: 'One final lunch under the old oak tree before everything changed.', quote: 'We were here. We mattered.', year: '2018', theme: 'ocean', date: '2025-06-08', image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=85' },
  { id: 'seed-2', school: 'Northfield High', author: 'Marcus Lee', friends: ['Sofia Grant', 'Theo Wright', 'Ava Cole'], title: 'Champions, finally', description: 'The rain didn’t matter. We had each other, the cup, and the loudest bus ride home.', quote: 'One team, every season.', year: '2020', theme: 'nature', date: '2025-05-13', image: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=900&q=85' },
  { id: 'seed-3', school: 'St. Catherine’s School', author: 'Zara Ahmed', friends: ['Jess Turner', 'Mia Jordan', 'Cleo Ward', 'Nia Fox'], title: 'After the final show', description: 'Curtain call felt like the start of something — and somehow it was.', quote: 'Take a bow, take a chance.', year: '2019', theme: 'purple', date: '2025-04-28', image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=85' },
  { id: 'seed-4', school: 'Eastwood College', author: 'Leo Martinez', friends: ['Ivy Adams', 'Ben Scott', 'Harry Miles'], title: 'The science fair crew', description: 'A cardboard volcano, a borrowed glue gun, and a friendship built at 2am.', quote: 'Curiosity got us here.', year: '2021', theme: 'sunset', date: '2025-03-21', image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=85' },
  { id: 'seed-5', school: 'Hawthorne School', author: 'Emily Rogers', friends: ['Grace Hall', 'Jamie King', 'Oliver Wood', 'Theo Rose', 'Max Stone'], title: 'All the ordinary magic', description: 'Not every memory needs a milestone. Sometimes the ordinary days are the ones we miss most.', quote: 'Same place, same people, forever different.', year: '2017', theme: 'dark', date: '2025-02-11', image: 'https://images.unsplash.com/photo-1506869640319-fe1a24fd76dc?auto=format&fit=crop&w=900&q=85' },
  { id: 'seed-6', school: 'Willowbrook Academy', author: 'Daniel Kim', friends: ['Samira Patel', 'Aiden Clark', 'Rory Green'], title: 'Summer break, 2016', description: 'The final photo before a long summer. We didn’t know how much was about to change.', quote: 'See you in September.', year: '2016', theme: 'ocean', date: '2025-01-05', image: 'https://images.unsplash.com/photo-1520857014576-2c4f4c972b57?auto=format&fit=crop&w=900&q=85' }
];

const grid = document.querySelector('#memory-grid');
const emptyState = document.querySelector('#empty-state');
const searchInput = document.querySelector('#search-input');
const sortFilter = document.querySelector('#sort-filter');
const themeFilter = document.querySelector('#theme-filter');
const createModal = document.querySelector('#create-modal');
const memoryModal = document.querySelector('#memory-modal');
const form = document.querySelector('#memory-form');
let memories = loadMemories();
let previousFocus = null;

function loadMemories() {
  try {
    const savedMemories = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    // The wall opens with examples only until someone creates their first real memory.
    return savedMemories.length ? savedMemories : [...seedMemories];
  } catch { return [...seedMemories]; }
}
function saveMemories() { localStorage.setItem(STORAGE_KEY, JSON.stringify(memories.filter(memory => !memory.id.startsWith('seed-')))); }
function escapeHtml(value = '') { const el = document.createElement('div'); el.textContent = value; return el.innerHTML; }
function formatDate(date) { return new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' }).format(new Date(date)); }
function filteredMemories() {
  const term = searchInput.value.trim().toLowerCase(); const theme = themeFilter.value;
  return memories.filter(m => theme === 'all' || m.theme === theme).filter(m => !term || [m.school, m.author, m.title, ...m.friends].join(' ').toLowerCase().includes(term)).sort((a, b) => sortFilter.value === 'oldest' ? new Date(a.date) - new Date(b.date) : new Date(b.date) - new Date(a.date));
}
function renderMemories() {
  const visible = filteredMemories(); emptyState.hidden = visible.length > 0;
  grid.innerHTML = visible.map((m, index) => `<article class="memory-card" data-memory-id="${m.id}" tabindex="0" role="button" aria-label="View memory: ${escapeHtml(m.title)}" style="animation-delay:${index * 45}ms"><div class="memory-card-image"><img src="${escapeHtml(m.image || fallbackImage)}" alt="Memory from ${escapeHtml(m.school)}" /><span class="theme-label">${themeNames[m.theme]}</span></div><div class="memory-card-body"><div class="memory-meta"><span>${formatDate(m.date)}</span><span>${m.friends.length + 1} friends</span></div><h3>${escapeHtml(m.title)}</h3><p class="school">${escapeHtml(m.school)} · ${escapeHtml(m.author)}</p><p class="snippet">${escapeHtml(m.description)}</p><div class="card-footer"><span>Class of ${escapeHtml(m.year)}</span><button type="button" tabindex="-1">View memory →</button></div></div></article>`).join('');
}
function openModal(modal) { previousFocus = document.activeElement; modal.hidden = false; document.body.classList.add('modal-open'); requestAnimationFrame(() => modal.querySelector('button, input, textarea, select')?.focus()); }
function closeModal(modal) { modal.hidden = true; document.body.classList.remove('modal-open'); previousFocus?.focus(); }
function openMemory(id) { const m = memories.find(item => item.id === id); if (!m) return; document.querySelector('#memory-modal-content').innerHTML = `<div class="memory-detail"><div class="detail-photo"><img src="${escapeHtml(m.image || fallbackImage)}" alt="Memory from ${escapeHtml(m.school)}" /></div><div class="detail-content"><p class="eyebrow"><span></span> Class of ${escapeHtml(m.year)} · ${themeNames[m.theme]}</p><h2 id="memory-modal-title">${escapeHtml(m.title)}</h2><p class="detail-byline">${escapeHtml(m.school)} · shared by ${escapeHtml(m.author)}</p><p class="detail-description">${escapeHtml(m.description)}</p>${m.quote ? `<blockquote class="detail-quote">“${escapeHtml(m.quote)}”</blockquote>` : ''}<div class="detail-friends"><h3>The people in this story</h3><div class="friend-pills">${[m.author, ...m.friends].map(friend => `<span>${escapeHtml(friend)}</span>`).join('')}</div></div></div></div>`; openModal(memoryModal); }
function showToast() { const toast = document.querySelector('#toast'); toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 3500); }

document.querySelectorAll('.js-create').forEach(button => button.addEventListener('click', () => openModal(createModal)));
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => closeModal(button.closest('.modal'))));
document.querySelector('#add-friend').addEventListener('click', () => { const input = document.createElement('input'); input.name = 'friend'; input.placeholder = 'Friend’s name'; document.querySelector('#friend-fields').append(input); input.focus(); });
document.querySelector('#photo-input').addEventListener('change', event => { const file = event.target.files[0]; if (!file) return; if (file.size > 5 * 1024 * 1024) { event.target.value = ''; alert('Please choose an image smaller than 5MB.'); return; } const reader = new FileReader(); reader.onload = () => { const preview = document.querySelector('#photo-preview'); preview.src = reader.result; preview.hidden = false; document.querySelector('#upload-text').textContent = 'Photo ready'; }; reader.readAsDataURL(file); });
form.addEventListener('submit', event => { event.preventDefault(); const data = new FormData(form); const newMemory = { id: `memory-${Date.now()}`, school: data.get('school').trim(), author: data.get('author').trim(), friends: data.getAll('friend').map(name => name.trim()).filter(Boolean), title: data.get('title').trim(), description: data.get('description').trim(), quote: data.get('quote').trim(), year: data.get('year'), theme: data.get('theme'), date: new Date().toISOString(), image: document.querySelector('#photo-preview').hidden ? fallbackImage : document.querySelector('#photo-preview').src };
  // Replace the starter examples with the user's own wall on the first save.
  memories = memories.filter(memory => !memory.id.startsWith('seed-'));
  memories.unshift(newMemory); saveMemories(); form.reset(); document.querySelector('#friend-fields').innerHTML = '<input required name="friend" placeholder="Friend’s name" />'; document.querySelector('#photo-preview').hidden = true; document.querySelector('#upload-text').textContent = 'Add a group photo'; closeModal(createModal); searchInput.value = ''; themeFilter.value = 'all'; sortFilter.value = 'newest'; renderMemories(); document.querySelector('#memories').scrollIntoView({ behavior: 'smooth', block: 'start' }); showToast(); });
grid.addEventListener('click', event => { const card = event.target.closest('.memory-card'); if (card) openMemory(card.dataset.memoryId); });
grid.addEventListener('keydown', event => { if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('.memory-card')) { event.preventDefault(); openMemory(event.target.dataset.memoryId); } });
searchInput.addEventListener('input', renderMemories);
[sortFilter, themeFilter].forEach(control => control.addEventListener('change', renderMemories));
document.addEventListener('keydown', event => { if (event.key === 'Escape') document.querySelectorAll('.modal:not([hidden])').forEach(closeModal); });
const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: .12 }); document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
document.querySelector('#current-year').textContent = new Date().getFullYear(); renderMemories();
