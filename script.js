/* ======================================================
   ELITE FC — script.js
   ====================================================== */

'use strict';

/* ============================================================
   STATE
   ============================================================ */
let players = JSON.parse(localStorage.getItem('elitefc_players') || '[]');
let cart    = [];
let playerCounter = players.length;

/* ============================================================
   NAVBAR — active link on scroll + hamburger
   ============================================================ */
const navLinks  = document.getElementById('navLinks');
const hamburger = document.getElementById('hamburger');
const sections  = document.querySelectorAll('section[id]');
const allLinks  = document.querySelectorAll('.nav-link');

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  hamburger.classList.toggle('open');
});

// Close mobile menu when a link is clicked
navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
  });
});

// Highlight active section in navbar
const observerOptions = {
  root: null,
  rootMargin: '-40% 0px -55% 0px',
  threshold: 0,
};
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      allLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      });
    }
  });
}, observerOptions);
sections.forEach(s => sectionObserver.observe(s));

/* ============================================================
   SIZE TAG — select on click
   ============================================================ */
document.querySelectorAll('.size-tag').forEach(tag => {
  tag.addEventListener('click', () => {
    // Deselect siblings in same card
    const card = tag.closest('.shirt-info');
    card.querySelectorAll('.size-tag').forEach(t => t.classList.remove('selected'));
    tag.classList.add('selected');
  });
});

/* ============================================================
   TOAST NOTIFICATION
   ============================================================ */
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ============================================================
   CART (Camisetas)
   ============================================================ */
function addToCart(name, price) {
  cart.push({ name, price, id: Date.now() + Math.random() });
  renderCart();
  showToast(`✅ ${name} agregada al carrito`);
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  renderCart();
}

