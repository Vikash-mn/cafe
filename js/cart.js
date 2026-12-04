(function () {
  const keys = { products: 'cup2eat.products.v1', cart: 'cup2eat.cart.v1', orders: 'cup2eat.orders.v1', profile: 'cup2eat.profile.v1', newsletter: 'cup2eat.newsletter.v1' };
  const fallback = (key, value) => {
    try {
      const saved = localStorage.getItem(key);
      if (saved !== null) return JSON.parse(saved);
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) { /* The demo remains usable if browser storage is unavailable. */ }
    return JSON.parse(JSON.stringify(value));
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (_) { return false; }
  };
  const allProducts = () => fallback(keys.products, window.CupData.products);
  const getProduct = id => allProducts().find(product => product.id === id);
  const allOrders = () => fallback(keys.orders, window.CupData.demoOrders);
  const getCart = () => fallback(keys.cart, []);
  const cartCount = () => getCart().reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const subtotal = (cart = getCart()) => cart.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
  const promoDiscount = (cart = getCart()) => {
    const unitPrices = cart.flatMap(item => Array.from({ length: Math.max(0, Math.floor(Number(item.quantity) || 0)) }, () => Number(item.price) || 0)).sort((a, b) => a - b);
    let total = 0;
    for (let index = 0; index + 3 < unitPrices.length; index += 4) total += unitPrices[index];
    return total;
  };
  const add = (productId, flavour, quantity = 1) => {
    const product = getProduct(productId);
    if (!product) return { ok: false, message: 'That blend is no longer available.' };
    const count = Math.max(1, Math.floor(Number(quantity) || 1));
    const cart = getCart();
    const line = cart.find(item => item.productId === productId && item.flavour === flavour);
    const inCart = cart.filter(item => item.productId === productId).reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    if (Number(product.stock) <= 0) return { ok: false, message: `${product.name} is out of stock in this demo.` };
    if (inCart + count > Number(product.stock)) return { ok: false, message: `Only ${Number(product.stock) - inCart} ${product.name} blend${Number(product.stock) - inCart === 1 ? '' : 's'} left in this demo.` };
    if (line) line.quantity += count;
    else cart.push({ productId, name: product.name, image: product.image, flavour: flavour || product.flavours[0], price: Number(product.price), quantity: count });
    write(keys.cart, cart);
    return { ok: true, cart };
  };
  const setQuantity = (index, quantity) => {
    const cart = getCart();
    if (!cart[index]) return cart;
    if (quantity < 1) cart.splice(index, 1);
    else cart[index].quantity = Math.min(99, Math.floor(Number(quantity) || 1));
    write(keys.cart, cart);
    return cart;
  };
  const remove = index => setQuantity(index, 0);
  const clear = () => write(keys.cart, []);
  const money = amount => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(amount) || 0);
  const findOrder = id => allOrders().find(order => String(order.id).toLowerCase() === String(id || '').trim().toLowerCase());

  window.CupStore = { keys, fallback, write, products: allProducts, getProduct, orders: allOrders, getCart, cartCount, subtotal, promoDiscount, add, setQuantity, remove, clear, money, findOrder };
})();
