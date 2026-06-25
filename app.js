const defaultArchitecture = [
    // 1. ÚROVEŇ: Hlavní kategorie (Upravené podklady podle tvého zadání)
    { id: "autorske-foto", parentId: "root", name: "Autorské fotografie", tileImg: "Podklady/Auta.png", type: "category" },
    { id: "zajimava-mista", parentId: "root", name: "Zajímavá místa", tileImg: "Podklady/Cestovani.png", type: "category" },
    { id: "rostliny", parentId: "root", name: "Rostliny", tileImg: "Podklady/Rostliny.png", type: "category" },

    // 2. ÚROVEŇ: Podkategorie uvnitř "Autorské fotografie"
    { id: "priroda", parentId: "autorske-foto", name: "Příroda", tileImg: "Podklady/SubPriroda.png", type: "album", photos: [] },
    { id: "mesta", parentId: "autorske-foto", name: "Města", tileImg: "Podklady/SubMesta.png", type: "album", photos: [] },
    { id: "lide", parentId: "autorske-foto", name: "Lidé", tileImg: "Podklady/SubLide.png", type: "album", photos: [] },
    { id: "architektura", parentId: "autorske-foto", name: "Architektura", tileImg: "Podklady/SubArchitektura.png", type: "album", photos: [] },

    // 2. ÚROVEŇ: Podkategorie uvnitř "Zajímavá místa" (Stále drží staré názvy souborů)
    { id: "usa", parentId: "zajimava-mista", name: "USA", tileImg: "Podklady/CountryWebUSA.png", type: "category" },
    { id: "nemecko", parentId: "zajimava-mista", name: "Německo", tileImg: "Podklady/CountryWebDE.png", type: "album", photos: [] },
    { id: "velka-britanie", parentId: "zajimava-mista", name: "Velká Británie", tileImg: "Podklady/CountryWebENG.png", type: "album", photos: [] },

    // 3. ÚROVEŇ: Oblasti / Alba uvnitř "USA" (Zde byl ten chybějící článek!)
    { 
        id: "montana", 
        parentId: "usa", 
        name: "Montana", 
        tileImg: "Podklady/Montana.png", // Případně jakýkoliv obrázek, v adminu lze změnit
        type: "album", 
        photos: [
            { img: "Podklady/IMG_0896.jpeg", desc: "Pohled na krajinu a cestu" },
            { img: "Podklady/IMG_0960.jpeg", desc: "Americká příroda státu Montana" },
            { img: "Podklady/IMG_1052.jpeg", desc: "Městská architektura a ulice" },
            { img: "Podklady/IMG_1274.jpeg", desc: "Interiér / detailní pohled na výšku" }
        ] 
    },
    { id: "california", parentId: "usa", name: "California", tileImg: "Podklady/California.png", type: "album", photos: [] },
    { id: "idaho", parentId: "usa", name: "Idaho", tileImg: "Podklady/Idaho.png", type: "album", photos: [] }
];

let appState = {
    items: [],
    currentParentId: "root",
    navigationHistory: [],
    currentAlbum: null,
    currentPhotoIndex: 0
};

let zoomState = { scale: 1, posX: 0, posY: 0, isDragging: false, startX: 0, startY: 0, startDist: 0 };

function initApp() {
    const savedData = localStorage.getItem('amos_gallery_tree_v2');
    if (savedData) {
        appState.items = JSON.parse(savedData);
    } else {
        appState.items = defaultArchitecture;
        localStorage.setItem('amos_gallery_tree_v2', JSON.stringify(defaultArchitecture));
    }
    
    renderCurrentLevel();
    setupArrowNavigation();
    setupZoomAndPan();
}

function renderCurrentLevel() {
    const grid = document.getElementById('dynamic-grid');
    const backBtn = document.getElementById('back-btn');
    const titleText = document.getElementById('app-gallery-title');

    grid.innerHTML = '';

    const visibleItems = appState.items.filter(item => item.parentId === appState.currentParentId);

    if (appState.currentParentId === "root") {
        backBtn.classList.add('hidden');
        titleText.textContent = "ÁMOS Galerie"; 
    } else {
        backBtn.classList.remove('hidden');
        const parentNode = appState.items.find(item => item.id === appState.currentParentId);
        if (parentNode) titleText.textContent = parentNode.name;
    }

    if (visibleItems.length === 0) {
        grid.innerHTML = '<div style="grid-column: span 3; font-weight:700; color:#64748b; text-align:center; padding-top:40px;">Tato složka je zatím prázdná.</div>';
        return;
    }

    visibleItems.forEach(item => {
        const tile = document.createElement('div');
        tile.className = 'country-tile-img-box';
        
        const img = document.createElement('img');
        img.src = item.tileImg || 'https://picsum.photos/600/600?random=12';
        tile.appendChild(img);
        
        tile.addEventListener('click', () => {
            if (item.type === "category") {
                appState.navigationHistory.push(appState.currentParentId);
                appState.currentParentId = item.id;
                renderCurrentLevel();
            } else if (item.type === "album") {
                appState.navigationHistory.push(appState.currentParentId);
                openAlbumDetail(item);
            }
        });
        
        grid.appendChild(tile);
    });
}

