// --- CORE APP LOGIC FOR MILA DZIADYK PORTFOLIO ---

let siteData = getSiteData();
let isAdminActive = false;
let activeFilter = 'all';

// --- INITS ON PAGE LOAD ---
document.addEventListener("DOMContentLoaded", () => {
  renderContent();
  initNavigation();
  initGalleryFilter();
  initLightbox();
  initContactForm();
  initAdminPanel();
  initMotivation();
  initPaintCanvas();
  initScrollParallax();
  
  // Auto-login if previously logged in during this session
  if (sessionStorage.getItem("mila_admin_auth") === "true") {
    enableAdminMode();
  }
});

// --- RENDER CONTENT FROM DATABASE ---
function renderContent() {
  // 1. Profile / Bio
  document.getElementById("editable-author-name").innerText = siteData.profile.name;
  document.getElementById("editable-author-subtitle").innerText = siteData.profile.subtitle;
  document.getElementById("editable-author-bio").innerHTML = siteData.profile.bio.split('\n').map(p => `<p>${p}</p>`).join('');
  document.getElementById("editable-author-quote").innerText = siteData.profile.quote;
  document.getElementById("editable-author-location").innerText = siteData.profile.location;
  document.getElementById("about-avatar").src = siteData.profile.avatar;
  
  // Contacts
  document.getElementById("contact-telegram-text").innerText = "@" + siteData.profile.telegram;
  document.getElementById("contact-telegram-text").closest('a').href = `https://t.me/${siteData.profile.telegram}`;
  document.getElementById("contact-phone-text").innerText = siteData.profile.phone;
  document.getElementById("contact-phone-text").closest('a').href = `tel:${siteData.profile.phone.replace(/\s+/g, '')}`;
  document.getElementById("contact-location-text").innerText = siteData.profile.location;

  // 2. Exhibitions
  const exhibitionsList = document.getElementById("exhibitions-list");
  exhibitionsList.innerHTML = "";
  siteData.exhibitions.forEach((exh) => {
    const card = document.createElement("div");
    card.className = "exhibition-card";
    card.dataset.id = exh.id;
    card.innerHTML = `
      <div class="exhibition-content">
        <span class="exhibition-year">${exh.year} рік</span>
        <h3 class="exhibition-card-title">${exh.title}</h3>
        <p class="exhibition-desc">${exh.description}</p>
      </div>
      <div class="exhibition-image-container">
        <img src="${exh.image}" alt="${exh.title}">
      </div>
    `;
    exhibitionsList.appendChild(card);
  });

  // 3. Gallery Grid
  renderGallery();

  // 4. Masterclasses
  renderMasterclasses();
}

// Render Gallery Items
function renderGallery() {
  const grid = document.getElementById("gallery-grid");
  grid.innerHTML = "";
  
  const filtered = activeFilter === "all" 
    ? siteData.gallery 
    : siteData.gallery.filter(item => item.category === activeFilter);
    
  if (filtered.length === 0) {
    grid.innerHTML = `<div class="text-center" style="grid-column: 1/-1; padding: 40px; color: var(--color-text-muted);">Немає картин у цій категорії.</div>`;
    return;
  }

  filtered.forEach(item => {
    const el = document.createElement("div");
    el.className = "gallery-item";
    el.dataset.category = item.category;
    el.dataset.id = item.id;
    
    let deleteBtnHtml = isAdminActive 
      ? `<button class="admin-delete-btn" onclick="deletePainting('${item.id}')" title="Видалити">&times;</button>`
      : "";

    el.innerHTML = `
      ${deleteBtnHtml}
      <div class="gallery-img-wrapper" onclick="openLightbox('${item.id}')">
        <span class="gallery-item-category">${item.category}</span>
        <img src="${item.image}" alt="${item.title}">
        <div class="gallery-img-overlay">
          <div class="zoom-icon-svg">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
          </div>
        </div>
      </div>
      <div class="gallery-info">
        <h3 class="gallery-item-title">${item.title}</h3>
        <div class="gallery-item-meta">
          <span>${item.size}</span>
          <span>&bull;</span>
          <span>${item.year} рік</span>
        </div>
        <p class="gallery-item-desc">${item.description}</p>
      </div>
    `;
    grid.appendChild(el);
  });
}

