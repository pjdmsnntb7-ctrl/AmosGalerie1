let adminState = { items: [] };
let uploadedPhotosTemp = [];
let uploadedTileTemp = null;

const initialArchitectureBackup = [
    { id: "autorske-foto", parentId: "root", name: "Autorské fotografie", tileImg: "Podklady/Auta.png", type: "category" },
    { id: "zajimava-mista", parentId: "root", name: "Zajímavá místa", tileImg: "Podklady/Cestovani.png", type: "category" },
    { id: "rostliny", parentId: "root", name: "Rostliny", tileImg: "Podklady/Rostliny.png", type: "category" },
    { id: "priroda", parentId: "autorske-foto", name: "Příroda", tileImg: "Podklady/SubPriroda.png", type: "album", photos: [] },
    { id: "mesta", parentId: "autorske-foto", name: "Města", tileImg: "Podklady/SubMesta.png", type: "album", photos: [] },
    { id: "lide", parentId: "autorske-foto", name: "Lidé", tileImg: "Podklady/SubLide.png", type: "album", photos: [] },
    { id: "architektura", parentId: "autorske-foto", name: "Architektura", tileImg: "Podklady/SubArchitektura.png", type: "album", photos: [] },
    { id: "usa", parentId: "zajimava-mista", name: "USA", tileImg: "Podklady/CountryWebUSA.png", type: "category" },
    { id: "nemecko", parentId: "zajimava-mista", name: "Německo", tileImg: "Podklady/CountryWebDE.png", type: "album", photos: [] },
    { id: "velka-britanie", parentId: "zajimava-mista", name: "Velká Británie", tileImg: "Podklady/CountryWebENG.png", type: "album", photos: [] },
    { 
        id: "montana", 
        parentId: "usa", 
        name: "Montana", 
        tileImg: "Podklady/SubMontana.png", 
        type: "album", 
        photos: [
            { img: "Podklady/IMG_0896.jpeg", desc: "Pohled na krajinu a cestu" },
            { img: "Podklady/IMG_0960.jpeg", desc: "Americká příroda státu Montana" },
            { img: "Podklady/IMG_1052.jpeg", desc: "Městská architektura a ulice" },
            { img: "Podklady/IMG_1274.jpeg", desc: "Interiér / detailní pohled na výšku" }
        ] 
    },
    { id: "california", parentId: "usa", name: "California", tileImg: "Podklady/SubCalifornia.png", type: "album", photos: [] },
    { id: "idaho", parentId: "usa", name: "Idaho", tileImg: "Podklady/SubIdaho.png", type: "album", photos: [] }
];

document.getElementById('admin-login-btn').addEventListener('click', () => {
    const pwd = document.getElementById('admin-password-input').value;
    if (pwd === 'admin_Amos2026') {
        document.getElementById('admin-auth-page').classList.add('hidden');
        document.getElementById('admin-dashboard-page').classList.remove('hidden');
        loadAdminTree();
        setupDragAndDrop();
    } else {
        alert('Nesprávné heslo administrátora!');
    }
});

function loadAdminTree() {
    const savedData = localStorage.getItem('amos_gallery_tree_v2');
    if (savedData) {
        adminState.items = JSON.parse(savedData);
    } else {
        adminState.items = initialArchitectureBackup;
        localStorage.setItem('amos_gallery_tree_v2', JSON.stringify(initialArchitectureBackup));
    }
    renderAdminTree();
    populateParentDropdown();
}

