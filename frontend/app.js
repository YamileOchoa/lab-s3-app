const API = 'http://localhost:3000';
const MAX_SIZE_MB = 5;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

// Mostrar nombre del archivo seleccionado
document.getElementById('file').addEventListener('change', () => {
    const file = document.getElementById('file').files[0];
    document.getElementById('fileName').textContent = file ? file.name : 'Sin archivo';
});

document.getElementById('uploadBtn').addEventListener('click', async () => {
    const file = document.getElementById('file').files[0];
    if (!file) return showStatus('Selecciona un archivo primero.', 'error');

    //if (!ALLOWED.includes(file.type))
    //return showStatus('Tipo no permitido. Solo JPG, PNG o WEBP.', 'error');
    if (file.size > MAX_SIZE_MB * 1024 * 1024)
        return showStatus('Archivo demasiado grande. Máximo 5 MB.', 'error');

    const btn = document.getElementById('uploadBtn');
    btn.textContent = 'Subiendo...';
    btn.disabled = true;

    try {
        // 1) Pedir presigned URL al backend
        const res = await fetch(`${API}/api/upload-url`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                filename: file.name,
                contentType: file.type,
                sizeBytes: file.size
            })
        });
        const { uploadUrl } = await res.json();

        // 2) PUT directo a S3
        await fetch(uploadUrl, {
            method: 'PUT',
            headers: { 'Content-Type': file.type },
            body: file
        });

        showStatus('✓ Imagen subida correctamente.', 'success');
        document.getElementById('fileName').textContent = 'Sin archivo';
        document.getElementById('file').value = '';
        loadGallery();
    } catch (e) {
        showStatus('Error al subir la imagen. Intenta de nuevo.', 'error');
    } finally {
        btn.textContent = 'Subir';
        btn.disabled = false;
    }
});

function showStatus(msg, type) {
    const el = document.getElementById('status');
    el.textContent = msg;
    el.className = type;
}

async function loadGallery() {
    const gallery = document.getElementById('gallery');
    gallery.innerHTML = '<div class="spinner"></div>';

    const res = await fetch(`${API}/api/images`);
    const items = await res.json();

    document.getElementById('count').textContent = `${items.length} archivo${items.length !== 1 ? 's' : ''}`;

    if (items.length === 0) {
        gallery.innerHTML = `
      <div class="empty">
        <div style="font-size:2rem">🖼️</div>
        <p>Aún no hay imágenes subidas.</p>
      </div>`;
        return;
    }

    gallery.innerHTML = items.map(i => {
        const shortName = i.key.split('/').pop().substring(0, 30);
        return `
      <div class="card">
        <img src="${i.url}" alt="${shortName}" loading="lazy">
        <div class="card-footer">
          <span class="card-name">${shortName}</span>
          <button class="btn-delete" onclick="del('${i.key}')">Eliminar</button>
        </div>
      </div>`;
    }).join('');
}

async function del(key) {
    if (!confirm('¿Eliminar esta imagen?')) return;
    await fetch(`${API}/api/images/${encodeURIComponent(key)}`, { method: 'DELETE' });
    loadGallery();
}

loadGallery();