function openAlbumDetail(album) {
    appState.currentAlbum = album;
    appState.currentPhotoIndex = 0;

    document.getElementById('app-gallery-title').textContent = album.name;
    document.getElementById('back-btn').classList.remove('hidden');

    document.getElementById('grid-view').classList.remove('active');
    document.getElementById('detail-view').classList.add('active');

    const prevBtn = document.getElementById('prev-photo-btn');
    const nextBtn = document.getElementById('next-photo-btn');

    if (!album.photos || album.photos.length === 0) {
        document.getElementById('main-display-img').style.display = 'none';
        document.getElementById('main-display-caption').textContent = 'V tomto albu zatím nejsou žádné fotky.';
        document.getElementById('thumbnails-container').innerHTML = '';
        if(prevBtn) prevBtn.style.display = 'none';
        if(nextBtn) nextBtn.style.display = 'none';
    } else {
        document.getElementById('main-display-img').style.display = 'block';
        if(prevBtn) prevBtn.style.display = 'flex';
        if(nextBtn) nextBtn.style.display = 'flex';
        resetZoom();
        updateMainPhotoDisplay();
        renderThumbnails();
    }
}

function updateMainPhotoDisplay() {
    const album = appState.currentAlbum;
    const index = appState.currentPhotoIndex;
    if (!album || !album.photos[index]) return;
    
    const mainImg = document.getElementById('main-display-img');
    resetZoom();
    mainImg.classList.add('fade-effect');
    
    setTimeout(() => {
        mainImg.src = album.photos[index].img;
        document.getElementById('main-display-caption').textContent = album.photos[index].desc;
        mainImg.classList.remove('fade-effect');
        
        const detailView = document.getElementById('detail-view');
        if (detailView) detailView.scrollTop = 0;
    }, 100);
    
    document.querySelectorAll('.thumb-item').forEach((thumb, tIndex) => {
        if (tIndex === index) {
            thumb.classList.add('active');
            thumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        } else {
            thumb.classList.remove('active');
        }
    });
}

function renderThumbnails() {
    const thumbContainer = document.getElementById('thumbnails-container');
    thumbContainer.innerHTML = '';
    appState.currentAlbum.photos.forEach((photo, index) => {
        const thumb = document.createElement('div');
        thumb.className = `thumb-item ${index === appState.currentPhotoIndex ? 'active' : ''}`;
        const img = document.createElement('img');
        img.src = photo.img;
        thumb.appendChild(img);
        thumb.addEventListener('click', () => {
            appState.currentPhotoIndex = index;
            updateMainPhotoDisplay();
        });
        thumbContainer.appendChild(thumb);
    });
}

function setupArrowNavigation() {
    const prevBtn = document.getElementById('prev-photo-btn');
    const nextBtn = document.getElementById('next-photo-btn');
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            const album = appState.currentAlbum;
            if (!album || album.photos.length <= 1) return;
            appState.currentPhotoIndex = (appState.currentPhotoIndex === 0) ? album.photos.length - 1 : appState.currentPhotoIndex - 1;
            updateMainPhotoDisplay();
        });
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            const album = appState.currentAlbum;
            if (!album || album.photos.length <= 1) return;
            appState.currentPhotoIndex = (appState.currentPhotoIndex === album.photos.length - 1) ? 0 : appState.currentPhotoIndex + 1;
            updateMainPhotoDisplay();
        });
    }
}

document.getElementById('back-btn').addEventListener('click', () => {
    if (document.getElementById('detail-view').classList.contains('active')) {
        document.getElementById('detail-view').classList.remove('active');
        document.getElementById('grid-view').classList.add('active');
        appState.currentParentId = appState.navigationHistory.pop() || "root";
        renderCurrentLevel();
    } else {
        appState.currentParentId = appState.navigationHistory.pop() || "root";
        renderCurrentLevel();
    }
});

function setupZoomAndPan() {
    const mainImg = document.getElementById('main-display-img');
    const wrapper = document.querySelector('.main-photo-wrapper');
    if (!mainImg || !wrapper) return;

    wrapper.addEventListener('wheel', (e) => {
        e.preventDefault();
        if (e.deltaY < 0) { zoomState.scale = Math.min(4, zoomState.scale + 0.1); } 
        else { zoomState.scale = Math.max(1, zoomState.scale - 0.1); }
        if (zoomState.scale === 1) { zoomState.posX = 0; zoomState.posY = 0; }
        applyTransforms();
    });

    wrapper.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1 && zoomState.scale > 1) {
            zoomState.isDragging = true;
            zoomState.startX = e.touches[0].clientX - zoomState.posX;
            zoomState.startY = e.touches[0].clientY - zoomState.posY;
        } else if (e.touches.length === 2) {
            zoomState.isDragging = false;
            zoomState.startDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        }
    });

    wrapper.addEventListener('touchmove', (e) => {
        if (zoomState.isDragging && e.touches.length === 1) {
            e.preventDefault();
            zoomState.posX = e.touches[0].clientX - zoomState.startX;
            zoomState.posY = e.touches[0].clientY - zoomState.startY;
            applyTransforms();
        } else if (e.touches.length === 2) {
            e.preventDefault();
            const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
            const factor = dist / zoomState.startDist;
            zoomState.scale = Math.min(4, Math.max(1, zoomState.scale * factor));
            zoomState.startDist = dist;
            if (zoomState.scale === 1) { zoomState.posX = 0; zoomState.posY = 0; }
            applyTransforms();
        }
    });

    wrapper.addEventListener('touchend', () => { zoomState.isDragging = false; });
}

function applyTransforms() {
    const mainImg = document.getElementById('main-display-img');
    if (mainImg) mainImg.style.transform = `translate(${zoomState.posX}px, ${zoomState.posY}px) scale(${zoomState.scale})`;
}

function resetZoom() {
    zoomState = { scale: 1, posX: 0, posY: 0, isDragging: false, startX: 0, startY: 0, startDist: 0 };
    applyTransforms();
}

window.onload = initApp;