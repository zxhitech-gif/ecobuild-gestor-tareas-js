const API_URL = '/api';

const authSection = document.getElementById('auth-section');
const crudSection = document.getElementById('crud-section');
const userInfo = document.getElementById('user-info');
const welcomeMsg = document.getElementById('welcome-msg');
const itemsList = document.getElementById('items-list');

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const itemForm = document.getElementById('item-form');
const cancelBtn = document.getElementById('cancel-btn');

let token = localStorage.getItem('token');
let currentUser = JSON.parse(localStorage.getItem('user'));

function updateUI() {
  if (token && currentUser) {
    authSection.classList.add('hidden');
    crudSection.classList.remove('hidden');
    userInfo.classList.remove('hidden');
    welcomeMsg.textContent = `Usuario: ${currentUser.username}`;
  } else {
    authSection.classList.remove('hidden');
    crudSection.classList.add('hidden');
    userInfo.classList.add('hidden');
  }
  fetchItems();
}

async function fetchItems() {
  try {
    const res = await fetch(`${API_URL}/items`);
    const items = await res.json();
    itemsList.innerHTML = '';
    items.forEach(item => {
      const card = document.createElement('div');
      card.className = 'item-card';
      card.innerHTML = `
        <div>
          <h3>${item.title}</h3>
          <span class="badge">${item.category || 'General'}</span>
          <p style="margin-top:0.5rem;">${item.description}</p>
        </div>
        ${token ? `
        <div>
          <button class="btn-edit" onclick="editItem('${item._id}', '${item.title.replace(/'/g, "\\'")}', '${item.category.replace(/'/g, "\\'")}', '${item.description.replace(/'/g, "\\'")}')">Editar</button>
          <button class="btn-danger" onclick="deleteItem('${item._id}')">Eliminar</button>
        </div>` : ''}
      `;
      itemsList.appendChild(card);
    });
  } catch (err) {
    console.error('Error cargando elementos:', err);
  }
}

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('reg-username').value;
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;

  const res = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password })
  });
  const data = await res.json();
  alert(data.message || data.error);
  if (res.ok) registerForm.reset();
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (res.ok) {
    token = data.token;
    currentUser = data.user;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(currentUser));
    loginForm.reset();
    updateUI();
  } else {
    alert(data.message || 'Error al iniciar sesión');
  }
});

document.getElementById('logout-btn').addEventListener('click', () => {
  token = null;
  currentUser = null;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  updateUI();
});

itemForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('item-id').value;
  const title = document.getElementById('item-title').value;
  const category = document.getElementById('item-category').value;
  const description = document.getElementById('item-description').value;

  const method = id ? 'PUT' : 'POST';
  const url = id ? `${API_URL}/items/${id}` : `${API_URL}/items`;

  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ title, category, description })
  });

  if (res.ok) {
    resetForm();
    fetchItems();
  } else {
    const data = await res.json();
    alert(data.message || 'Error al guardar');
  }
});

window.editItem = (id, title, category, description) => {
  document.getElementById('item-id').value = id;
  document.getElementById('item-title').value = title;
  document.getElementById('item-category').value = category;
  document.getElementById('item-description').value = description;
  document.getElementById('form-title').textContent = 'Editar Elemento';
  cancelBtn.classList.remove('hidden');
};

window.deleteItem = async (id) => {
  if (!confirm('¿Eliminar este elemento?')) return;
  const res = await fetch(`${API_URL}/items/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (res.ok) fetchItems();
};

function resetForm() {
  itemForm.reset();
  document.getElementById('item-id').value = '';
  document.getElementById('form-title').textContent = 'Agregar Nuevo Elemento';
  cancelBtn.classList.add('hidden');
}

cancelBtn.addEventListener('click', resetForm);
updateUI();