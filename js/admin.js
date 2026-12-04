(function () {
  const page = document.body.dataset.adminPage;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const store = window.CupStore;
  const money = store.money;
  const imagePath = path => String(path || '').startsWith('assets/') ? `../${path}` : String(path || '');
  const statuses = window.CupData.trackingSteps;

  function announce(message, error = false) {
    const region = $('.toast-region');
    const toast = document.createElement('div');
    toast.className = `toast${error ? ' toast-error' : ''}`;
    toast.setAttribute('role', error ? 'alert' : 'status');
    toast.textContent = message;
    region.append(toast);
    window.setTimeout(() => toast.remove(), 3200);
  }

  function renderDashboard() {
    if (page !== 'dashboard') return;
    const products = store.products();
    const orders = store.orders();
    $('[data-metric-products]').textContent = String(products.length);
    $('[data-metric-orders]').textContent = String(orders.length);
    $('[data-metric-revenue]').textContent = money(orders.reduce((total, order) => total + Number(order.total || 0), 0));
    $('[data-metric-pending]').textContent = String(orders.filter(order => order.status !== 'Delivered').length);

    const stockTarget = $('[data-low-stock-list]');
    const stockTemplate = $('#dashboard-stock-template');
    const lowStock = products.filter(product => Number(product.stock) <= 8).sort((a, b) => a.stock - b.stock).slice(0, 5);
    const stockFragment = document.createDocumentFragment();
    lowStock.forEach(product => {
      const row = stockTemplate.content.firstElementChild.cloneNode(true);
      const img = row.querySelector('[data-stock-image]');
      img.src = imagePath(product.image); img.alt = `${product.name} blend`;
      row.querySelector('[data-stock-name]').textContent = product.name;
      row.querySelector('[data-stock-quantity]').textContent = product.stock === 0 ? 'Out of stock' : `${product.stock} left`;
      row.querySelector('[data-stock-status]').textContent = product.stock <= 4 ? 'Low' : 'Running low';
      stockFragment.append(row);
    });
    stockTarget.replaceChildren(stockFragment);
    $('[data-stock-empty]').hidden = lowStock.length !== 0;

    const orderTarget = $('[data-dashboard-orders]');
    const orderTemplate = $('#dashboard-order-template');
    const orderFragment = document.createDocumentFragment();
    orders.slice(0, 5).forEach(order => {
      const row = orderTemplate.content.firstElementChild.cloneNode(true);
      row.querySelector('[data-dashboard-id]').textContent = order.id;
      row.querySelector('[data-dashboard-customer]').textContent = order.customer.name;
      row.querySelector('[data-dashboard-date]').textContent = order.date;
      row.querySelector('[data-dashboard-status]').textContent = order.status;
      row.querySelector('[data-dashboard-total]').textContent = money(order.total);
      row.querySelector('[data-dashboard-link]').href = `orders.html?order=${encodeURIComponent(order.id)}`;
      orderFragment.append(row);
    });
    orderTarget.replaceChildren(orderFragment);
    $('[data-orders-empty]').hidden = orders.length !== 0;
  }

  function currentProducts() {
    const query = ($('[data-admin-product-search]')?.value || '').trim().toLocaleLowerCase();
    return store.products().filter(product => `${product.name} ${product.category} ${product.flavours.join(' ')}`.toLocaleLowerCase().includes(query));
  }

  function renderProducts() {
    if (page !== 'products') return;
    const target = $('[data-products-table]');
    const template = $('#product-row-template');
    const list = currentProducts();
    const fragment = document.createDocumentFragment();
    list.forEach(product => {
      const row = template.content.firstElementChild.cloneNode(true);
      const img = row.querySelector('[data-admin-product-image]');
      img.src = imagePath(product.image); img.alt = `${product.name} product photo`;
      row.querySelector('[data-admin-product-name]').textContent = product.name;
      row.querySelector('[data-admin-product-category]').textContent = `${product.category} · ${product.size || '250 ml'}`;
      row.querySelector('[data-admin-product-price]').textContent = money(product.price);
      row.querySelector('[data-admin-product-flavours]').textContent = product.flavours.join(', ');
      const stockLabel = row.querySelector('[data-stock-label]');
      stockLabel.htmlFor = `stock-${product.id}`;
      stockLabel.textContent = `${product.name} stock quantity`;
      const stockInput = row.querySelector('[data-stock]');
      stockInput.id = `stock-${product.id}`;
      stockInput.dataset.productId = product.id;
      stockInput.value = String(Number(product.stock) || 0);
      const availability = document.createElement('span');
      availability.textContent = Number(product.stock) <= 0 ? 'Out of stock' : Number(product.stock) <= 8 ? 'Low stock' : 'In stock';
      if (Number(product.stock) <= 8) availability.className = 'low-stock-tag';
      row.querySelector('[data-admin-product-availability]').replaceChildren(availability);
      row.querySelector('[data-edit-product]').dataset.productId = product.id;
      row.querySelector('[data-delete-product]').dataset.productId = product.id;
      fragment.append(row);
    });
    target.replaceChildren(fragment);
    $('[data-products-count]').textContent = `${store.products().length} sample products`;
    $('[data-products-empty]').hidden = list.length !== 0;
  }

  function currentOrders() {
    const query = ($('[data-admin-order-search]')?.value || '').trim().toLocaleLowerCase();
    const status = $('[data-order-filter]')?.value || 'all';
    return store.orders().filter(order => {
      const matchesText = `${order.id} ${order.customer.name} ${order.customer.email} ${order.customer.city}`.toLocaleLowerCase().includes(query);
      return matchesText && (status === 'all' || order.status === status);
    });
  }

  function renderOrders() {
    if (page !== 'orders') return;
    const target = $('[data-orders-table]');
    const template = $('#order-row-template');
    const list = currentOrders();
    const fragment = document.createDocumentFragment();
    list.forEach(order => {
      const row = template.content.firstElementChild.cloneNode(true);
      row.querySelector('[data-order-id]').textContent = order.id;
      row.querySelector('[data-order-customer]').textContent = order.customer.name;
      row.querySelector('[data-order-email]').textContent = order.customer.email;
      row.querySelector('[data-order-date]').textContent = order.date;
      row.querySelector('[data-order-quantity]').textContent = String(order.items.reduce((sum, item) => sum + Number(item.quantity), 0));
      row.querySelector('[data-order-total]').textContent = money(order.total);
      const status = row.querySelector('[data-order-status]');
      status.dataset.orderId = order.id;
      status.id = `status-${order.id}`;
      status.value = order.status;
      const statusLabel = row.querySelector('[data-status-label]');
      statusLabel.htmlFor = status.id;
      statusLabel.textContent = `Update ${order.id} status`;
      row.querySelector('[data-view-order]').dataset.orderId = order.id;
      fragment.append(row);
    });
    target.replaceChildren(fragment);
    $('[data-orders-count]').textContent = `${store.orders().length} sample orders`;
    $('[data-orders-empty]').hidden = list.length !== 0;
  }

  function setProductForm(product) {
    const form = $('[data-product-form]');
    const dialog = $('[data-product-dialog]');
    const fields = form.elements;
    form.reset();
    form.dataset.editingId = product ? product.id : '';
    $('[data-product-modal-eyebrow]').textContent = product ? 'Tidy up this blend' : 'A new blend for the shelf';
    $('[data-product-modal-title]').textContent = product ? 'Edit product' : 'Add a product';
    $('[data-product-save]').textContent = product ? 'Save changes' : 'Add to demo shop';
    fields.name.value = product?.name || '';
    fields.price.value = String(product?.price ?? 329);
    fields.descriptor.value = product?.descriptor || '';
    fields.description.value = product?.description || '';
    fields.category.value = product?.category || 'fruit';
    fields.size.value = product?.size || '250 ml';
    fields.flavours.value = product?.flavours.join(', ') || 'Original';
    fields.stock.value = String(product?.stock ?? 20);
    fields.badge.value = product?.badge || '';
    fields.image.value = product?.image || 'assets/images/berry-smoothie.jpg';
    $('[data-image-preview]').src = imagePath(fields.image.value);
    $('[data-form-error]').textContent = '';
    dialog.showModal();
    fields.name.focus();
  }

  function showOrder(order) {
    if (!order) return;
    $('[data-modal-order-id]').textContent = order.id;
    $('[data-modal-customer-name]').textContent = order.customer.name;
    $('[data-modal-email]').textContent = order.customer.email;
    $('[data-modal-phone]').textContent = order.customer.phone;
    $('[data-modal-address]').textContent = [order.customer.address, order.customer.city, order.customer.state, order.customer.pin].filter(Boolean).join(', ');
    $('[data-modal-date-status]').textContent = `${order.date} · ${order.status}`;
    $('[data-modal-payment]').textContent = `${order.payment} · demo`;
    $('[data-modal-total]').textContent = money(order.total);
    const template = $('#order-item-template');
    const fragment = document.createDocumentFragment();
    order.items.forEach(item => {
      const row = template.content.firstElementChild.cloneNode(true);
      row.querySelector('[data-order-item-name]').textContent = `${item.quantity} × ${item.name} · ${item.flavour}`;
      row.querySelector('[data-order-item-price]').textContent = money(item.price * item.quantity);
      fragment.append(row);
    });
    $('[data-modal-items]').replaceChildren(fragment);
    $('[data-order-dialog]').showModal();
  }

  renderDashboard();
  renderProducts();
  renderOrders();
  if (page === 'orders') {
    const requestedOrder = new URLSearchParams(window.location.search).get('order');
    if (requestedOrder) showOrder(store.orders().find(order => order.id === requestedOrder));
  }

  document.addEventListener('input', event => {
    if (event.target.matches('[data-admin-product-search]')) renderProducts();
    if (event.target.matches('[data-admin-order-search]')) renderOrders();
    if (event.target.matches('[data-image-path]')) {
      $('[data-image-preview]').src = imagePath(event.target.value.trim());
      $('[data-image-preview]').alt = `Preview of ${$('[name="name"]').value || 'product image'}`;
    }
  });
  document.addEventListener('change', event => {
    if (event.target.matches('[data-order-filter]')) { renderOrders(); return; }
    if (event.target.matches('[data-stock]')) {
      const product = store.products().find(item => item.id === event.target.dataset.productId);
      if (!product) return;
      product.stock = Math.max(0, Math.min(9999, Math.floor(Number(event.target.value) || 0)));
      store.write(store.keys.products, store.products());
      renderProducts(); announce(`${product.name} stock updated.`); return;
    }
    if (event.target.matches('[data-order-status]')) {
      const list = store.orders();
      const order = list.find(item => item.id === event.target.dataset.orderId);
      if (!order) return;
      order.status = event.target.value;
      store.write(store.keys.orders, list);
      renderOrders(); announce(`${order.id} is now marked “${order.status}”.`);
    }
  });
  document.addEventListener('click', event => {
    if (event.target.closest('[data-new-product]')) { setProductForm(); return; }
    const edit = event.target.closest('[data-edit-product]');
    if (edit) { setProductForm(store.products().find(item => item.id === edit.dataset.productId)); return; }
    const remove = event.target.closest('[data-delete-product]');
    if (remove) {
      const product = store.products().find(item => item.id === remove.dataset.productId);
      if (!product || !window.confirm(`Remove ${product.name} from the demo catalogue?`)) return;
      store.write(store.keys.products, store.products().filter(item => item.id !== product.id));
      renderProducts(); announce(`${product.name} removed from the demo catalogue.`); return;
    }
    if (event.target.closest('[data-close-dialog]')) { event.target.closest('dialog').close(); return; }
    const details = event.target.closest('[data-view-order]');
    if (details) { showOrder(store.orders().find(order => order.id === details.dataset.orderId)); return; }
  });
  document.addEventListener('submit', event => {
    const form = event.target;
    if (!form.matches('[data-product-form]')) return;
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    const flavours = values.flavours.split(',').map(value => value.trim()).filter(Boolean);
    if (!flavours.length) { $('[data-form-error]').textContent = 'Add at least one flavour.'; return; }
    const list = store.products();
    const editingId = form.dataset.editingId;
    const slug = values.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 38) || 'new-blend';
    const id = editingId || (list.some(product => product.id === slug) ? `${slug}-${Date.now().toString().slice(-4)}` : slug);
    const existing = list.find(product => product.id === editingId);
    const updated = { ...(existing || { popularity: 50, accent: '#b85c3b', palette: '#ead2c7', ingredients: '' }), id, name: values.name.trim(), descriptor: values.descriptor.trim() || values.name.trim(), description: values.description.trim(), price: Math.max(1, Number(values.price)), category: values.category, size: values.size.trim(), flavours, stock: Math.max(0, Number(values.stock) || 0), badge: values.badge.trim(), image: values.image.trim() };
    if (existing) list[list.indexOf(existing)] = updated;
    else list.push(updated);
    store.write(store.keys.products, list);
    $('[data-product-dialog]').close();
    renderProducts();
    announce(`${updated.name} ${existing ? 'updated in' : 'added to'} the demo catalogue.`);
  });
})();