function renderAdminTree() {
    const container = document.getElementById('admin-tree-list');
    container.innerHTML = '';

    const roots = adminState.items.filter(i => i.parentId === "root");
    
    roots.forEach(root => {
        const rItem = document.createElement('div');
        rItem.className = 'admin-country-item';
        rItem.style.borderLeft = "5px solid #28bebe";
        rItem.innerHTML = `
            <div class="admin-country-info">
                <img class="admin-country-tile-preview" src="${root.tileImg || 'https://picsum.photos/50/50'}">
                <span><b>[Úroveň 1] ${root.name}</b></span>
            </div>
            <button class="btn-danger" onclick="deleteItem('${root.id}')">Smazat</button>
        `;
        container.appendChild(rItem);

        // Úroveň 2
        const subs = adminState.items.filter(i => i.parentId === root.id);
        subs.forEach(sub => {
            const sItem = document.createElement('div');
            sItem.className = 'admin-country-item';
            sItem.style.marginLeft = "25px";
            sItem.style.background = "#ffffff";
            sItem.innerHTML = `
                <div class="admin-country-info">
                    <img class="admin-country-tile-preview" src="${sub.tileImg || 'https://picsum.photos/50/50'}">
                    <span><b>[Úroveň 2]</b> ${sub.name} (${sub.type === 'category' ? 'Složka' : 'Album'})</span>
                </div>
                <button class="btn-danger" onclick="deleteItem('${sub.id}')">Smazat</button>
            `;
            container.appendChild(sItem);

            // Úroveň 3 (Např. Montana, California pod USA)
            const subSubs = adminState.items.filter(i => i.parentId === sub.id);
            subSubs.forEach(subSub => {
                const ssItem = document.createElement('div');
                ssItem.className = 'admin-country-item';
                ssItem.style.marginLeft = "50px";
                ssItem.style.background = "#f1f5f9";
                ssItem.innerHTML = `
                    <div class="admin-country-info">
                        <img class="admin-country-tile-preview" src="${subSub.tileImg || 'https://picsum.photos/50/50'}">
                        <span><b>[Úroveň 3]</b> ${subSub.name}</span>
                    </div>
                    <button class="btn-danger" onclick="deleteItem('${subSub.id}')">Smazat</button>
                `;
                container.appendChild(ssItem);
                
                if (subSub.type === "album" && subSub.photos) {
                    const countText = document.createElement('div');
                    countText.className = 'admin-tree-sub-info';
                    countText.style.marginLeft = "115px";
                    countText.textContent = `↳ Obsahuje ${subSub.photos.length} fotografií`;
                    container.appendChild(countText);
                }
            });

            if (sub.type === "album" && sub.photos && sub.photos.length > 0) {
                const countText = document.createElement('div');
                countText.className = 'admin-tree-sub-info';
                countText.style.marginLeft = "90px";
                countText.textContent = `↳ Obsahuje ${sub.photos.length} fotografií`;
                container.appendChild(countText);
            }
        });
    });
}

function populateParentDropdown() {
    const select = document.getElementById('item-parent-select');
    select.innerHTML = '<option value="root">Hlavní domovská obrazovka (Úroveň 1)</option>';
    
    // Dropdown automaticky vyhledá všechny uzly typu category napříč celým systémem
    const categories = adminState.items.filter(i => i.type === "category");
    categories.forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat.id;
        opt.textContent = `Vložit dovnitř: ${cat.name}`;
        select.appendChild(opt);
    });
}

window.deleteItem = function(itemId) {
    if (confirm('Opravdu chcete tuto položku smazat včetně všech vnořených dat?')) {
        adminState.items = adminState.items.filter(i => i.id !== itemId && i.parentId !== itemId);
        localStorage.setItem('amos_gallery_tree_v2', JSON.stringify(adminState.items));
        loadAdminTree();
    }
};

function compressImage(base64Str, maxSide, callback) {
    const img = new Image();
    img.src = base64Str;
    img.onload = function() {
        let width = img.width; let height = img.height;
        if (width > height) { if (width > maxSide) { height *= maxSide / width; width = maxSide; } } 
        else { if (height > maxSide) { width *= maxSide / height; height = maxSide; } }
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        callback(canvas.toDataURL('image/jpeg', 0.82));
    };
}

function setupDragAndDrop() {
    const tileZone = document.getElementById('tile-drop-zone');
    const tileInput = document.getElementById('tile-file-input');
    tileZone.addEventListener('click', () => tileInput.click());
    tileInput.addEventListener('change', (e) => handleTileFile(e.target.files[0]));
    
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    dropZone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => handleAlbumFiles(e.target.files));

    bindDragEvents(tileZone, (files) => handleTileFile(files[0]));
    bindDragEvents(dropZone, (files) => handleAlbumFiles(files));

    const typeSelect = document.getElementById('item-type-select');
    const photoSection = document.getElementById('album-photos-section');
    typeSelect.addEventListener('change', () => {
        if (typeSelect.value === 'album') photoSection.classList.remove('hidden');
        else photoSection.classList.add('hidden');
    });
}