// Render Masterclasses
function renderMasterclasses() {
  const list = document.getElementById("masterclasses-list");
  list.innerHTML = "";
  
  siteData.masterclasses.forEach(mc => {
    const el = document.createElement("div");
    el.className = "mc-card";
    el.dataset.id = mc.id;
    
    let deleteBtnHtml = isAdminActive 
      ? `<button class="admin-delete-btn" onclick="deleteMasterclass('${mc.id}')" title="Видалити">&times;</button>`
      : "";
      
    el.innerHTML = `
      ${deleteBtnHtml}
      <h3 class="mc-card-title">${mc.title}</h3>
      <p class="mc-card-desc">${mc.description}</p>
      <div class="mc-details">
        <div class="mc-detail-row">
          <span class="mc-detail-label">Тривалість:</span>
          <span class="mc-detail-value">${mc.duration}</span>
        </div>
        <div class="mc-detail-row">
          <span class="mc-detail-label">Вартість:</span>
          <span class="mc-detail-value">${mc.price}</span>
        </div>
        <div class="mc-detail-row">
          <span class="mc-detail-label">Формат:</span>
          <span class="mc-detail-value">${mc.format}</span>
        </div>
      </div>
      <a href="https://t.me/${siteData.profile.telegram}?text=Вітаю! Я хочу записатися на майстер-клас: ${encodeURIComponent(mc.title)}" target="_blank" class="btn btn-primary text-center">Записатися</a>
    `;
    list.appendChild(el);
  });
}

// --- NAVIGATION & STICKY HEADER ---
function initNavigation() {
  const header = document.querySelector(".main-header");
  const mobileToggle = document.getElementById("mobile-toggle");
  const navMenu = document.getElementById("nav-menu");
  
  // Sticky header on scroll
  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  });
  
  // Mobile Nav Toggle
  mobileToggle.addEventListener("click", () => {
    mobileToggle.classList.toggle("active");
    navMenu.classList.toggle("active");
  });
  
  // Close menu on nav item click
  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
      mobileToggle.classList.remove("active");
      navMenu.classList.remove("active");
    });
  });
}

// --- GALLERY FILTER CONTROLS ---
function initGalleryFilter() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  
  filterBtns.forEach(btn => {
    btn.addEventListener("click", (e) => {
      filterBtns.forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      activeFilter = e.target.dataset.filter;
      renderGallery();
    });
  });
}

// --- LIGHTBOX GALLERY VIEW ---
function initLightbox() {
  const lightbox = document.getElementById("lightbox");
  const closeBtn = document.querySelector(".lightbox-close");
  
  closeBtn.addEventListener("click", () => {
    lightbox.classList.remove("active");
  });
  
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target.classList.contains("lightbox-content-container")) {
      lightbox.classList.remove("active");
    }
  });
}

function openLightbox(id) {
  const item = siteData.gallery.find(p => p.id === id);
  if (!item) return;
  
  const lightbox = document.getElementById("lightbox");
  const img = document.getElementById("lightbox-img");
  const title = document.getElementById("lightbox-title");
  const catSize = document.getElementById("lightbox-category-size");
  const desc = document.getElementById("lightbox-desc");
  
  img.src = item.image;
  title.innerText = item.title;
  catSize.innerText = `${item.category} • ${item.size} • ${item.year} рік`;
  desc.innerText = item.description;
  
  lightbox.classList.add("active");
}

// --- CONTACT FORM SUBMISSION ---
function initContactForm() {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const name = document.getElementById("form-name").value.trim();
    const phone = document.getElementById("form-phone").value.trim();
    const message = document.getElementById("form-message").value.trim();
    
    // Save to locally received messages database in localStorage so she can read it in Admin Panel
    const newMsg = {
      id: "msg_" + Date.now(),
      name,
      contact: phone,
      message,
      date: new Date().toLocaleString("uk-UA")
    };
    
    const messages = JSON.parse(localStorage.getItem("mila_received_messages") || "[]");
    messages.push(newMsg);
    localStorage.setItem("mila_received_messages", JSON.stringify(messages));
    
    // Show success message
    status.innerText = "Дякуємо! Ваше повідомлення успішно надіслано Людмилі. Вона зв'яжеться з вами найближчим часом.";
    status.className = "form-status success";
    status.classList.remove("hidden");
    
    // Reset form
    form.reset();
    
    // Clear message after 8 seconds
    setTimeout(() => {
      status.classList.add("hidden");
    }, 8000);
  });
}

