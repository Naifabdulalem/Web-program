let docs = JSON.parse(localStorage.getItem('dark_docs') || '[]');
let editingId = null;

function save() {
  localStorage.setItem('dark_docs', JSON.stringify(docs));
}

function renderDocs() {
  const list = document.getElementById('docList');
  const badge = document.getElementById('countBadge');
  badge.textContent = docs.length;

  if (docs.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <i class="ti ti-file-description"></i>
        </div>
        <p>No documents saved yet.</p>
        <span>Save your first document above to get started.</span>
      </div>`;
    return;
  }

  list.innerHTML = `<div class="doc-list">
    ${docs.map(d => `
      <div class="doc-card">
        <div class="doc-card-body">
          <div class="doc-title">${esc(d.title) || 'Untitled'}</div>
          <div class="doc-preview">${esc(d.content).slice(0, 80) || 'No content'}${d.content.length > 80 ? '...' : ''}</div>
          <div class="doc-meta">${d.date}</div>
        </div>
        <div class="doc-actions">
          <button class="btn-edit" onclick="editDoc('${d.id}')">
            <i class="ti ti-edit"></i> Edit
          </button>
          <button class="btn-delete" onclick="deleteDoc('${d.id}')">
            <i class="ti ti-trash"></i>
          </button>
        </div>
      </div>`).join('')}
  </div>`;
}

function esc(s) {
  return (s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function saveDoc() {
  const title = document.getElementById('titleInput').value.trim();
  const content = document.getElementById('contentInput').value.trim();

  if (!title && !content) {
    toast('Add a title or content first', 'red');
    return;
  }

  if (editingId) {
    const idx = docs.findIndex(d => d.id === editingId);
    if (idx > -1) {
      docs[idx] = { ...docs[idx], title, content, date: now() };
    }
    editingId = null;
    document.querySelector('.btn-save').innerHTML =
      '<i class="ti ti-device-floppy"></i> Save Document';
  } else {
    docs.unshift({ id: Date.now().toString(), title, content, date: now() });
  }

  save();
  renderDocs();
  clearEditor();
  toast('Document saved', 'green');
}

function editDoc(id) {
  const d = docs.find(x => x.id === id);
  if (!d) return;

  document.getElementById('titleInput').value = d.title;
  document.getElementById('contentInput').value = d.content;
  editingId = id;
  document.querySelector('.btn-save').innerHTML =
    '<i class="ti ti-check"></i> Update Document';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteDoc(id) {
  docs = docs.filter(d => d.id !== id);
  save();
  renderDocs();
  toast('Document deleted', 'red');
}

function clearEditor() {
  document.getElementById('titleInput').value = '';
  document.getElementById('contentInput').value = '';
  editingId = null;
  document.querySelector('.btn-save').innerHTML =
    '<i class="ti ti-device-floppy"></i> Save Document';
  document.getElementById('aiOutput').style.display = 'none';
}

function improveWriting() {
  const txt = document.getElementById('contentInput').value.trim();
  if (!txt) { toast('Write something first', 'red'); return; }

  const improved = txt
    .replace(/\bi\b/g, 'I')
    .replace(/\s+/g, ' ')
    .replace(/([.!?])\s*(\w)/g, (m, p, q) => p + ' ' + q.toUpperCase())
    .replace(/\b(very|really|quite)\s/gi, '')
    .trim();

  const out = document.getElementById('aiOutput');
  document.getElementById('aiLabel').textContent = 'Improved Writing';
  document.getElementById('aiLabel').style.color = 'var(--green)';
  document.getElementById('aiText').textContent =
    improved + (improved.slice(-1).match(/[.!?]/) ? '' : '.');
  out.style.borderLeftColor = 'var(--green)';
  out.style.display = 'block';
}

function summarizeDoc() {
  const txt = document.getElementById('contentInput').value.trim();
  if (!txt) { toast('Write something first', 'red'); return; }

  const sentences = txt.match(/[^.!?]+[.!?]+/g) || [txt];
  const summary = sentences.slice(0, 2).join(' ').trim();
  const wc = txt.split(/\s+/).filter(Boolean).length;
  const swc = summary.split(/\s+/).filter(Boolean).length;

  const out = document.getElementById('aiOutput');
  document.getElementById('aiLabel').textContent = 'Summary';
  document.getElementById('aiLabel').style.color = 'var(--purple)';
  document.getElementById('aiText').textContent =
    `${summary} [${wc} words reduced to ${swc} words]`;
  out.style.borderLeftColor = 'var(--purple)';
  out.style.display = 'block';
}

function now() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function toast(msg, type) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.background = type === 'red' ? '#2a1a1a' : '#1e2a1a';
  t.style.borderColor = type === 'red' ? 'var(--danger)' : 'var(--green)';
  t.style.color = type === 'red' ? 'var(--danger)' : 'var(--green)';
  t.style.opacity = '1';
  setTimeout(() => t.style.opacity = '0', 2000);
}

renderDocs();