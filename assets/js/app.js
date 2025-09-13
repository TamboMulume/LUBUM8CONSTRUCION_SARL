// Fonctions utilitaires
function money(x){ return (Math.round(x*100)/100).toFixed(2); }
function waNumber(raw){ return raw.replace(/[^+0-9]/g,''); }

// Afficher les produits phares sur la page d'accueil
(function renderHomeProducts(){
  const el = document.getElementById('home-products');
  if(!el) return;
  LUCO.PRODUCTS.slice(0,4).forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<h3>${p.name}</h3>
      <p class="price">${money(p.price)} ${LUCO.CURRENCY}</p>
      <a class="btn btn-primary" href="order.html?pid=${encodeURIComponent(p.id)}">Commander</a>`;
    el.appendChild(card);
  });
})();

// Page des produits
(function renderProducts(){
  const el = document.getElementById('product-list');
  if(!el) return;
  LUCO.PRODUCTS.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<h3>${p.name}</h3>
      <p class="price">${money(p.price)} ${LUCO.CURRENCY}</p>
      <a class="btn" href="order.html?pid=${encodeURIComponent(p.id)}">Commander</a>`;
    el.appendChild(card);
  });
})();

// Page commande
(function initOrderForm(){
  const form = document.getElementById('order-form');
  if(!form) return;
  const sel = document.getElementById('product');
  const qty = document.getElementById('qty');
  const totalEl = document.getElementById('total');

  // Remplir la liste des produits
  sel.innerHTML = '<option value="">— Sélectionner —</option>'
    + LUCO.PRODUCTS.map(p => `<option value="${p.id}" data-price="${p.price}">${p.name} — ${money(p.price)} ${LUCO.CURRENCY}</option>`).join('');

  // Pré-sélection via ?pid=
  const params = new URLSearchParams(location.search);
  const pid = params.get('pid');
  if(pid){
    sel.value = pid;
  }

  function updateTotal(){
    const opt = sel.options[sel.selectedIndex];
    const price = opt ? parseFloat(opt.getAttribute('data-price')||'0') : 0;
    const q = parseFloat(qty.value||'0');
    const t = price*q;
    totalEl.textContent = `${money(t)} ${LUCO.CURRENCY}`;
  }
  sel.addEventListener('change', updateTotal);
  qty.addEventListener('input', updateTotal);
  updateTotal();

  form.addEventListener('submit', function(e){
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const productId = sel.value;
    if(!productId){ alert('Choisissez un produit.'); return; }
    const product = LUCO.PRODUCTS.find(p=>p.id===productId);
    const q = parseFloat(qty.value||'0');
    const address = document.getElementById('address').value.trim();
    const note = document.getElementById('note').value.trim();

    const total = money(product.price*q);
    const msg = [
      'Nouvelle commande via le site LUCO',
      'Nom: ' + name,
      'Tel: ' + phone,
      'Produit: ' + product.name + ' (' + money(product.price) + ' ' + LUCO.CURRENCY + ')',
      'Quantité: ' + q,
      'Total estimatif: ' + total + ' ' + LUCO.CURRENCY,
      'Adresse: ' + address,
      note ? ('Remarque: ' + note) : ''
    ].filter(Boolean).join('\n');

    const dest = waNumber(LUCO.PHONE);
    const url = 'https://wa.me/' + dest + '?text=' + encodeURIComponent(msg);
    window.open(url, '_blank');
  });
})();