// --- ADMIN SYSTEM & EDITABLE MODE ---
function initAdminPanel() {
  const loginTrigger = document.getElementById("admin-login-trigger");
  const loginModal = document.getElementById("admin-login-modal");
  const closeLoginBtn = document.getElementById("modal-close-btn");
  const loginForm = document.getElementById("admin-login-form");
  const loginError = document.getElementById("admin-login-error");
  
  // Locks/Triggers Modal
  loginTrigger.addEventListener("click", (e) => {
    e.preventDefault();
    if (isAdminActive) {
      // If already logged in, clicking just shows bar
      document.getElementById("admin-bar").classList.toggle("hidden");
    } else {
      loginModal.classList.add("active");
      document.getElementById("admin-password").focus();
    }
  });
  
  closeLoginBtn.addEventListener("click", () => {
    loginModal.classList.remove("active");
    loginError.classList.add("hidden");
    loginForm.reset();
  });
  
  // Submit password check
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const pass = document.getElementById("admin-password").value;
    
    if (pass === "mazda8292") {
      loginModal.classList.remove("active");
      loginError.classList.add("hidden");
      loginForm.reset();
      sessionStorage.setItem("mila_admin_auth", "true");
      enableAdminMode();
    } else {
      loginError.classList.remove("hidden");
    }
  });

  // Admin Actions Bar Buttons
  document.getElementById("admin-logout-btn").addEventListener("click", () => {
    sessionStorage.removeItem("mila_admin_auth");
    disableAdminMode();
  });
  
  document.getElementById("admin-save-btn").addEventListener("click", () => {
    saveEdits();
    alert("Зміни збережено у браузері! Вони відображатимуться на цьому пристрої.");
  });

  document.getElementById("admin-download-btn").addEventListener("click", () => {
    saveEdits();
    downloadDataFile();
  });

  // Paintings modal triggers
  const paintModal = document.getElementById("admin-painting-modal");
  document.getElementById("admin-add-painting-btn").addEventListener("click", () => {
    paintModal.classList.add("active");
  });
  document.getElementById("painting-modal-close-btn").addEventListener("click", () => {
    paintModal.classList.remove("active");
  });

  // Add painting form submission
  document.getElementById("admin-painting-form").addEventListener("submit", (e) => {
    e.preventDefault();
    
    const title = document.getElementById("paint-title").value.trim();
    const category = document.getElementById("paint-category").value;
    const size = document.getElementById("paint-size").value.trim();
    const year = document.getElementById("paint-year").value.trim();
    const description = document.getElementById("paint-desc").value.trim();
    const fileInput = document.getElementById("paint-file");
    
    if (fileInput.files.length > 0) {
      const file = fileInput.files[0];
      const reader = new FileReader();
      
      reader.onload = function(evt) {
        const base64Img = evt.target.result;
        
        // Add to siteData
        const newPainting = {
          id: "painting_" + Date.now(),
          title,
          category,
          year,
          size,
          image: base64Img,
          description
        };
        
        siteData.gallery.unshift(newPainting);
        saveSiteData(siteData);
        renderGallery();
        
        paintModal.classList.remove("active");
        document.getElementById("admin-painting-form").reset();
      };
      
      reader.readAsDataURL(file);
    }
  });

  // Masterclass modal triggers
  const mcModal = document.getElementById("admin-mc-modal");
  document.getElementById("admin-add-mc-btn").addEventListener("click", () => {
    mcModal.classList.add("active");
  });
  document.getElementById("mc-modal-close-btn").addEventListener("click", () => {
    mcModal.classList.remove("active");
  });

  // Add masterclass form submission
  document.getElementById("admin-mc-form").addEventListener("submit", (e) => {
    e.preventDefault();
    
    const title = document.getElementById("mc-title").value.trim();
    const description = document.getElementById("mc-desc").value.trim();
    const duration = document.getElementById("mc-duration").value.trim();
    const price = document.getElementById("mc-price").value.trim();
    const format = document.getElementById("mc-format").value.trim();
    
    const newMc = {
      id: "mc_" + Date.now(),
      title,
      description,
      duration,
      price,
      format
    };
    
    siteData.masterclasses.push(newMc);
    saveSiteData(siteData);
    renderMasterclasses();
    
    mcModal.classList.remove("active");
    document.getElementById("admin-mc-form").reset();
  });

  // Shortcut key to open admin modal (Ctrl + Alt + A)
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      loginTrigger.click();
    }
  });
}

