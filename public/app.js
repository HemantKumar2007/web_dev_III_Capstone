const API = '/api';
let token = localStorage.getItem('bms_token') || '';
let currentUser = null;
let selectedShow = null;
let authMode = 'login';
let socket;
const $ = id => document.getElementById(id);
const headers = () => ({ 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) });
async function request(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { ...headers(), ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Something went wrong.');
  return data;
}
function toast(message) { const el = $('toast'); el.textContent = message; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2800); }
function money(value) { return `₹${Number(value).toLocaleString('en-IN')}`; }
function dateText(value) { return new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }); }
function escapeHTML(value='') { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function setAuthUI() {
  $('loginOpen').classList.toggle('hidden', !!currentUser); $('registerOpen').classList.toggle('hidden', !!currentUser);
  $('logoutBtn').classList.toggle('hidden', !currentUser); $('myBookingsLink').classList.toggle('hidden', !currentUser);
  $('userGreeting').textContent = currentUser ? `Hi, ${currentUser.name.split(' ')[0]}` : '';
  $('my-bookings').classList.toggle('hidden', !currentUser); $('adminPanel').classList.toggle('hidden', currentUser?.role !== 'admin');
}
async function loadMe() { if (!token) { currentUser = null; setAuthUI(); return; } try { currentUser = (await request(`${API}/auth/me`)).user; } catch { token=''; localStorage.removeItem('bms_token'); currentUser=null; } setAuthUI(); if (currentUser) { connectSocket(); loadBookings(); } }
function connectSocket() {
  if (socket) socket.disconnect(); socket = io({ auth: { token } });
  socket.on('show:seats-updated', data => { const card = document.querySelector(`[data-show-id="${data.showId}"] .seats`); if (card) card.textContent = `${data.availableSeats} seats left`; });
  socket.on('show:updated', () => loadShows()); socket.on('chat:message', data => toast(`${data.user}: ${data.message}`));
}
async function loadShows() {
  const params = new URLSearchParams(); if ($('searchInput').value.trim()) params.set('search', $('searchInput').value.trim()); if ($('categoryFilter').value) params.set('category', $('categoryFilter').value); if ($('cityFilter').value.trim()) params.set('city', $('cityFilter').value.trim());
  $('eventsGrid').innerHTML = '<div class="loading">Finding experiences...</div>';
  try { const data = await request(`${API}/shows?${params}`); renderShows(data.shows); } catch (e) { $('eventsGrid').innerHTML = `<div class="empty">${escapeHTML(e.message)}. Start the server and seed sample events.</div>`; }
}
function renderShows(shows) {
  if (!shows.length) { $('eventsGrid').innerHTML = '<div class="empty">No events found. Try another search.</div>'; return; }
  $('eventsGrid').innerHTML = shows.map(show => `<article class="event-card" data-show-id="${show._id}"><div class="event-image">${show.image ? `<img src="${escapeHTML(show.image)}" alt="${escapeHTML(show.title)}" onerror="this.style.display='none'">` : ''}<span class="category">${escapeHTML(show.category)}</span></div><div class="event-body"><h3>${escapeHTML(show.title)}</h3><p class="event-desc">${escapeHTML(show.description)}</p><div class="event-meta"><span>⌖ ${escapeHTML(show.venue)}, ${escapeHTML(show.city)}</span><span>◷ ${dateText(show.date)}</span></div><div class="event-bottom"><div><div class="price">${money(show.price)} <small>/ ticket</small></div><small class="muted seats">${show.availableSeats} seats left</small></div><button class="btn btn-primary" data-book="${show._id}" ${show.availableSeats < 1 ? 'disabled' : ''}>Book now</button></div></div></article>`).join('');
  document.querySelectorAll('[data-book]').forEach(btn => btn.addEventListener('click', () => openBooking(shows.find(s => s._id === btn.dataset.book))));
}
function openAuth(mode) { authMode = mode; $('authTitle').textContent = mode === 'login' ? 'Log in' : 'Create account'; $('authSubmit').textContent = mode === 'login' ? 'Log in' : 'Create account'; $('nameField').classList.toggle('hidden', mode === 'login'); $('authForm').elements.name.required = mode === 'register'; $('switchAuth').innerHTML = mode === 'login' ? 'New here? <button type="button">Create an account</button>' : 'Already a member? <button type="button">Log in</button>'; $('switchAuth').querySelector('button').onclick = () => openAuth(mode === 'login' ? 'register' : 'login'); $('authMessage').textContent = ''; $('authModal').classList.remove('hidden'); }
async function handleAuth(e) { e.preventDefault(); const form = Object.fromEntries(new FormData(e.target)); $('authMessage').textContent = 'Please wait...'; try { const data = await request(`${API}/auth/${authMode}`, { method: 'POST', body: JSON.stringify(form) }); token = data.token; localStorage.setItem('bms_token', token); currentUser = data.user; $('authModal').classList.add('hidden'); setAuthUI(); connectSocket(); toast(`Welcome${currentUser.name ? `, ${currentUser.name}` : ''}!`); loadBookings(); } catch (err) { $('authMessage').textContent = err.message; } }
function openBooking(show) { if (!currentUser) return openAuth('login'); selectedShow = show; $('bookingTitle').textContent = show.title; $('bookingMeta').textContent = `${show.venue}, ${show.city} · ${money(show.price)} per ticket · ${show.availableSeats} seats left`; $('ticketQuantity').max = Math.min(10, show.availableSeats); $('ticketQuantity').value = 1; updateTotal(); $('bookingMessage').textContent = ''; $('bookingModal').classList.remove('hidden'); if (socket) socket.emit('chat:join', { showId: show._id }); }
function updateTotal() { if (selectedShow) $('bookingTotal').textContent = money(selectedShow.price * Number($('ticketQuantity').value || 0)); }
async function handleBooking(e) { e.preventDefault(); if (!selectedShow) return; $('bookingMessage').textContent = 'Confirming booking...'; try { const data = await request(`${API}/bookings/${selectedShow._id}`, { method: 'POST', body: JSON.stringify({ quantity: Number($('ticketQuantity').value) }) }); $('bookingModal').classList.add('hidden'); toast(`Booking confirmed: ${data.booking.bookingCode}`); loadShows(); loadBookings(); } catch (err) { $('bookingMessage').textContent = err.message; } }
async function loadBookings() { if (!currentUser) return; try { const { bookings } = await request(`${API}/bookings/mine`); $('bookingsList').innerHTML = bookings.length ? bookings.map(b => `<div class="booking-row"><div><h3>${escapeHTML(b.show?.title || 'Event')}</h3><p>${b.show ? `${escapeHTML(b.show.venue)}, ${escapeHTML(b.show.city)} · ${dateText(b.show.date)}` : ''} · ${b.quantity} ticket(s) · ${money(b.totalAmount)}</p><span class="booking-code">${escapeHTML(b.bookingCode)} · ${b.status.toUpperCase()}</span></div>${b.status === 'confirmed' ? `<button class="btn btn-ghost" data-cancel="${b._id}">Cancel booking</button>` : '<span class="muted">Cancelled</span>'}</div>`).join('') : '<div class="empty">You have no bookings yet.</div>'; document.querySelectorAll('[data-cancel]').forEach(btn => btn.onclick = async () => { if (!confirm('Cancel this booking?')) return; try { await request(`${API}/bookings/${btn.dataset.cancel}/cancel`, { method: 'PATCH' }); toast('Booking cancelled.'); loadBookings(); loadShows(); } catch(e) { toast(e.message); } }); } catch(e) { $('bookingsList').textContent = e.message; } }
async function createShow(e) { e.preventDefault(); const raw = Object.fromEntries(new FormData(e.target)); raw.price = Number(raw.price); raw.totalSeats = Number(raw.totalSeats); try { await request(`${API}/shows`, { method: 'POST', body: JSON.stringify(raw) }); e.target.reset(); toast('Event published successfully.'); loadShows(); } catch(err) { toast(err.message); } }
$('loginOpen').onclick = () => openAuth('login'); $('registerOpen').onclick = () => openAuth('register'); $('logoutBtn').onclick = () => { token=''; currentUser=null; localStorage.removeItem('bms_token'); if(socket) socket.disconnect(); setAuthUI(); toast('You have logged out.'); };
$('authForm').onsubmit = handleAuth; $('bookingForm').onsubmit = handleBooking; $('ticketQuantity').oninput = updateTotal; $('showForm').onsubmit = createShow;
$('searchInput').oninput = debounce(loadShows, 300); $('categoryFilter').onchange = loadShows; $('cityFilter').oninput = debounce(loadShows, 300);
document.querySelectorAll('[data-close]').forEach(btn => btn.onclick = () => $(btn.dataset.close).classList.add('hidden')); document.querySelectorAll('.modal').forEach(m => m.addEventListener('click', e => { if(e.target === m) m.classList.add('hidden'); }));
function debounce(fn, wait) { let timer; return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), wait); }; }
$('year').textContent = new Date().getFullYear();
const params = new URLSearchParams(location.search); if (params.has('token')) { token = params.get('token'); localStorage.setItem('bms_token', token); history.replaceState({}, '', '/'); }
loadMe().then(loadShows);
