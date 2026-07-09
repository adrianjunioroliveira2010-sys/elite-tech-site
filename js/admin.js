// ============================================
// Painel Admin — Elite Tech
// Usa o repositório do GitHub como "banco de dados"
// ============================================

const OWNER = 'adrianjunioroliveira2010-sys';
const REPO = 'elite-tech-site';
const BRANCH = 'main';
const DATA_PATH = 'data/projects.json';
const API_BASE = `https://api.github.com/repos/${OWNER}/${REPO}`;

let token = null;

// ---------- Helpers ----------
function b64EncodeUnicode(str) {
  return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) => String.fromCharCode('0x' + p1)));
}

function b64DecodeUnicode(str) {
  return decodeURIComponent(atob(str).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
}

function slugify(text) {
  return text
    .toString()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function ghHeaders() {
  return {
    'Authorization': `Bearer ${token}`,
    'Accept': 'application/vnd.github+json'
  };
}

function setStatus(el, type, message) {
  el.className = `status-box show ${type}`;
  el.textContent = message;
}

// Reduz o tamanho da imagem antes de enviar (evita repositório pesado)
function resizeImage(file, maxWidth = 1600, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl.split(',')[1]); // só o base64, sem o prefixo
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ---------- GitHub API ----------
async function getFile(path) {
  const res = await fetch(`${API_BASE}/contents/${path}?ref=${BRANCH}`, { headers: ghHeaders() });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Erro ao ler ${path} (${res.status})`);
  return res.json();
}

async function putFile(path, contentBase64, message, sha) {
  const body = { message, content: contentBase64, branch: BRANCH };
  if (sha) body.sha = sha;

  const res = await fetch(`${API_BASE}/contents/${path}`, {
    method: 'PUT',
    headers: { ...ghHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Erro ao salvar ${path} (${res.status})`);
  }
  return res.json();
}

async function deleteFile(path, sha, message) {
  const res = await fetch(`${API_BASE}/contents/${path}`, {
    method: 'DELETE',
    headers: { ...ghHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, sha, branch: BRANCH })
  });
  if (!res.ok) throw new Error(`Erro ao excluir ${path}`);
}

async function loadProjects() {
  const file = await getFile(DATA_PATH);
  if (!file) return { projects: [], sha: null };
  const json = b64DecodeUnicode(file.content.replace(/\n/g, ''));
  return { projects: JSON.parse(json || '[]'), sha: file.sha };
}

async function saveProjects(projects, sha, message) {
  const contentBase64 = b64EncodeUnicode(JSON.stringify(projects, null, 2));
  return putFile(DATA_PATH, contentBase64, message, sha);
}

// ---------- UI ----------
const connectBtn = document.getElementById('connectBtn');
const tokenInput = document.getElementById('tokenInput');
const connectStatus = document.getElementById('connectStatus');
const formCard = document.getElementById('formCard');
const listCard = document.getElementById('listCard');
const adminList = document.getElementById('adminList');
const projectForm = document.getElementById('projectForm');
const formStatus = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');

async function renderList() {
  setStatus(connectStatus, 'loading', 'Carregando projetos...');
  try {
    const { projects } = await loadProjects();
    adminList.innerHTML = '';

    if (projects.length === 0) {
      adminList.innerHTML = '<p class="admin-empty">Nenhum projeto publicado ainda.</p>';
    } else {
      projects.forEach((p, index) => {
        const item = document.createElement('div');
        item.className = 'admin-item';
        item.innerHTML = `
          <img src="${p.imagem}" alt="${p.nome}">
          <div class="admin-item__info">
            <strong>${p.nome}</strong>
            <span>${p.descricao}</span>
          </div>
          <button type="button" class="admin-item__delete" data-index="${index}">Excluir</button>
        `;
        adminList.appendChild(item);
      });
    }

    connectStatus.className = 'status-box';
    formCard.style.display = 'block';
    listCard.style.display = 'block';
  } catch (err) {
    setStatus(connectStatus, 'err', `Não consegui carregar: ${err.message}`);
  }
}

connectBtn.addEventListener('click', async () => {
  const value = tokenInput.value.trim();
  if (!value) {
    setStatus(connectStatus, 'err', 'Cole um token válido.');
    return;
  }
  token = value;
  await renderList();
});

projectForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  submitBtn.disabled = true;

  const nome = document.getElementById('p_nome').value.trim();
  const descricao = document.getElementById('p_descricao').value.trim();
  const fileInput = document.getElementById('p_imagem');
  const file = fileInput.files[0];

  if (!nome || !descricao || !file) {
    setStatus(formStatus, 'err', 'Preencha todos os campos.');
    submitBtn.disabled = false;
    return;
  }

  try {
    setStatus(formStatus, 'loading', 'Enviando imagem...');
    const imageBase64 = await resizeImage(file);
    const slug = `${slugify(nome)}-${Date.now()}`;
    const imagePath = `assets/portfolio/${slug}.jpg`;

    await putFile(imagePath, imageBase64, `Add project image: ${nome}`);

    setStatus(formStatus, 'loading', 'Salvando dados do projeto...');
    const { projects, sha } = await loadProjects();
    projects.push({ nome, descricao, imagem: imagePath });
    await saveProjects(projects, sha, `Add project: ${nome}`);

    setStatus(formStatus, 'ok', `"${nome}" publicado! Aparece no site em ~1 minuto.`);
    projectForm.reset();
    await renderList();
  } catch (err) {
    setStatus(formStatus, 'err', `Erro: ${err.message}`);
  } finally {
    submitBtn.disabled = false;
  }
});

adminList.addEventListener('click', async (e) => {
  const btn = e.target.closest('.admin-item__delete');
  if (!btn) return;

  if (!confirm('Tem certeza que quer excluir este projeto?')) return;

  const index = Number(btn.dataset.index);
  btn.disabled = true;
  btn.textContent = 'Excluindo...';

  try {
    const { projects, sha } = await loadProjects();
    const removed = projects[index];
    projects.splice(index, 1);
    await saveProjects(projects, sha, `Remove project: ${removed.nome}`);

    // tenta apagar a imagem também (não trava o fluxo se falhar)
    try {
      const imgFile = await getFile(removed.imagem);
      if (imgFile) await deleteFile(removed.imagem, imgFile.sha, `Remove image: ${removed.nome}`);
    } catch (_) { /* ignora erro de limpeza de imagem */ }

    await renderList();
  } catch (err) {
    alert(`Erro ao excluir: ${err.message}`);
    btn.disabled = false;
    btn.textContent = 'Excluir';
  }
});
