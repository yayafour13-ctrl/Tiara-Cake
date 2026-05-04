/**
 * Tiara Cake - Shopping Cart & Checkout System
 * 
 * Main Features:
 * - Product catalog management
 * - Shopping cart with local storage persistence
 * - Checkout form with validation
 * - Order receipt generation (PDF, Word, Print)
 * - Product search functionality
 */

(function() {
  // ============================================
  // CONSTANTS & GLOBAL STATE
  // ============================================
  
  const STORAGE_KEY = 'tiaraCart';           // Key for cart data in localStorage
  const CHECKOUT_KEY = 'tiaraCart_checkout'; // Key for checkout info in localStorage
  
  let cart = [];            // Array of cart items: {id, name, price, variant, qty, emoji, checked}
  let checkoutInfo = {};    // Customer information: {name, phone, eventDate, address, notes}
  let lastOrder = null;     // Snapshot of last completed order
  
  // Product catalog - each product has unique ID, name, variants, pricing, etc.
  let products = [
    {id:1, img:'strawberry.jpeg', name:'Strawberry Fantasy Cake', cat:'cake', catLabel:'Kue Ulang Tahun', desc:'Lapisan chiffon lembut dengan krim strawberry segar & topping buah pilihan.', price:285000, origPrice:320000, rating:4.9, reviews:124, badge:'best', variants:['16cm','20cm','24cm'], emoji:'🍓'},
    {id:2, img:'redvelvet.jpeg', name:'Red Velvet Cupcake Box', cat:'cupcake', catLabel:'Cupcake', desc:'12 pcs cupcake red velvet dengan frosting cream cheese yang lembut dan creamy.', price:165000, rating:4.8, reviews:87, badge:'new', variants:['6pcs','12pcs','24pcs'], emoji:'🧁'},
    {id:3, img:'matcha.jpeg', name:'Matcha Shibuya Toast', cat:'pastry', catLabel:'Pastry', desc:'Roti Jepang lembut dipadukan krim matcha premium Uji dan red bean paste.', price:95000, rating:4.7, reviews:203, badge:'', variants:['Reguler','Extra Matcha'], emoji:'🍵'},
    {id:4, img:'croissant.jpeg', name:'Croissant Beurre au Chocolat', cat:'pastry', catLabel:'Pastry', desc:'Croissant berlapis-lapis dengan tekstur flaky, isi dark chocolate Valrhona.', price:35000, origPrice:42000, rating:4.9, reviews:312, badge:'sale', variants:['Plain','Coklat','Keju'], emoji:'🥐'},
    {id:5, img:'cookie.jpeg', name:'Artisan Cookie Gift Box', cat:'cookies', catLabel:'Cookies', desc:'Assorted cookies premium dalam box cantik — cocok untuk hadiah dan hampers.', price:145000, rating:4.8, reviews:156, badge:'', variants:['10pcs','20pcs','30pcs'], emoji:'🍪'},
    {id:6, img:'hampers.jpeg', name:'Premium Hampers Rose Edition', cat:'parcel', catLabel:'Hampers', desc:'Paket hampers spesial berisi cake, cookies, dan pastry pilihan dalam box premium.', price:385000, rating:5.0, reviews:45, badge:'new', variants:['Small','Medium','Large'], emoji:'🎁'},
    {id:7, img:'donat.jpeg', name:'Donut Glazed Artisan', cat:'cupcake', catLabel:'Cupcake', desc:'Donut empuk dengan glazing warna-warni dan topping sprinkle, tersedia 6 varian rasa.', price:25000, rating:4.6, reviews:198, badge:'', variants:['Vanila','Strawberry','Coklat','Matcha'], emoji:'🍩'},
    {id:8, img:'sourdough.jpeg', name:'Sourdough Rosemary Bread', cat:'roti', catLabel:'Roti Artisan', desc:'Roti sourdough dengan fermentasi 24 jam, aroma rosemary segar dan kerak renyah.', price:75000, rating:4.8, reviews:67, badge:'pre', variants:['450gr','900gr'], emoji:'🍞'},
    {id:9, img:'pudding.jpeg', name:'Pudding Coklat Lumer', cat:'dessert', catLabel:'Dessert', desc:'Pudding coklat premium dengan tekstur lembut dan rasa coklat yang kaya, disajikan dengan whipped cream.', price:55000, rating:4.7, reviews:89, badge:'new', variants:['Single','Double','Triple'], emoji:'🍮'},
    {id:10, img:'caramel.jpeg', name:'Caramel Pudding', cat:'dessert', catLabel:'Dessert', desc:'Pudding caramel lembut dan creamy dengan saus caramel manis legit, disajikan dingin dan lumer di mulut.', price:65000, rating:4.8, reviews:151, badge:'new', variants:['Single','Double','Triple'], emoji:'🍮'},
    {id:11, img:'kuelapis.jpeg', name:'Kue Lapis Legit', cat:'tradisional', catLabel:'Tradisional Cake', desc:'Kue lapis legit dengan lapisan cake lembut dan aroma rempah yang khas, manis seimbang dan elegan.', price:85000, rating:4.8, reviews:54, badge:'', variants:['Potong','Box Kecil','Box Besar'], emoji:'🍰'},
    {id:12, img:'klepon.jpeg', name:'Klepon Original', cat:'tradisional', catLabel:'Tradisional Cake', desc:'Klepon manis dengan gula merah cair, balutan kelapa parut segar, tekstur kenyal yang nikmat.', price:30000, rating:4.7, reviews:76, badge:'', variants:['6pcs','12pcs','24pcs'], emoji:'🍥'},
    {id:13, img:'onde.jpeg', name:'Onde-Onde Kacang Hijau', cat:'tradisional', catLabel:'Tradisional Cake', desc:'Onde-onde renyah dengan isian kacang hijau manis dan taburan wijen keemasan.', price:32000, rating:4.8, reviews:83, badge:'', variants:['6pcs','12pcs','24pcs'], emoji:'🍥'},
    {id:14, img:'princess.jpeg', name:'Princess Crown Cake', cat:'cake', catLabel:'Kue Ulang Tahun', desc:'Kue ulang tahun bertema mahkota putri dengan lapisan buttercream lembut dan dekorasi bunga fondant elegan.', price:295000, rating:4.9, reviews:68, badge:'best', variants:['16cm','20cm','24cm'], emoji:'👑'},
    {id:15, img:'hampers-cookies.jpeg', name:'Hampers Cookies', cat:'parcel', catLabel:'Hampers', desc:'Kumpulan cookies premium dalam kemasan hampers elegan untuk hadiah spesial.', price:255000, rating:4.7, reviews:32, badge:'', variants:['Mini','Regular','Family'], emoji:'🍪'},
    {id:16, img:'hampers-cake-mini.jpeg', name:'Hampers Cake Mini', cat:'parcel', catLabel:'Hampers', desc:'Set hampers berisi mini cake cantik, cocok untuk perayaan kecil dan kejutan manis.', price:275000, rating:4.8, reviews:27, badge:'', variants:['4pcs','6pcs','8pcs'], emoji:'🍰'},
    {id:17, img:'hampers-dessert.jpeg', name:'Hampers Dessert Box', cat:'parcel', catLabel:'Hampers', desc:'Kotak dessert berisi pudding, pastry, dan camilan manis untuk dibagikan.', price:325000, rating:4.9, reviews:40, badge:'new', variants:['Small','Medium','Large'], emoji:'🍮'},
    {id:18, img:'hampers-tradisional.jpeg', name:'Hampers Kue Tradisional', cat:'parcel', catLabel:'Hampers', desc:'Hampers elegan yang berisi jajanan tradisional pilihan seperti klepon dan onde-onde.', price:295000, rating:4.8, reviews:38, badge:'', variants:['Mini','Reguler','Premium'], emoji:'🍥'},
  ];

  // ============================================
  // UTILITY FUNCTIONS
  // ============================================
  
  /**
   * Format price to Indonesian Rupiah currency format
   * Special handling for price 0 (custom order)
   */
  function fmtPrice(n) {
    return n === 0 ? 'Akan dikonfirmasi' : 'Rp ' + Number(n || 0).toLocaleString('id-ID');
  }
  
  // ----- Cart Storage Operations -----
  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      cart = raw ? JSON.parse(raw) : [];
    } catch(e) {
      cart = [];
    }
    return cart;
  }
  
  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch(e) {
      console.warn('Failed to save cart:', e);
    }
  }
  
  // ----- Checkout Info Storage -----
  function loadCheckout() {
    try {
      const raw = localStorage.getItem(CHECKOUT_KEY);
      checkoutInfo = raw ? JSON.parse(raw) : {};
    } catch(e) {
      checkoutInfo = {};
    }
    return checkoutInfo;
  }
  
  function saveCheckout() {
    try {
      localStorage.setItem(CHECKOUT_KEY, JSON.stringify(checkoutInfo));
    } catch(e) {
      console.warn('Failed to save checkout:', e);
    }
  }
  
  /**
   * Check if customer has filled all required checkout fields
   */
  function isCheckoutValid() {
    return checkoutInfo.name && checkoutInfo.phone && checkoutInfo.eventDate && checkoutInfo.address;
  }
  
  function setCheckoutInfo(info) {
    checkoutInfo = { ...checkoutInfo, ...info };
    saveCheckout();
  }
  
  function clearCheckoutInfo() {
    checkoutInfo = {};
    saveCheckout();
  }
  
  /**
   * Mark order as complete in localStorage for tracking
   */
  function markOrderComplete() {
    try {
      const totals = getCartTotals();
      localStorage.setItem('tiaraLastOrderComplete', JSON.stringify({
        at: Date.now(),
        name: checkoutInfo.name || '',
        total: totals.total || 0
      }));
    } catch(e) {}
  }
  
  function clearCartQuiet() {
    cart = [];
    saveCart();
    renderCart();
  }
  
  function clearCart() {
    clearCartQuiet();
    showToast('Keranjang dikosongkan');
  }
  
  /**
   * Take a snapshot of current cart and checkout info before order completion
   */
  function saveLastOrder() {
    const selectedItems = cart.filter(item => item.checked !== false);
    lastOrder = {
      items: selectedItems.map(item => ({ ...item })),
      checkoutInfo: { ...checkoutInfo },
      totals: getCartTotals()
    };
  }
  
  function getReceiptOrder() {
    return lastOrder || {
      items: cart.map(item => ({ ...item })),
      checkoutInfo: { ...checkoutInfo },
      totals: getCartTotals()
    };
  }
  
  function clearCartAfterCheckout() {
    cart = [];
    saveCart();
    updateBadge();
  }
  
  function backToCart() {
    renderCart();
  }
  
  // ----- Product Management -----
  /**
   * Register new products dynamically, avoiding duplicate IDs
   */
  function registerProducts(productList) {
    const existingIds = products.map(p => p.id);
    const newProducts = productList.filter(p => !existingIds.includes(p.id));
    products = [...products, ...newProducts];
  }
  
  // ----- Search UI Setup -----
  function ensureSearchUI() {
    if (document.getElementById('searchOverlay')) return;
    
    const overlay = document.createElement('div');
    overlay.id = 'searchOverlay';
    overlay.className = 'search-overlay';
    overlay.onclick = closeSearch;
    
    const box = document.createElement('div');
    box.className = 'search-box';
    box.onclick = e => e.stopPropagation();
    box.innerHTML = `<input type="text" id="searchInput" class="search-input" placeholder="Cari kue, pastry, atau menu..."><button class="search-close" onclick="TiaraCart.closeSearch()">✕</button>`;
    overlay.appendChild(box);
    
    const results = document.createElement('div');
    results.id = 'searchResults';
    results.className = 'search-results';
    overlay.appendChild(results);
    
    document.body.appendChild(overlay);
  }
  
  function searchProducts(query) {
    const results = document.getElementById('searchResults');
    if (!query.trim()) {
      results.innerHTML = '';
      return;
    }
    
    const filtered = products.filter(p => 
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.desc.toLowerCase().includes(query.toLowerCase()) ||
      p.catLabel.toLowerCase().includes(query.toLowerCase())
    );
    
    if (!filtered.length) {
      results.innerHTML = '<div class="search-no-results">Tidak ada produk yang ditemukan</div>';
      return;
    }
    
    results.innerHTML = filtered.map(p => `
      <div class="search-result-item" onclick="TiaraCart.addToCartFromSearch(${p.id}, '${p.variants ? p.variants[0] : 'Standar'}', ${p.price}, '${p.name.replace(/'/g, "\\'")}', '${p.emoji || '🍰'}')">
        <div style="display:flex;align-items:center;">
          <span class="search-result-emoji">${p.emoji || '🍰'}</span>
          <div>
            <div class="search-result-name">${p.name}</div>
            <div class="search-result-price">${p.price ? 'Rp ' + Number(p.price).toLocaleString('id-ID') : ''}</div>
          </div>
        </div>
      </div>
    `).join('');
  }
  
  function openSearch() {
    ensureSearchUI();
    const overlay = document.getElementById('searchOverlay');
    if (overlay) overlay.classList.add('open');
    const input = document.getElementById('searchInput');
    if (input) input.focus();
    document.body.style.overflow = 'hidden';
  }
  
  function closeSearch() {
    const overlay = document.getElementById('searchOverlay');
    if (overlay) overlay.classList.remove('open');
    document.body.style.overflow = '';
  }
  
  function addToCartFromSearch(id, variant, price, name, emoji) {
    const item = { id, name, price: Number(price), variant, qty: 1, emoji };
    addToCart(item);
    closeSearch();
  }
  
  function ensureSearchButton() {
    let btn = document.getElementById('searchBtn');
    if (btn) return;
    
    const navRight = document.querySelector('nav .nav-right');
    if (!navRight) return;
    
    btn = document.createElement('button');
    btn.id = 'searchBtn';
    btn.type = 'button';
    btn.className = 'nav-search-btn';
    btn.innerHTML = '🔍 cari';
    btn.onclick = openSearch;
    btn.title = 'Cari produk';
    
    const cartBtn = document.getElementById('cartBtn');
    if (cartBtn && navRight.contains(cartBtn)) {
      navRight.insertBefore(btn, cartBtn);
    } else {
      navRight.appendChild(btn);
    }
  }
  
  function ensureSearchStyles() {
    if (document.getElementById('searchStylesheet')) return;
    const link = document.createElement('link');
    link.id = 'searchStylesheet';
    link.rel = 'stylesheet';
    link.href = 'cart.css';
    document.head.appendChild(link);
  }
  
  // Initialize search UI after DOM ready
  ensureSearchButton();
  ensureSearchStyles();
  const overlay = document.getElementById('searchOverlay');
  if (!overlay) {
    ensureSearchUI();
    const input = document.getElementById('searchInput');
    if (input) input.addEventListener('input', e => searchProducts(e.target.value));
  }
  
  // ----- Cart Totals & Helpers -----
  /**
   * Calculate total price of selected items
   * Returns 0 if any custom order (price = 0) exists
   */
  function getCartTotals() {
    const selectedItems = cart.filter(item => item.checked !== false);
    const hasCustomOrder = selectedItems.some(item => item.price === 0);
    const total = hasCustomOrder ? 0 : selectedItems.reduce((sum, item) => sum + ((item.price || 0) * (item.qty || 0)), 0);
    return { total, hasCustomOrder };
  }
  
  function showToast(msg) {
    if (window.showToast) return window.showToast(msg);
    const t = document.createElement('div');
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2500);
  }
  
  // ----- Cart Item Selection -----
  function toggleCartItemSelect(id, variant) {
    const item = cart.find(i => i.id === id && i.variant === variant);
    if (item) {
      item.checked = !item.checked;
      saveCart();
      renderCart();
    }
  }
  
  function selectAllCartItems() {
    cart.forEach(item => item.checked = true);
    saveCart();
    renderCart();
  }
  
  function deselectAllCartItems() {
    cart.forEach(item => item.checked = false);
    saveCart();
    renderCart();
  }
  
  // ----- PDF Export (HTML2PDF) -----
  let pdfLibPromise = null;
  
  function ensurePdfLib() {
    if (pdfLibPromise) return pdfLibPromise;
    if (window.html2pdf) return pdfLibPromise = Promise.resolve(window.html2pdf);
    
    pdfLibPromise = new Promise(resolve => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
      s.onload = () => resolve(window.html2pdf);
      s.onerror = () => resolve(null);
      document.head.appendChild(s);
    });
    return pdfLibPromise;
  }
  
  async function downloadReceiptPdf() {
    const pdfLib = await ensurePdfLib();
    if (!pdfLib) {
      showToast('Gagal memuat library PDF. Silakan coba "Cetak" atau gunakan browser yang mendukung.');
      return;
    }
    
    const wrapper = document.createElement('div');
    const bgUrl = (() => {
      try {
        return new URL('bg.jpeg', window.location.href).href;
      } catch(e) {
        return 'bg.jpeg';
      }
    })();
    
    wrapper.style.position = 'fixed';
    wrapper.style.top = '-9999px';
    wrapper.style.left = '-9999px';
    wrapper.style.width = '794px';
    wrapper.style.background = `url('${bgUrl}') center/cover no-repeat`;
    wrapper.style.padding = '20px';
    wrapper.style.boxSizing = 'border-box';
    wrapper.innerHTML = getReceiptHtml();
    document.body.appendChild(wrapper);
    
    const sourceEl = wrapper.querySelector('body') || wrapper;
    try {
      await pdfLib().set({
        margin: 10,
        filename: `Struk-TiaraCake-${Date.now()}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, allowTaint: true },
        jsPDF: { unit: 'pt', format: 'a4', orientation: 'portrait' },
      }).from(sourceEl).save();
      markOrderComplete();
      showToast('✅ Struk PDF terdownload. Terima kasih!');
    } catch(e) {
      console.error('PDF export failed', e);
      showToast('Gagal membuat PDF. Silakan coba "Cetak".');
    } finally {
      wrapper.remove();
    }
  }
  
  // ----- Cart UI Helpers -----
  function updateBadge() {
    const el = document.getElementById('cartCount');
    if (!el) return;
    const count = cart.reduce((sum, item) => sum + (item.qty || 0), 0);
    el.textContent = count || '';
    el.style.display = count ? 'inline-flex' : 'none';
  }
  
  function ensureCartUI() {
    if (document.getElementById('cartOverlay')) return;
    
    const overlay = document.createElement('div');
    overlay.id = 'cartOverlay';
    overlay.className = 'cart-overlay';
    overlay.onclick = closeCart;
    
    const box = document.createElement('div');
    box.className = 'cart-box';
    box.onclick = e => e.stopPropagation();
    box.innerHTML = `<button class="cart-close" onclick="TiaraCart.closeCart()">✕</button><div id="cartContent" class="cart-content"></div>`;
    overlay.appendChild(box);
    document.body.appendChild(overlay);
  }
  
  function ensureCartStyles() {
    if (!document.getElementById('cartStylesheet')) {
      const link = document.createElement('link');
      link.id = 'cartStylesheet';
      link.rel = 'stylesheet';
      link.href = 'cart.css';
      document.head.appendChild(link);
    }
    if (!document.getElementById('receiptStylesheet')) {
      const link = document.createElement('link');
      link.id = 'receiptStylesheet';
      link.rel = 'stylesheet';
      link.href = 'receipt.css';
      document.head.appendChild(link);
    }
  }
  
  function ensureCartButton() {
    let btn = document.getElementById('cartBtn');
    if (btn) {
      btn.onclick = openCart;
      return;
    }
    const navRight = document.querySelector('nav .nav-right');
    if (!navRight) return;
    
    btn = document.createElement('button');
    btn.id = 'cartBtn';
    btn.type = 'button';
    btn.className = 'btn-cart';
    btn.innerHTML = '🛒 <span id="cartCount" class="cart-badge"></span>';
    btn.onclick = openCart;
    navRight.insertBefore(btn, navRight.firstChild);
    updateBadge();
  }
  
  // ----- Cart Operations -----
  function openCart() {
    ensureCartUI();
    renderCart();
    const o = document.getElementById('cartOverlay');
    if (o) o.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  
  function closeCart() {
    const o = document.getElementById('cartOverlay');
    if (o) o.classList.remove('open');
    document.body.style.overflow = '';
  }
  
  /**
   * Add item to cart with validation.
   * If same product and variant exists, increase quantity.
   */
  function addToCart(item) {
    if (!item) { console.error('addToCart: item is null/undefined'); return false; }
    if (!item.id) { console.error('addToCart: item.id is missing'); return false; }
    if (!item.name) { console.error('addToCart: item.name is missing'); return false; }
    if (!item.price && item.price !== 0) { console.error('addToCart: item.price is missing'); return false; }
    
    const variant = item.variant || 'Standar';
    const qty = Number(item.qty || 1);
    const existing = cart.find(i => i.id === item.id && i.variant === variant);
    
    if (existing) {
      existing.qty = (existing.qty || 0) + qty;
    } else {
      cart.push({
        id: item.id,
        name: item.name,
        price: item.price,
        variant,
        qty,
        emoji: item.emoji || '🍰',
        checked: true
      });
    }
    
    saveCart();
    updateBadge();
    showToast('✅ Ditambahkan ke keranjang!');
    return true;
  }
  
  function changeCartQty(id, variant, delta) {
    const item = cart.find(i => i.id === id && i.variant === variant);
    if (!item) return;
    item.qty = Math.max(1, (item.qty || 0) + delta);
    if (item.qty === 0) {
      cart = cart.filter(i => !(i.id === id && i.variant === variant));
    }
    saveCart();
    renderCart();
  }
  
  function removeCartItem(id, variant) {
    cart = cart.filter(i => !(i.id === id && i.variant === variant));
    saveCart();
    renderCart();
  }
  
  // Alias for removeCartItem
  function deleteItem(id, variant) {
    removeCartItem(id, variant);
  }
  
  // ----- Cart Rendering (HTML) -----
  function renderCart() {
    ensureCartUI();
    const container = document.getElementById('cartContent');
    if (!container) return;
    updateBadge();
    
    if (!cart.length) {
      container.innerHTML = `<div class="cart-empty">Keranjang masih kosong. Tambahkan produk dulu ya 😊</div><div class="cart-actions"><button class="cart-btn" onclick="TiaraCart.closeCart()">Tutup</button></div>`;
      return;
    }
    
    const totals = getCartTotals();
    const selectedCount = cart.filter(item => item.checked !== false).length;
    
    container.innerHTML = `
      <div class="cart-header">
        <h2>Keranjang Anda</h2>
        <div class="cart-actions">
          <button class="cart-btn" onclick="TiaraCart.checkout()">Checkout</button>
          <button class="cart-btn" onclick="TiaraCart.clearCart()" style="background:rgba(232,160,176,0.25);color:var(--rose-dark);">Kosongkan</button>
        </div>
      </div>
      <div style="padding:0.75rem;background:rgba(232,160,176,0.1);border-radius:10px;margin-bottom:0.75rem;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:0.9rem;color:var(--text-muted);"><strong>${selectedCount}</strong> dari <strong>${cart.length}</strong> item dipilih</span>
        <div style="display:flex;gap:0.5rem;">
          <button class="cart-btn" style="padding:0.4rem 0.8rem;font-size:0.8rem;background:rgba(196,105,126,0.15);" onclick="TiaraCart.selectAllCartItems()">Pilih Semua</button>
          <button class="cart-btn" style="padding:0.4rem 0.8rem;font-size:0.8rem;background:rgba(196,105,126,0.15);" onclick="TiaraCart.deselectAllCartItems()">Batal Pilih</button>
        </div>
      </div>
      <table class="cart-table">
        <thead>
          <tr><th style="width:30px;"></th><th>Produk</th><th>Jumlah</th><th style="text-align:right;">Subtotal</th><th></th></tr>
        </thead>
        <tbody>
          ${cart.map(item => `
            <tr data-id="${item.id}" data-variant="${item.variant}" style="opacity:${item.checked !== false ? '1' : '0.6'};">
              <td style="text-align:center;"><input type="checkbox" ${item.checked !== false ? 'checked' : ''} onchange="TiaraCart.toggleCartItemSelect(${item.id},'${item.variant}')" style="cursor:pointer;"></td>
              <td><div class="cart-item-name">${item.name}</div><div style="font-size:0.8rem;color:var(--text-muted);">${item.variant}</div></td>
              <td><div style="display:flex;align-items:center;gap:0.5rem;"> <button class="cart-btn" style="padding:0.3rem 0.6rem;min-width:0;" onclick="TiaraCart.changeCartQty(${item.id},'${item.variant}',-1)">−</button><span>${item.qty}</span><button class="cart-btn" style="padding:0.3rem 0.6rem;min-width:0;" onclick="TiaraCart.changeCartQty(${item.id},'${item.variant}',1)">+</button></div></td>
              <td style="text-align:right;">${fmtPrice(item.price * item.qty)}</td>
              <td><button class="cart-btn" style="background:rgba(232,160,176,0.2);color:var(--rose-dark);" onclick="TiaraCart.removeCartItem(${item.id},'${item.variant}')">Hapus</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div class="cart-summary"><div>Total</div><div>${fmtPrice(totals.total)}${totals.hasCustomOrder ? '<br><small style="color:var(--text-muted);font-weight:400;">(Harga custom order akan dikonfirmasi)</small>' : ''}</div></div>
      <div class="receipt-actions">
        <button class="cart-btn" onclick="TiaraCart.checkout()">Lanjutkan ke Struk</button>
        <button class="cart-btn" onclick="TiaraCart.closeCart()" style="background:rgba(232,160,176,0.25);color:var(--rose-dark);">Tutup</button>
      </div>
    `;
  }
  
  // ----- Checkout Flow -----
  function renderCheckout() {
    ensureCartUI();
    const container = document.getElementById('cartContent');
    if (!container) return;
    const totals = getCartTotals();
    
    container.innerHTML = `
      <div class="cart-header">
        <h2>Lengkapi Informasi</h2>
        <div class="cart-actions"><button class="cart-btn" onclick="TiaraCart.backToCart()">Kembali ke Keranjang</button></div>
      </div>
      <div style="margin-bottom:1rem;color:var(--text-muted);">Isi data pemesanan sebelum lanjut ke struk.</div>
      <div style="display:grid;gap:0.75rem;">
        <label style="font-weight:600;">Nama<span style="color:#e87070;">*</span><input type="text" id="checkoutName" value="${checkoutInfo.name || ''}" style="width:100%;padding:0.65rem 0.75rem;border:1px solid rgba(42,26,31,0.2);border-radius:10px;"/></label>
        <label style="font-weight:600;">No. HP<span style="color:#e87070;">*</span><input type="tel" id="checkoutPhone" value="${checkoutInfo.phone || ''}" style="width:100%;padding:0.65rem 0.75rem;border:1px solid rgba(42,26,31,0.2);border-radius:10px;"/></label>
        <label style="font-weight:600;">Tanggal Acara<span style="color:#e87070;">*</span><input type="date" id="checkoutDate" value="${checkoutInfo.eventDate || ''}" style="width:100%;padding:0.65rem 0.75rem;border:1px solid rgba(42,26,31,0.2);border-radius:10px;"/></label>
        <label style="font-weight:600;">Alamat : <span style="color:#e87070;">*</span><textarea id="checkoutAddress" rows="2" style="width:100%;padding:0.65rem 0.75rem;border:1px solid rgba(42,26,31,0.2);border-radius:10px;resize:vertical;">${checkoutInfo.address || ''}</textarea></label>
        <label style="font-weight:600;">Catatan (opsional)<textarea id="checkoutNotes" rows="2" style="width:100%;padding:0.65rem 0.75rem;border:1px solid rgba(42,26,31,0.2);border-radius:10px;resize:vertical;">${checkoutInfo.notes || ''}</textarea></label>
      </div>
      <div class="cart-summary" style="margin-top:1.5rem;"><div>Total</div><div>${fmtPrice(totals.total)}</div></div>
      <div class="receipt-actions">
        <button class="cart-btn" onclick="TiaraCart.submitCheckout()">Lanjutkan ke Struk</button>
        <button class="cart-btn" onclick="TiaraCart.backToCart()" style="background:rgba(232,160,176,0.25);color:var(--rose-dark);">Kembali</button>
      </div>
    `;
  }
  
  function submitCheckout() {
    const name = document.getElementById('checkoutName').value.trim();
    const phone = document.getElementById('checkoutPhone').value.trim();
    const eventDate = document.getElementById('checkoutDate').value;
    const address = document.getElementById('checkoutAddress').value.trim();
    const notes = document.getElementById('checkoutNotes').value.trim();
    
    if (!name || !phone || !eventDate || !address) {
      showToast('Mohon lengkapi semua data wajib.');
      return;
    }
    
    checkoutInfo = { name, phone, eventDate, address, notes };
    saveCheckout();
    saveLastOrder();
    renderReceipt();
    clearCartAfterCheckout();
    clearCheckoutInfo();
  }
  
  function checkout() {
    if (!cart.length) {
      showToast('Keranjang kosong. Tambahkan dulu ya!');
      return;
    }
    renderCheckout();
  }
  
  // ----- Receipt Rendering & Export -----
  function renderReceipt() {
    ensureCartUI();
    const container = document.getElementById('cartContent');
    if (!container) return;
    const receipt = getReceiptOrder();
    const totals = receipt.totals;
    
    container.innerHTML = `
      <div class="receipt-preview-wrapper">
        <div class="cart-header receipt-header">
          <div class="receipt-header-inner">
            <div class="receipt-logo"><img src="logo.jpeg" alt="Logo Tiara Cake"></div>
            <div><h2>Struk Pesanan</h2><div class="receipt-header-subtitle">No. Pesanan: <strong>${'#' + Date.now()}</strong></div></div>
          </div>
          <div class="cart-actions">
            <button class="cart-btn" onclick="TiaraCart.backToCart()">Kembali ke Keranjang</button>
            <button class="cart-btn" onclick="TiaraCart.closeCart()" style="background:rgba(232,160,176,0.25);color:var(--rose-dark);">Tutup</button>
          </div>
        </div>
        <div class="receipt-background">
          <div style="font-weight:700;color:var(--rose-dark);margin-bottom:0.5rem;">Detail Pesanan</div>
          <div class="receipt-details-list">
            <div class="receipt-detail-item"><span>Nama : </span><strong>${receipt.checkoutInfo.name || '-'}</strong></div>
            <div class="receipt-detail-item"><span>HP:</span><strong>${receipt.checkoutInfo.phone || '-'}</strong></div>
            <div class="receipt-detail-item"><span>Tgl Acara:</span><strong>${receipt.checkoutInfo.eventDate || '-'}</strong></div>
            <div class="receipt-detail-item"><span>Alamat:</span><strong>${receipt.checkoutInfo.address || '-'}</strong></div>
            <div class="receipt-detail-item receipt-detail-note"><span>Catatan:</span><strong>${receipt.checkoutInfo.notes || '-'}</strong></div>
          </div>
        </div>
        <div class="receipt-table-wrapper">
          <table class="receipt-table">
            <thead>
              <tr><th>Produk</th><th>Varian</th><th style="text-align:center;">Qty</th><th style="text-align:right;">Subtotal</th></tr>
            </thead>
            <tbody>
              ${receipt.items.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.variant}</td>
                  <td style="text-align:center;">${item.qty}</td>
                  <td style="text-align:right;">${fmtPrice(item.price * item.qty)}</td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="3" style="text-align:right;padding-top:0.75rem;font-weight:700;">Total</td>
                <td style="text-align:right;padding-top:0.75rem;font-weight:700;">${fmtPrice(totals.total)}${totals.hasCustomOrder ? '<br><small style="color:var(--text-muted);font-weight:400;">(Harga custom order akan dikonfirmasi)</small>' : ''}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div class="receipt-actions">
          <button class="cart-btn" onclick="TiaraCart.printReceipt()">Cetak / Simpan PDF</button>
          <button class="cart-btn" onclick="TiaraCart.downloadReceiptDoc()">Download Word</button>
          <button class="cart-btn" onclick="window.location.href='ulasan.html'">Tambah Ulasan</button>
        </div>
      </div>
    `;
  }
  
  /**
   * Generate HTML string for receipt (used for PDF/Word export)
   */
  function getReceiptHtml() {
    const receipt = getReceiptOrder();
    const totals = receipt.totals;
    const now = new Date();
    const orderId = `#${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${now.getTime()}`;
    
    const itemsHtml = receipt.items.map(item => `
      <tr>
        <td>${item.name}</td>
        <td style="text-align:center;">${item.qty}</td>
        <td style="text-align:right;">${fmtPrice(item.price * item.qty)}</td>
      </tr>
    `).join('');
    
    return `<!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="utf-8">
        <title>Struk Pesanan</title>
        <link rel="stylesheet" href="receipt.css">
      </head>
      <body>
        <div class="receipt-wrapper">
          <div class="receipt-card">
            <div class="receipt-header">
              <div class="receipt-header-inner">
                <div class="receipt-logo"><img src="logo.jpeg" alt="Logo Tiara Cake"></div>
                <div><h2>🍰 Tiara Cake</h2><span class="receipt-header-subtitle">Struk Pesanan ${orderId}</span></div>
              </div>
              <div class="receipt-meta">${now.toLocaleString('id-ID')}</div>
            </div>
            <div class="receipt-background">
              <div style="font-weight:700;color:#8b3a50;margin-bottom:0.5rem;">Detail Pesanan</div>
              <div class="receipt-details-list">
                <div class="receipt-detail-item"><span>Nama:</span><strong>${receipt.checkoutInfo.name || '-'}</strong></div>
                <div class="receipt-detail-item"><span>HP:</span><strong>${receipt.checkoutInfo.phone || '-'}</strong></div>
                <div class="receipt-detail-item"><span>Tgl Acara:</span><strong>${receipt.checkoutInfo.eventDate || '-'}</strong></div>
                <div class="receipt-detail-item"><span>Alamat:</span><strong>${receipt.checkoutInfo.address || '-'}</strong></div>
                <div class="receipt-detail-item receipt-detail-note"><span>Catatan:</span><strong>${receipt.checkoutInfo.notes || '-'}</strong></div>
              </div>
            </div>
            <div class="receipt-table-wrapper">
              <table class="receipt-table">
                <thead>
                  <tr><th>Produk</th><th style="text-align:center;">Qty</th><th style="text-align:right;">Subtotal</th></tr>
                </thead>
                <tbody>${itemsHtml}</tbody>
                <tfoot>
                  <tr>
                    <td colspan="2" style="text-align:right;padding-top:1rem;font-weight:700;">Total</td>
                    <td style="text-align:right;padding-top:1rem;font-weight:700;">${fmtPrice(totals.total)}${totals.hasCustomOrder ? '<br><small style="color:#5a3b47;font-weight:400;">(Harga custom order akan dikonfirmasi)</small>' : ''}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <div class="receipt-thanks">Terima kasih telah berbelanja di Tiara Cake! Simpan struk ini untuk referensi.</div>
          </div>
        </div>
      </body>
      </html>`;
  }
  
  function printReceipt() {
    const html = getReceiptHtml();
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 300);
  }
  
  function downloadReceiptDoc() {
    const html = getReceiptHtml();
    const blob = new Blob([html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Struk-TiaraCake-${Date.now()}.doc`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    markOrderComplete();
    showToast('✅ Struk terdownload. Keranjang dikosongkan. Terima kasih!');
  }
  
  // ============================================
  // INITIALIZATION
  // ============================================
  function init() {
    loadCart();
    loadCheckout();
    ensureCartStyles();
    ensureCartUI();
    ensureSearchUI();
    updateBadge();
    ensureCartButton();
  }
  
  // Expose public API to window.TiaraCart
  window.TiaraCart = {
    init,
    addToCart,
    openCart,
    closeCart,
    changeCartQty,
    removeCartItem,
    deleteItem,
    clearCart,
    checkout,
    renderCheckout,
    submitCheckout,
    printReceipt,
    downloadReceiptPdf,
    downloadReceiptDoc,
    setCheckoutInfo,
    clearCheckoutInfo,
    registerProducts,
    openSearch,
    closeSearch,
    addToCartFromSearch,
    searchProducts,
    backToCart,
    toggleCartItemSelect,
    selectAllCartItems,
    deselectAllCartItems
  };
  
  // Auto-initialize when DOM is ready
  window.addEventListener('DOMContentLoaded', init);
})();