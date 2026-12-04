(function () {
  const page = document.body.dataset.page || '';
  const data = window.CupData;
  const store = window.CupStore;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const money = store.money;
  const readProduct = id => store.products().find(product => product.id === id);
  const demoProfile = { name: 'Mira Kapoor', email: 'mira@example.com', phone: '+91 98765 01234', address: '18, Pali Hill', city: 'Mumbai', state: 'Maharashtra', pin: '400050' };

  function notify(message, isError = false) {
    const region = $('.toast-region');
    if (!region) return;
    const notice = document.createElement('div');
    notice.className = `toast${isError ? ' toast-error' : ''}`;
    notice.setAttribute('role', isError ? 'alert' : 'status');
    notice.textContent = message;
    region.append(notice);
    window.setTimeout(() => notice.remove(), 3400);
  }

  function updateBagCount() {
    const count = store.cartCount();
    $$('[data-cart-count]').forEach(node => { node.textContent = String(count); });
    $$('.cart-link').forEach(node => node.setAttribute('aria-label', `Shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`));
  }

  function productKicker(product) {
    if (product.category === 'fruit') return 'Fruit blend';
    if (product.category === 'plant-based') return 'Plant based';
    return 'Oat blend';
  }

  function setProductCard(product, card, index, style) {
    card.dataset.category = product.category;
    card.classList.toggle('featured-large', style === 'featured' && index === 0);
    card.classList.toggle('featured-tall', style === 'featured' && index > 0);
    card.classList.toggle('bestseller-one', style === 'bestseller' && index === 0);
    card.classList.toggle('bestseller-two', style === 'bestseller' && index > 0);
    card.classList.toggle('catalogue-first', style === 'catalogue' && index === 0);
    card.classList.toggle('catalogue-card', style === 'catalogue');
    card.querySelector('[data-detail-link]').href = `product-details.html?id=${encodeURIComponent(product.id)}`;
    const photo = card.querySelector('[data-product-image]');
    photo.src = product.image;
    photo.alt = `${product.name}, ${product.descriptor}`;
    const badge = card.querySelector('[data-product-badge]');
    badge.textContent = product.badge || '';
    badge.hidden = !product.badge;
    card.querySelector('[data-product-kicker]').textContent = `${productKicker(product)} · ${product.size}`;
    const titleLink = card.querySelector('[data-product-title]');
    titleLink.textContent = product.name;
    titleLink.href = `product-details.html?id=${encodeURIComponent(product.id)}`;
    card.querySelector('[data-product-description]').textContent = product.descriptor;
    card.querySelector('[data-product-flavours]').textContent = product.flavours.join(' · ');
    card.querySelector('[data-product-price]').textContent = money(product.price);
    const addButton = card.querySelector('[data-add-product]');
    addButton.dataset.productId = product.id;
    addButton.setAttribute('aria-label', `Quick add ${product.name}`);
    const unavailable = Number(product.stock) <= 0;
    addButton.disabled = unavailable;
    addButton.textContent = unavailable ? 'Sold out' : 'Quick add +';
    const buyButton = card.querySelector('[data-buy-product]');
    if (buyButton) {
      buyButton.dataset.productId = product.id;
      buyButton.setAttribute('aria-label', `Buy ${product.name} now`);
      buyButton.hidden = style !== 'catalogue' || unavailable;
    }
  }

  function renderProductLists() {
    const template = $('#product-card-template');
    if (!template) return;
    $$('[data-product-list]').forEach(list => {
      const style = list.dataset.listStyle || 'catalogue';
      const specified = (list.dataset.productIds || '').split(',').filter(Boolean);
      let items = specified.length ? specified.map(readProduct).filter(Boolean) : store.products();
      if (list.hasAttribute('data-exclude-detail')) {
        const currentId = new URLSearchParams(window.location.search).get('id');
        items = items.filter(product => product.id !== currentId).slice(0, 3);
      }
      const fragment = document.createDocumentFragment();
      items.forEach((product, index) => {
        const card = template.content.firstElementChild.cloneNode(true);
        setProductCard(product, card, index, style);
        fragment.append(card);
      });
      list.replaceChildren(fragment);
      if (style === 'catalogue') filterCatalogue();
    });
  }

  function filterCatalogue() {
    const list = $('[data-list-style="catalogue"]');
    if (!list) return;
    const query = ($('[data-search]')?.value || '').trim().toLocaleLowerCase();
    const selected = $('[data-filter].is-selected')?.dataset.filter || 'all';
    const sort = $('[data-sort]')?.value || 'popular';
    let items = store.products().filter(product => {
      const content = `${product.name} ${product.descriptor} ${product.description} ${product.flavours.join(' ')}`.toLocaleLowerCase();
      return (selected === 'all' || product.category === selected) && content.includes(query);
    });
    items.sort((a, b) => sort === 'price-low' ? a.price - b.price : sort === 'price-high' ? b.price - a.price : sort === 'name' ? a.name.localeCompare(b.name) : b.popularity - a.popularity);
    const template = $('#product-card-template');
    const fragment = document.createDocumentFragment();
    items.forEach((product, index) => {
      const card = template.content.firstElementChild.cloneNode(true);
      setProductCard(product, card, index, 'catalogue');
      fragment.append(card);
    });
    list.replaceChildren(fragment);
    const count = items.length;
    const label = `${count} ${count === 1 ? 'blend' : 'blends'}`;
    const topCount = $('.catalogue-intro [data-result-count]');
    const resultCount = $('[data-result-count-label]');
    if (topCount) topCount.textContent = `${count} small-batch ${count === 1 ? 'blend' : 'blends'}`;
    if (resultCount) resultCount.textContent = label;
    const empty = $('[data-empty-results]');
    if (empty) empty.hidden = count !== 0;
    list.hidden = count === 0;
  }

  function renderDetail() {
    if (page !== 'detail') return;
    const id = new URLSearchParams(window.location.search).get('id') || data.products[0].id;
    const product = readProduct(id) || store.products()[0];
    if (!product) return;
    document.title = `${product.name} — CUP2EAT`;
    $$('[data-detail-name]').forEach(node => { node.textContent = product.name; });
    $('[data-detail-descriptor]').textContent = product.descriptor;
    $('[data-detail-description]').textContent = product.description;
    $('[data-detail-kicker]').textContent = `${productKicker(product)} · ${product.size}`;
    $('[data-detail-ingredients]').textContent = `${product.ingredients}. No complicated stuff; just a good blend.`;
    const mainImage = $('[data-detail-image]');
    mainImage.src = product.image;
    mainImage.alt = `${product.name}, ${product.descriptor}`;
    $$('[data-gallery-view]').forEach((button, index) => {
      const thumb = $('img', button);
      thumb.src = product.image;
      thumb.alt = `${product.name}, ${['full serving', 'fruit and garnish', 'blend texture'][index]} view`;
    });
    $('[data-detail-base-price]').textContent = money(product.price);
    $('[data-detail-price]').textContent = money(product.price);
    $('[data-add-detail]').dataset.productId = product.id;
    $('[data-buy-now]').dataset.productId = product.id;
    const options = $('[data-flavour-options]');
    const flavourTemplate = $('#flavour-option-template');
    const fragment = document.createDocumentFragment();
    product.flavours.forEach((flavour, index) => {
      const option = flavourTemplate.content.firstElementChild.cloneNode(true);
      const input = $('input', option);
      const label = $('[data-flavour-label]', option);
      input.value = flavour;
      input.checked = index === 0;
      label.textContent = flavour;
      fragment.append(option);
    });
    options.replaceChildren(fragment);
    $('[data-quantity]').textContent = '1';
    $$('.thumbnail').forEach(button => button.classList.toggle('is-current', button === $('[data-gallery-view]')));
  }

  function cartLine(item, index) {
    const template = $('#cart-line-template');
    const line = template.content.firstElementChild.cloneNode(true);
    const link = line.querySelector('[data-cart-product-link]');
    link.href = `product-details.html?id=${encodeURIComponent(item.productId)}`;
    const photo = line.querySelector('[data-cart-image]');
    photo.src = item.image;
    photo.alt = item.name;
    const name = line.querySelector('[data-cart-product-name]');
    name.textContent = item.name;
    name.href = link.href;
    line.querySelector('[data-cart-flavour]').textContent = item.flavour;
    line.querySelector('[data-line-quantity]').textContent = String(item.quantity);
    line.querySelector('[data-line-total]').textContent = money(item.price * item.quantity);
    line.querySelectorAll('[data-cart-step]').forEach(button => {
      button.dataset.lineIndex = String(index);
      button.setAttribute('aria-label', `${button.dataset.cartStep === '-1' ? 'Decrease' : 'Increase'} ${item.name} quantity`);
    });
    line.querySelector('[data-remove-item]').dataset.lineIndex = String(index);
    return line;
  }

  function updateTotals(cart, prefix) {
    const subtotal = store.subtotal(cart);
    const discount = store.promoDiscount(cart);
    const delivery = subtotal >= 899 ? 0 : 49;
    const subtotalNode = $(`[data-${prefix}-subtotal]`);
    const discountNode = $(`[data-${prefix}-discount]`);
    const discountRow = $(`[data-${prefix}-discount-row]`);
    const deliveryNode = $(`[data-${prefix}-delivery]`);
    const totalNode = $(`[data-${prefix}-total]`);
    if (subtotalNode) subtotalNode.textContent = money(subtotal);
    if (discountNode) discountNode.textContent = `−${money(discount)}`;
    if (discountRow) discountRow.hidden = discount === 0;
    if (deliveryNode) deliveryNode.textContent = delivery === 0 ? 'On us' : money(delivery);
    if (totalNode) totalNode.textContent = money(subtotal - discount + delivery);
    if (prefix === 'cart') {
      const promoHint = $('[data-promo-hint]');
      const deliveryNote = $('[data-delivery-note]');
      if (promoHint) promoHint.hidden = discount > 0;
      if (deliveryNote) deliveryNote.textContent = delivery === 0 ? 'Your delivery is on us.' : 'Free delivery over ₹899.';
    }
  }

  function renderCart() {
    if (page !== 'cart') return;
    const cart = store.getCart();
    const section = $('[data-cart-content]');
    const empty = $('[data-empty-cart]');
    const recommendation = $('.cart-recommendations');
    if (section) section.hidden = cart.length === 0;
    if (empty) empty.hidden = cart.length !== 0;
    if (recommendation) recommendation.hidden = cart.length !== 0;
    const lines = $('[data-cart-lines]');
    if (lines) lines.replaceChildren(...cart.map(cartLine));
    if (cart.length) updateTotals(cart, 'cart');
  }

  function renderCheckout() {
    if (page !== 'checkout') return;
    const cart = store.getCart();
    const content = $('[data-checkout-content]');
    const empty = $('[data-checkout-empty]');
    const items = $('[data-checkout-items]');
    if (content) content.hidden = cart.length === 0;
    if (empty) empty.hidden = cart.length !== 0;
    if (!cart.length || !items) return;
    const template = $('#checkout-item-template');
    const fragment = document.createDocumentFragment();
    cart.forEach(item => {
      const row = template.content.firstElementChild.cloneNode(true);
      const photo = row.querySelector('[data-checkout-image]');
      photo.src = item.image;
      photo.alt = item.name;
      row.querySelector('[data-checkout-name]').textContent = item.name;
      row.querySelector('[data-checkout-flavour]').textContent = item.flavour;
      row.querySelector('[data-checkout-quantity]').textContent = String(item.quantity);
      row.querySelector('[data-checkout-line-total]').textContent = money(item.price * item.quantity);
      fragment.append(row);
    });
    items.replaceChildren(fragment);
    updateTotals(cart, 'checkout');
  }

  function renderAccount() {
    if (page !== 'account') return;
    const profile = store.fallback(store.keys.profile, demoProfile);
    const first = (profile.name || 'friend').split(' ')[0];
    $('[data-account-first-name]').textContent = `${first}.`;
    $('[data-account-name]').textContent = profile.name || 'CUP2EAT friend';
    $('[data-account-email]').textContent = profile.email || '';
    $('[data-account-initials]').textContent = (profile.name || 'C').split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase();
    $('[data-profile-name]').textContent = profile.name || '';
    $('[data-profile-email]').textContent = profile.email || '';
    $('[data-profile-phone]').textContent = profile.phone || 'Not added';
    $('[data-profile-address]').textContent = [profile.address, profile.city, profile.state, profile.pin].filter(Boolean).join(', ') || 'Not added';
    const form = $('[data-profile-form]');
    ['name', 'email', 'phone', 'address', 'city', 'state', 'pin'].forEach(key => { if (form.elements[key]) form.elements[key].value = profile[key] || ''; });
    const target = $('[data-account-orders]');
    const list = store.orders();
    const template = $('#account-order-template');
    const fragment = document.createDocumentFragment();
    list.forEach(order => {
      const row = template.content.firstElementChild.cloneNode(true);
      row.querySelector('[data-order-date]').textContent = order.date;
      row.querySelector('[data-order-id]').textContent = order.id;
      row.querySelector('[data-order-products]').textContent = order.items.map(item => item.name).join(' + ');
      row.querySelector('[data-order-status]').textContent = order.status;
      row.querySelector('[data-order-quantity]').textContent = String(order.items.reduce((sum, item) => sum + Number(item.quantity), 0));
      row.querySelector('[data-order-total]').textContent = money(order.total);
      row.querySelector('[data-order-tracking]').href = `tracking.html?id=${encodeURIComponent(order.id)}`;
      row.querySelector('[data-order-invoice]').href = `invoice.html?id=${encodeURIComponent(order.id)}`;
      fragment.append(row);
    });
    target.replaceChildren(fragment);
    $('[data-account-empty]').hidden = list.length !== 0;
  }

  function showTracking(order) {
    const empty = $('[data-tracking-empty]');
    const result = $('[data-tracking-result]');
    const notFound = $('[data-tracking-not-found]');
    if (!result) return;
    empty.hidden = Boolean(order);
    result.hidden = !order;
    notFound.hidden = true;
    if (!order) return;
    const current = Math.max(0, data.trackingSteps.indexOf(order.status));
    $('[data-track-id]').textContent = order.id;
    $('[data-track-status]').textContent = order.status;
    $('[data-track-date]').textContent = order.date;
    $('[data-track-quantity]').textContent = String(order.items.reduce((sum, item) => sum + Number(item.quantity), 0));
    $('[data-track-total]').textContent = money(order.total);
    $('[data-track-destination]').textContent = `${order.customer.city}, ${order.customer.state}`;
    $('[data-track-invoice]').href = `invoice.html?id=${encodeURIComponent(order.id)}`;
    const timeline = $('.tracking-timeline');
    timeline.className = `tracking-timeline is-step-${current}`;
    $$('[data-tracking-step]').forEach((step, index) => {
      const complete = index <= current;
      step.classList.toggle('is-complete', complete);
      step.classList.toggle('is-current', index === current);
      step.setAttribute('aria-current', index === current ? 'step' : 'false');
      step.querySelector('span').textContent = index < current ? '✓' : String(index + 1).padStart(2, '0');
    });
  }

  function renderInvoice() {
    if (page !== 'invoice') return;
    const requested = new URLSearchParams(window.location.search).get('id');
    const order = (requested && store.findOrder(requested)) || store.orders()[0];
    if (!order) return;
    const fields = {
      '[data-invoice-id]': order.id, '[data-invoice-customer]': order.customer.name, '[data-invoice-email]': order.customer.email,
      '[data-invoice-phone]': order.customer.phone, '[data-invoice-address]': [order.customer.address, order.customer.city, order.customer.state, order.customer.pin].filter(Boolean).join(', '),
      '[data-invoice-date]': order.date, '[data-invoice-order]': order.id, '[data-invoice-payment]': `${order.payment} · demo`,
      '[data-invoice-subtotal]': money(order.subtotal), '[data-invoice-delivery]': order.delivery ? money(order.delivery) : 'On us', '[data-invoice-total]': money(order.total)
    };
    Object.entries(fields).forEach(([selector, text]) => { $(selector).textContent = text || ''; });
    const discount = Number(order.discount) || 0;
    $('[data-invoice-discount-row]').hidden = discount === 0;
    $('[data-invoice-discount]').textContent = `−${money(discount)}`;
    const template = $('#invoice-line-template');
    const fragment = document.createDocumentFragment();
    order.items.forEach(item => {
      const row = template.content.firstElementChild.cloneNode(true);
      row.querySelector('[data-invoice-product]').textContent = item.name;
      row.querySelector('[data-invoice-flavour]').textContent = item.flavour;
      row.querySelector('[data-invoice-quantity]').textContent = String(item.quantity);
      row.querySelector('[data-invoice-unit-price]').textContent = money(item.price);
      row.querySelector('[data-invoice-line-total]').textContent = money(item.price * item.quantity);
      fragment.append(row);
    });
    $('[data-invoice-items]').replaceChildren(fragment);
  }

  function setWhatsAppLink() {
    const number = String(data.whatsappPhone || '').replace(/\D/g, '');
    const message = encodeURIComponent(data.supportMessage || 'Hello CUP2EAT, I have a question about an order.');
    $$('[data-whatsapp]').forEach(link => { link.href = `https://wa.me/${number}?text=${message}`; });
  }

  function begin() {
    updateBagCount();
    setWhatsAppLink();
    renderProductLists();
    renderDetail();
    renderCart();
    renderCheckout();
    renderAccount();
    renderInvoice();
    if (page === 'tracking') {
      const id = new URLSearchParams(window.location.search).get('id');
      if (id) {
        $('[name="orderId"]').value = id;
        showTracking(store.findOrder(id));
      }
    }
  }

  function addToBag(productId, flavour, quantity = 1, goToCheckout = false) {
    const product = readProduct(productId);
    if (!product) return notify('That blend is no longer available.', true);
    const result = store.add(productId, flavour || product.flavours[0], quantity);
    if (!result.ok) return notify(result.message, true);
    updateBagCount();
    notify(`${product.name} added to your bag.`);
    if (page === 'cart') renderCart();
    if (goToCheckout) window.location.href = 'checkout.html';
  }

  begin();

  document.addEventListener('click', event => {
    const menuButton = event.target.closest('[data-menu-toggle]');
    if (menuButton) {
      const nav = $('#primary-navigation');
      const open = menuButton.getAttribute('aria-expanded') !== 'true';
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      menuButton.classList.toggle('is-open', open);
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
      return;
    }
    const addButton = event.target.closest('[data-add-product]');
    if (addButton) { addToBag(addButton.dataset.productId); return; }
    const buyButton = event.target.closest('[data-buy-product]');
    if (buyButton) { addToBag(buyButton.dataset.productId, undefined, 1, true); return; }
    const filter = event.target.closest('[data-filter]');
    if (filter) {
      $$('[data-filter]').forEach(button => { const selected = button === filter; button.classList.toggle('is-selected', selected); button.setAttribute('aria-pressed', String(selected)); });
      filterCatalogue(); return;
    }
    if (event.target.closest('[data-clear-filters]')) {
      $('[data-search]').value = '';
      $('[data-sort]').value = 'popular';
      $('[data-filter="all"]').click(); return;
    }
    const amount = event.target.closest('[data-quantity-change]');
    if (amount) {
      const output = $('[data-quantity]');
      output.textContent = String(Math.max(1, Math.min(20, Number(output.textContent) + Number(amount.dataset.quantityChange))));
      const product = readProduct($('[data-add-detail]').dataset.productId);
      $('[data-detail-price]').textContent = money(product.price * Number(output.textContent)); return;
    }
    const cartQuantity = event.target.closest('[data-cart-step]');
    if (cartQuantity) {
      const index = Number(cartQuantity.dataset.lineIndex);
      const line = store.getCart()[index];
      if (!line) return;
      const product = readProduct(line.productId);
      const nextQuantity = Number(line.quantity) + Number(cartQuantity.dataset.cartStep);
      if (product && nextQuantity > Number(product.stock)) return notify(`Only ${product.stock} ${product.name} blend${Number(product.stock) === 1 ? '' : 's'} available in this demo.`, true);
      store.setQuantity(index, nextQuantity);
      updateBagCount(); renderCart(); return;
    }
    const removeButton = event.target.closest('[data-remove-item]');
    if (removeButton) {
      store.remove(Number(removeButton.dataset.lineIndex));
      updateBagCount(); renderCart(); notify('Blend removed from your bag.'); return;
    }
    const addDetail = event.target.closest('[data-add-detail]');
    if (addDetail) {
      addToBag(addDetail.dataset.productId, $('[name="flavour"]:checked')?.value, Number($('[data-quantity]').textContent)); return;
    }
    const buyNow = event.target.closest('[data-buy-now]');
    if (buyNow) {
      const quantity = Number($('[data-quantity]')?.textContent || 1);
      addToBag(buyNow.dataset.productId || readProduct(new URLSearchParams(window.location.search).get('id'))?.id, $('[name="flavour"]:checked')?.value, quantity, true); return;
    }
    const gallery = event.target.closest('[data-gallery-view]');
    if (gallery) {
      const image = $('[data-detail-image]');
      image.classList.remove('gallery-top', 'gallery-bottom');
      if (gallery.dataset.galleryView === '50% 25%') image.classList.add('gallery-top');
      if (gallery.dataset.galleryView === '50% 75%') image.classList.add('gallery-bottom');
      image.alt = gallery.querySelector('img').alt;
      $$('.thumbnail').forEach(button => button.classList.toggle('is-current', button === gallery)); return;
    }
    const passwordToggle = event.target.closest('[data-password-toggle]');
    if (passwordToggle) {
      const input = passwordToggle.parentElement.querySelector('input');
      input.type = input.type === 'password' ? 'text' : 'password';
      passwordToggle.textContent = input.type === 'password' ? 'Show' : 'Hide';
      passwordToggle.setAttribute('aria-label', input.type === 'password' ? 'Show password' : 'Hide password'); return;
    }
    if (event.target.closest('[data-profile-edit]')) {
      $('[data-profile-form]').hidden = false; $('[data-profile-view]').hidden = true; return;
    }
    if (event.target.closest('[data-profile-cancel]')) {
      $('[data-profile-form]').hidden = true; $('[data-profile-view]').hidden = false; return;
    }
    if (event.target.closest('[data-track-sample]')) {
      const input = $('[name="orderId"]');
      if (input) { input.value = 'C2E-2026-0104'; showTracking(store.findOrder(input.value)); }
      return;
    }
    if (event.target.closest('[data-print]')) { window.print(); return; }
  });

  document.addEventListener('input', event => {
    if (event.target.matches('[data-search]')) filterCatalogue();
    if (event.target.matches('[name="flavour"]')) {
      const product = readProduct($('[data-add-detail]').dataset.productId);
      $('[data-detail-price]').textContent = money(product.price * Number($('[data-quantity]').textContent));
    }
  });
  document.addEventListener('change', event => { if (event.target.matches('[data-sort]')) filterCatalogue(); });

  document.addEventListener('submit', event => {
    const form = event.target;
    if (form.matches('[data-newsletter]')) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const email = new FormData(form).get('email').toString().trim().toLowerCase();
      const list = store.fallback(store.keys.newsletter, []);
      if (!list.includes(email)) list.push(email);
      store.write(store.keys.newsletter, list);
      form.reset(); notify('You’re on the demo list. Lovely.'); return;
    }
    if (form.matches('[data-auth]')) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = Object.fromEntries(new FormData(form).entries());
      const kind = form.dataset.auth;
      if (kind === 'register' && values.password !== values.confirm) {
        $('[data-form-error]', form).textContent = 'Those passwords don’t quite match.'; return;
      }
      $('[data-form-error]', form).textContent = '';
      if (kind === 'register') {
        store.write(store.keys.profile, { ...store.fallback(store.keys.profile, demoProfile), name: values.name.trim(), email: values.email.trim() });
        notify('Your demo account is ready.');
        window.setTimeout(() => { window.location.href = 'account.html'; }, 600);
      } else if (kind === 'login') {
        notify('Demo sign-in complete. No credentials were checked.');
        window.setTimeout(() => { window.location.href = 'account.html'; }, 600);
      } else {
        form.reset(); notify('Demo reset message shown. No email was sent.');
      }
      return;
    }
    if (form.matches('[data-checkout]')) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = Object.fromEntries(new FormData(form).entries());
      const cart = store.getCart();
      if (!cart.length) return notify('Your bag is empty.', true);
      const inventory = store.products();
      const unavailable = cart.find(item => {
        const product = inventory.find(entry => entry.id === item.productId);
        return !product || Number(product.stock) < Number(item.quantity);
      });
      if (unavailable) { notify(`${unavailable.name} stock has changed. Please review your bag.`, true); window.location.href = 'cart.html'; return; }
      const subtotal = store.subtotal(cart);
      const discount = store.promoDiscount(cart);
      const delivery = subtotal >= 899 ? 0 : 49;
      const date = new Date().toISOString().slice(0, 10);
      const order = { id: `C2E-${date.slice(0, 4)}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`, date, status: 'Order placed', customer: { name: values.name.trim(), email: values.email.trim(), phone: values.phone.trim(), address: values.address.trim(), city: values.city.trim(), state: values.state.trim(), pin: values.pin.trim() }, items: cart, subtotal, discount, delivery, total: subtotal - discount + delivery, payment: values.payment, demo: true };
      const allOrders = store.orders();
      allOrders.unshift(order);
      store.write(store.keys.orders, allOrders);
      cart.forEach(item => {
        const product = inventory.find(entry => entry.id === item.productId);
        product.stock -= Number(item.quantity);
      });
      store.write(store.keys.products, inventory);
      store.write(store.keys.profile, { ...store.fallback(store.keys.profile, demoProfile), ...order.customer });
      store.clear();
      $('[data-checkout-content]').hidden = true;
      $('.checkout-intro').hidden = true;
      $('[data-confirm-order]').textContent = order.id;
      $('[data-confirm-count]').textContent = `${cart.reduce((sum, item) => sum + Number(item.quantity), 0)} blends`;
      $('[data-confirm-total]').textContent = money(order.total);
      $('[data-confirm-tracking]').href = `tracking.html?id=${encodeURIComponent(order.id)}`;
      $('[data-confirm-invoice]').href = `invoice.html?id=${encodeURIComponent(order.id)}`;
      $('[data-order-confirmation]').hidden = false;
      updateBagCount();
    }
    if (form.matches('[data-track]')) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const order = store.findOrder(new FormData(form).get('orderId'));
      if (order) showTracking(order);
      else { $('[data-tracking-empty]').hidden = true; $('[data-tracking-result]').hidden = true; $('[data-tracking-not-found]').hidden = false; }
    }
    if (form.matches('[data-profile-form]')) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = Object.fromEntries(new FormData(form).entries());
      store.write(store.keys.profile, { ...store.fallback(store.keys.profile, demoProfile), ...values });
      $('[data-profile-form]').hidden = true; $('[data-profile-view]').hidden = false;
      renderAccount(); notify('Your demo details are saved.');
    }
  });
})();