function enableAdminMode() {
  isAdminActive = true;
  document.body.classList.add("admin-mode-active");
  document.getElementById("admin-bar").classList.remove("hidden");
  document.getElementById("admin-add-painting-container").classList.remove("hidden");
  document.getElementById("admin-add-mc-container").classList.remove("hidden");
  
  // Set elements to editable
  setEditable(true);
  
  // Re-render components to include delete buttons
  renderGallery();
  renderMasterclasses();
}

function disableAdminMode() {
  isAdminActive = false;
  document.body.classList.remove("admin-mode-active");
  document.getElementById("admin-bar").classList.add("hidden");
  document.getElementById("admin-add-painting-container").classList.add("hidden");
  document.getElementById("admin-add-mc-container").classList.add("hidden");
  
  // Disable editability
  setEditable(false);
  
  // Re-render to hide delete buttons
  renderGallery();
  renderMasterclasses();
}

function setEditable(value) {
  const editableIds = [
    "editable-hero-title",
    "editable-hero-desc",
    "editable-author-name",
    "editable-author-subtitle",
    "editable-author-bio",
    "editable-author-quote",
    "editable-author-location"
  ];
  
  editableIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.contentEditable = value ? "true" : "false";
    }
  });
}

// Collect values from DOM and update siteData object
function saveEdits() {
  siteData.profile.name = document.getElementById("editable-author-name").innerText.trim();
  siteData.profile.subtitle = document.getElementById("editable-author-subtitle").innerText.trim();
  
  // Read bio HTML paragraphs or text
  const bioEl = document.getElementById("editable-author-bio");
  const paragraphs = Array.from(bioEl.querySelectorAll("p")).map(p => p.innerText.trim()).filter(t => t);
  siteData.profile.bio = paragraphs.length > 0 ? paragraphs.join("\n") : bioEl.innerText.trim();
  
  siteData.profile.quote = document.getElementById("editable-author-quote").innerText.trim();
  siteData.profile.location = document.getElementById("editable-author-location").innerText.trim();
  
  saveSiteData(siteData);
}

// Delete Painting
function deletePainting(id) {
  if (confirm("Ви дійсно хочете видалити цю картину з галереї?")) {
    siteData.gallery = siteData.gallery.filter(item => item.id !== id);
    saveSiteData(siteData);
    renderGallery();
  }
}

// Delete Masterclass
function deleteMasterclass(id) {
  if (confirm("Ви дійсно хочете видалити цей майстер-клас?")) {
    siteData.masterclasses = siteData.masterclasses.filter(item => item.id !== id);
    saveSiteData(siteData);
    renderMasterclasses();
  }
}