function bindDragEvents(zone, dropCallback) {
    ['dragenter', 'dragover'].forEach(e => { zone.addEventListener(e, (ev) => { ev.preventDefault(); zone.classList.add('dragover'); }, false); });
    ['dragleave', 'drop'].forEach(e => { zone.addEventListener(e, (ev) => { ev.preventDefault(); zone.classList.remove('dragover'); }, false); });
    zone.addEventListener('drop', (ev) => { ev.preventDefault(); dropCallback(ev.dataTransfer.files); }, false);
}

function handleTileFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
        compressImage(reader.result, 600, (compressedData) => {
            uploadedTileTemp = compressedData;
            document.getElementById('tile-preview-status').innerHTML = "<b>Obrázek dlaždice zkomprimován! ✓</b>";
        });
    };
}

function handleAlbumFiles(files) {
    Array.from(files).forEach(file => {
        if (!file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = () => {
            compressImage(reader.result, 1200, (compressedData) => {
                const photoId = 'photo-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);
                uploadedPhotosTemp.push({ id: photoId, imgData: compressedData });
                renderUploadedPhotosList();
            });
        };
    });
}

function renderUploadedPhotosList() {
    const container = document.getElementById('uploaded-photos-list');
    container.innerHTML = '';
    uploadedPhotosTemp.forEach(photo => {
        const row = document.createElement('div');
        row.className = 'uploaded-photo-row';
        row.innerHTML = `
            <img src="${photo.imgData}">
            <input type="text" class="photo-desc-input" data-id="${photo.id}" placeholder="Napište popisek k této fotografii...">
            <button class="btn-danger" style="min-height:38px; padding:0 10px;" onclick="removeTempPhoto('${photo.id}')">✕</button>
        `;
        container.appendChild(row);
    });
}

window.removeTempPhoto = function(photoId) {
    uploadedPhotosTemp = uploadedPhotosTemp.filter(p => p.id !== photoId);
    renderUploadedPhotosList();
};

document.getElementById('save-item-btn').addEventListener('click', () => {
    const parentId = document.getElementById('item-parent-select').value;
    const type = document.getElementById('item-type-select').value;
    const name = document.getElementById('new-item-name').value.trim();
    
    if (!name || !uploadedTileTemp) { alert('Prosím vyplňte Název a nahrajte obrázek dlaždice.'); return; }
    
    const finalPhotos = [];
    if (type === "album") {
        document.querySelectorAll('.uploaded-photo-row').forEach(row => {
            const input = row.querySelector('.photo-desc-input');
            const photoId = input.getAttribute('data-id');
            const desc = input.value.trim() || 'Bez popisku';
            const tempPhoto = uploadedPhotosTemp.find(p => p.id === photoId);
            if (tempPhoto) finalPhotos.push({ img: tempPhoto.imgData, desc: desc });
        });
    }
    
    const id = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, '-');
    
    const newItem = { id, parentId, name, tileImg: uploadedTileTemp, type };
    if (type === "album") newItem.photos = finalPhotos;

    adminState.items.push(newItem);
    localStorage.setItem('amos_gallery_tree_v2', JSON.stringify(adminState.items));
    
    document.getElementById('new-item-name').value = '';
    document.getElementById('uploaded-photos-list').innerHTML = '';
    document.getElementById('tile-preview-status').textContent = 'nebo klikněte pro výběr';
    uploadedPhotosTemp = [];
    uploadedTileTemp = null;
    
    loadAdminTree();
    alert('Úspěšně uloženo do stromové architektury!');
});

document.getElementById('admin-logout-btn').addEventListener('click', () => {
    document.getElementById('admin-password-input').value = '';
    document.getElementById('admin-dashboard-page').classList.add('hidden');
    document.getElementById('admin-auth-page').classList.remove('hidden');
});