function renderCart() {
  const cartItems   = document.getElementById('cartItems');
  const cartCount   = document.getElementById('cartCount');
  const cartTotal   = document.getElementById('cartTotal');
  const totalAmount = document.getElementById('totalAmount');
  const btnCheckout = document.getElementById('btnCheckout');

  cartCount.textContent = cart.length;

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="cart-empty">Tu carrito está vacío.</p>';
    cartTotal.style.display = 'none';
    btnCheckout.style.display = 'none';
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <span class="cart-item-name">🏷️ ${item.name}</span>
      <span class="cart-item-price">$${item.price}</span>
      <button class="cart-remove" onclick="removeFromCart(${item.id})" title="Eliminar">✕</button>
    </div>
  `).join('');

  const total = cart.reduce((acc, cur) => acc + cur.price, 0);
  totalAmount.textContent = `$${total}`;
  cartTotal.style.display = 'flex';
  btnCheckout.style.display = 'flex';
}

function checkout() {
  if (cart.length === 0) return;
  const total = cart.reduce((acc, cur) => acc + cur.price, 0);
  showToast(`🎉 Pedido realizado por $${total}. ¡Gracias!`);
  cart = [];
  renderCart();
}

/* ============================================================
   FORM VALIDATION & REGISTRATION
   ============================================================ */
const form        = document.getElementById('registroForm');
const formSuccess = document.getElementById('formSuccess');
const btnNuevo    = document.getElementById('btnNuevoRegistro');
const btnLimpiar  = document.getElementById('btnLimpiar');

// Validators
const validators = {
  nombre: (v) => {
    if (!v.trim()) return 'El nombre es requerido.';
    if (v.trim().length < 3) return 'Mínimo 3 caracteres.';
    return '';
  },
  edad: (v) => {
    if (!v) return 'La edad es requerida.';
    const n = parseInt(v);
    if (isNaN(n) || n < 6 || n > 30) return 'Edad debe ser entre 6 y 30 años.';
    return '';
  },
  posicion: (v) => v ? '' : 'Selecciona una posición.',
  categoria: (v) => v ? '' : 'Selecciona una categoría.',
  telefono: (v) => {
    if (!v.trim()) return 'El teléfono es requerido.';
    if (!/^[\d\s\-\+\(\)]{7,}$/.test(v.trim())) return 'Teléfono inválido.';
    return '';
  },
  email: (v) => {
    if (!v.trim()) return 'El correo es requerido.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) return 'Correo inválido.';
    return '';
  },
};

function setError(fieldId, msg) {
  const el  = document.getElementById(fieldId);
  const err = document.getElementById('error' + fieldId.charAt(0).toUpperCase() + fieldId.slice(1));
  if (msg) {
    el.classList.add('error');
    if (err) err.textContent = msg;
  } else {
    el.classList.remove('error');
    if (err) err.textContent = '';
  }
}

function validateField(id) {
  const el  = document.getElementById(id);
  const msg = validators[id] ? validators[id](el.value) : '';
  setError(id, msg);
  return msg === '';
}

// Real-time validation on blur
['nombre','edad','posicion','categoria','telefono','email'].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener('blur', () => validateField(id));
  el.addEventListener('input', () => {
    if (el.classList.contains('error')) validateField(id);
  });
});

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const fields = ['nombre','edad','posicion','categoria','telefono','email'];
  const valid  = fields.map(id => validateField(id)).every(Boolean);

  if (!valid) {
    showToast('⚠️ Corrige los errores antes de continuar.');
    return;
  }

  const player = {
    id:        Date.now(),
    numero:    ++playerCounter,
    nombre:    document.getElementById('nombre').value.trim(),
    edad:      parseInt(document.getElementById('edad').value),
    posicion:  document.getElementById('posicion').value,
    categoria: document.getElementById('categoria').value,
    telefono:  document.getElementById('telefono').value.trim(),
    email:     document.getElementById('email').value.trim(),
    tutor:     document.getElementById('tutor').value.trim(),
    notas:     document.getElementById('notas').value.trim(),
    fecha:     new Date().toLocaleDateString('es-MX'),
  };

  players.push(player);
  savePlayers();
  renderPlayers();

  // Show success state
  form.style.display = 'none';
  formSuccess.style.display = 'block';
  formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

btnNuevo.addEventListener('click', () => {
  form.reset();
  form.style.display = 'flex';
  formSuccess.style.display = 'none';
  ['nombre','edad','posicion','categoria','telefono','email'].forEach(id => setError(id, ''));
});

btnLimpiar.addEventListener('click', () => {
  ['nombre','edad','posicion','categoria','telefono','email'].forEach(id => setError(id, ''));
});

/* ============================================================
   PLAYERS RENDERING
   ============================================================ */
function savePlayers() {
  localStorage.setItem('elitefc_players', JSON.stringify(players));
}

function getPositionEmoji(pos) {
  const map = {
    'Portero': '🧤',
    'Defensa Central': '🛡️',
    'Lateral Derecho': '➡️',
    'Lateral Izquierdo': '⬅️',
    'Mediocampista Defensivo': '⚙️',
    'Mediocampista Ofensivo': '🎯',
    'Extremo Derecho': '🏃',
    'Extremo Izquierdo': '🏃',
    'Delantero Centro': '⚽',
  };
  return map[pos] || '⚽';
}

function deletePlayer(id) {
  if (!confirm('¿Eliminar este jugador del registro?')) return;
  players = players.filter(p => p.id !== id);
  savePlayers();
  renderPlayers();
  showToast('🗑️ Jugador eliminado.');
}

function renderPlayers(filter = '') {
  const grid       = document.getElementById('playersGrid');
  const emptyState = document.getElementById('emptyState');
  const count      = document.getElementById('playersCount');

  const filtered = players.filter(p => {
    const q = filter.toLowerCase();
    return (
      p.nombre.toLowerCase().includes(q) ||
      p.posicion.toLowerCase().includes(q) ||
      p.categoria.toLowerCase().includes(q)
    );
  });

  count.textContent = filtered.length;

  // Remove existing player cards (keep empty-state node)
  grid.querySelectorAll('.player-card').forEach(c => c.remove());

  if (filtered.length === 0) {
    emptyState.style.display = 'flex';
    emptyState.style.flexDirection = 'column';
    emptyState.style.alignItems = 'center';
    if (filter && players.length > 0) {
      emptyState.querySelector('h3').textContent = 'Sin resultados';
      emptyState.querySelector('p').textContent  = `No se encontraron jugadores con "${filter}".`;
    } else {
      emptyState.querySelector('h3').textContent = 'No hay jugadores inscritos';
      emptyState.querySelector('p').innerHTML    = 'Ve a la sección de <a href="#inscripcion">Inscripción</a> para registrar el primer jugador.';
    }
    return;
  }

  emptyState.style.display = 'none';

  filtered.forEach((p, i) => {
    const card = document.createElement('div');
    card.className = 'player-card';
    card.style.animationDelay = `${i * 0.06}s`;
    card.innerHTML = `
      <span class="player-num">#${p.numero}</span>
      <div class="player-avatar">${getPositionEmoji(p.posicion)}</div>
      <h4>${escapeHtml(p.nombre)}</h4>
      <span class="player-pos">${escapeHtml(p.posicion)}</span>
      <div class="player-meta">
        <span>🎂 ${p.edad} años</span>
        <span>📂 ${escapeHtml(p.categoria)}</span>
        <span>📅 ${p.fecha}</span>
        ${p.tutor ? `<span>👨‍👩‍👦 ${escapeHtml(p.tutor)}</span>` : ''}
      </div>
      <button class="player-delete" onclick="deletePlayer(${p.id})" title="Eliminar jugador">🗑️</button>
    `;
    grid.appendChild(card);
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

/* ============================================================
   SEARCH PLAYERS
   ============================================================ */
const searchInput = document.getElementById('searchPlayers');
let searchTimeout;
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    renderPlayers(searchInput.value);
  }, 250);
});

/* ============================================================
   INIT
   ============================================================ */
renderPlayers();
renderCart();