// Download dynamic data.js configuration file
function downloadDataFile() {
  const fileContent = `// Персональні дані та контент сайту Людмили (Міли) Дзядик
const DEFAULT_SITE_DATA = ${JSON.stringify(siteData, null, 2)};

// Функція для отримання актуальних даних (з localStorage або дефолтних)
function getSiteData() {
  const stored = localStorage.getItem("mila_dziadyk_site_data");
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error("Помилка парсингу локальних даних, завантажуємо стандартні", e);
    }
  }
  return DEFAULT_SITE_DATA;
}

// Функція для збереження даних в localStorage
function saveSiteData(data) {
  localStorage.setItem("mila_dziadyk_site_data", JSON.stringify(data));
}
`;
  
  const blob = new Blob([fileContent], { type: "application/javascript;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement("a");
  a.href = url;
  a.download = "data.js";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// --- ACCORDION LOGIC FOR MOTIVATION SECTION ---
function initMotivation() {
  const cards = document.querySelectorAll(".motivation-card");
  
  cards.forEach(card => {
    const question = card.querySelector(".motivation-question");
    const answer = card.querySelector(".motivation-answer");
    
    // Set initial max-height for active card
    if (card.classList.contains("active")) {
      answer.style.maxHeight = answer.scrollHeight + "px";
    }
    
    question.addEventListener("click", () => {
      const isActive = card.classList.contains("active");
      
      // Close all cards
      cards.forEach(c => {
        c.classList.remove("active");
        c.querySelector(".motivation-answer").style.maxHeight = null;
      });
      
      // Open clicked card if it wasn't active
      if (!isActive) {
        card.classList.add("active");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });
}

// --- HTML5 CANVAS PAINT LOGIC ---
const ART_TIPS = [
  "Перший мазок — найсміливіший! Оберіть колір на палітрі та проведіть лінію на полотні.",
  "Акварель любить воду. Спробуйте змішувати прозорі кольори прямо на аркуші!",
  "Олійні мазки створюють об'єм. Уявіть, що ви накладаєте фарбу мастихіном.",
  "Помилок у мистецтві не існує. Якщо лінія вийшла не туди — зробіть її частиною візерунка!",
  "Чисте полотно лякає лише перші 5 секунд. Просто поставте крапку і почніть від неї.",
  "Спробуйте накласти один колір на інший, щоб отримати новий унікальний відтінок.",
  "Живопис — це розмова без слів. Дозвольте пензлю рухатися під настрій."
];

function initPaintCanvas() {
  const canvas = document.getElementById("paint-canvas");
  if (!canvas) return;
  
  const ctx = canvas.getContext("2d");
  const clearBtn = document.getElementById("clear-canvas-btn");
  const downloadBtn = document.getElementById("download-canvas-btn");
  const colorBtns = document.querySelectorAll(".color-btn");
  const brushSlider = document.getElementById("brush-size");
  const brushPreview = document.getElementById("brush-preview");
  const templateSelect = document.getElementById("canvas-template");
  const overlay = document.getElementById("canvas-template-overlay");
  const tipText = document.getElementById("paint-tip-text");
  
  let isDrawing = false;
  let lastX = 0;
  let lastY = 0;
  let brushColor = "#C87A53"; // default terracotta
  let brushSize = 8;
  let strokesCount = 0;
  
  // Set stroke style properties
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  
  // Update brush preview
  function updateBrushPreview() {
    brushPreview.style.backgroundColor = brushColor;
    brushPreview.style.width = brushSize + "px";
    brushPreview.style.height = brushSize + "px";
  }
  updateBrushPreview();
  
  // Drawing functions
  function startDrawing(e) {
    isDrawing = true;
    const coords = getEventCoords(e);
    lastX = coords.x;
    lastY = coords.y;
    
    // Cycle art tip on every new line drawn after some strokes
    strokesCount++;
    if (strokesCount % 3 === 0) {
      const randomTip = ART_TIPS[Math.floor(Math.random() * ART_TIPS.length)];
      tipText.innerText = randomTip;
    }
  }
  
  function draw(e) {
    if (!isDrawing) return;
    e.preventDefault();
    
    const coords = getEventCoords(e);
    
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(coords.x, coords.y);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.stroke();
    
    lastX = coords.x;
    lastY = coords.y;
  }
  
  function stopDrawing() {
    isDrawing = false;
  }
  
  // Get relative mouse/touch coordinates inside canvas
  function getEventCoords(e) {
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    // Convert coordinate based on CSS scale
    const x = (clientX - rect.left) * (canvas.width / rect.width);
    const y = (clientY - rect.top) * (canvas.height / rect.height);
    
    return { x, y };
  }
  
  // Event listeners for drawing
  canvas.addEventListener("mousedown", startDrawing);
  canvas.addEventListener("mousemove", draw);
  canvas.addEventListener("mouseup", stopDrawing);
  canvas.addEventListener("mouseout", stopDrawing);
  
  // Touch support for mobiles
  canvas.addEventListener("touchstart", startDrawing, { passive: false });
  canvas.addEventListener("touchmove", draw, { passive: false });
  canvas.addEventListener("touchend", stopDrawing);
  
  // Color palette selection
  colorBtns.forEach(btn => {
    btn.addEventListener("click", (e) => {
      colorBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      brushColor = btn.dataset.color;
      updateBrushPreview();
      
      if (brushColor === "#FAF6F0") {
        tipText.innerText = "Ви обрали ластик. Можна стерти непотрібні лінії або висвітлити ділянку!";
      } else {
        tipText.innerText = `Обрано колір: ${btn.title}. Продовжуйте малювати!`;
      }
    });
  });
  
  // Slider change brush size
  brushSlider.addEventListener("input", (e) => {
    brushSize = e.target.value;
    updateBrushPreview();
  });
  
  // Clear canvas
  clearBtn.addEventListener("click", () => {
    if (confirm("Очистити ваше полотно?")) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      tipText.innerText = "Полотно знову чисте. Готове до нових творчих ідей!";
    }
  });
  
  // Download canvas drawing as PNG
  downloadBtn.addEventListener("click", () => {
    // If a template is loaded, we can draw the template underneath the user's sketch on download
    // Let's create a temporary canvas to merge background template and drawing
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext("2d");
    
    // Fill white background
    tempCtx.fillStyle = "#FFFFFF";
    tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
    
    // If template selected, draw it with opacity
    const templateVal = templateSelect.value;
    if (templateVal !== "none") {
      const bgImg = new Image();
      let imgSrc = "";
      if (templateVal === "peonies") imgSrc = "assets/images/painting1.jpg";
      else if (templateVal === "landscape") imgSrc = "assets/images/painting2.jpg";
      else if (templateVal === "still_life") imgSrc = "assets/images/painting6.jpg";
      
      bgImg.src = imgSrc;
      bgImg.onload = function() {
        tempCtx.globalAlpha = 0.2;
        tempCtx.drawImage(bgImg, 0, 0, tempCanvas.width, tempCanvas.height);
        tempCtx.globalAlpha = 1.0;
        
        // Draw the drawing on top
        tempCtx.drawImage(canvas, 0, 0);
        triggerDownload(tempCanvas);
      };
    } else {
      // Draw the drawing directly
      tempCtx.drawImage(canvas, 0, 0);
      triggerDownload(tempCanvas);
    }
  });
  
  function triggerDownload(canvasToDownload) {
    const dataUrl = canvasToDownload.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = "мій_малюнок_від_міли.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    tipText.innerText = "Малюнок збережено на ваш комп'ютер! Поділіться ним з Мілою!";
  }
  
  // Template Overlay selector logic
  templateSelect.addEventListener("change", (e) => {
    const val = e.target.value;
    if (val === "none") {
      overlay.style.backgroundImage = "none";
      overlay.style.opacity = 0;
      tipText.innerText = "Обрано чисте полотно. Час для чистої імпровізації!";
    } else {
      let imgSrc = "";
      if (val === "peonies") {
        imgSrc = "assets/images/painting1.jpg";
        tipText.innerText = "Ескіз «Ніжність квітів» завантажено. Обведіть контури рожевим або теракотовим!";
      } else if (val === "landscape") {
        imgSrc = "assets/images/painting2.jpg";
        tipText.innerText = "Ескіз «Золотава осінь» завантажено. Використовуйте золотий та зелений кольори!";
      } else if (val === "still_life") {
        imgSrc = "assets/images/painting6.jpg";
        tipText.innerText = "Ескіз «Натюрморт із яблуками» завантажено. Спробуйте змішати відтінки фруктів!";
      }
      
      overlay.style.backgroundImage = `url('${imgSrc}')`;
      overlay.style.opacity = 0.15;
    }
  });
}

// --- ACCELERATED SCROLL PARALLAX LOGIC ---
function initScrollParallax() {
  const blobsContainer = document.querySelector(".bg-blobs-container");
  if (!blobsContainer) return;

  let scrollY = window.scrollY;
  let ticking = false;
  
  window.addEventListener("scroll", () => {
    scrollY = window.scrollY;
    
    if (!ticking) {
      window.requestAnimationFrame(() => {
        blobsContainer.style.transform = `translate3d(0, ${scrollY * -0.15}px, 0)`;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

