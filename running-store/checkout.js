/* Shopping bag and checkout. Uses the catalog and selections in script.js. */
(() => {
  const keys = { bag: 'run-store-bag-v1', favorites: 'run-store-favorites-v1' };
  const quantityLimit = 3;
  const freeShippingAt = 5000;
  const shippingOptions = [
    { id: 'standard', name: 'Standard', eta: '3–5 business days', fee: 600 },
    { id: 'express', name: 'Express', eta: '1–2 business days', fee: 1400 },
  ];
  const sampleContact = { name: 'Alex Demo', email: 'alex@example.test', phone: '202-555-0147' };
  const sampleShipping = ['101 Sample Lane, Apt 4', 'Portland, OR 97201', 'United States'];
  const sampleBilling = ['24 Example Avenue', 'Seattle, WA 98101', 'United States'];

  const dialog = document.getElementById('store-dialog');
  const title = document.getElementById('store-dialog-title');
  const content = document.getElementById('store-content');
  const bagButton = document.getElementById('header-bag');
  const favoriteButton = document.getElementById('favorite-btn');
  const headerFavorites = document.getElementById('header-favorites');
  const addButton = document.getElementById('add-to-bag-btn');
  const status = document.getElementById('store-status');

  let bag = readArray(keys.bag).filter((item) =>
    item && COLORWAYS.some((colorway) => colorway.style === item.style) &&
    SIZES.some((size) => size.value === item.size && !size.disabled) &&
    Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= quantityLimit
  );
  bag = bag.filter((item, index) => bag.findIndex((line) => lineKey(line) === lineKey(item)) === index);
  let favorites = [...new Set(readArray(keys.favorites).filter((style) =>
    COLORWAYS.some((colorway) => colorway.style === style)
  ))];
  let view = 'bag';
  let delivery = 'standard';
  let separateBilling = false;
  let paymentOutcome = 'approve';
  let receipt = null;
  let lastTrigger = null;

  function readArray(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(keys.bag, JSON.stringify(bag));
      localStorage.setItem(keys.favorites, JSON.stringify(favorites));
    } catch {
      // Private browsing or file restrictions can disable storage; this session still works.
    }
  }

  function formatCents(cents) {
    return money(cents / 100);
  }

  function lineKey({ style, size }) {
    return `${style}:${size}`;
  }

  function itemCount() {
    return bag.reduce((count, item) => count + item.quantity, 0);
  }

  function totals() {
    const subtotal = bag.reduce((total, item) => {
      const { price } = COLORWAYS.find((colorway) => colorway.style === item.style);
      return total + Math.round(price * 100) * item.quantity;
    }, 0);
    const method = shippingOptions.find((option) => option.id === delivery);
    const shipping = method.id === 'standard' && subtotal >= freeShippingAt ? 0 : method.fee;
    return { subtotal, shipping, total: subtotal + shipping, method };
  }

  function syncHeader() {
    const count = itemCount();
    const badge = document.getElementById('bag-count');
    badge.textContent = count;
    badge.hidden = !count;
    bagButton.setAttribute('aria-label', `Shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`);
    headerFavorites.setAttribute('aria-label', `Favorites, ${favorites.length} saved`);

    const isFavorite = favorites.includes(state.selectedColorway);
    favoriteButton.setAttribute('aria-pressed', String(isFavorite));
    favoriteButton.classList.toggle('is-added', isFavorite);
    document.getElementById('favorite-icon').setAttribute('fill', isFavorite ? 'currentColor' : 'none');
  }

  function button(action, label, kind = 'secondary') {
    return `<button class="btn btn--${kind}" type="button" data-store-action="${action}">${label}</button>`;
  }

  function bagItemMarkup(item) {
    const colorway = COLORWAYS.find(({ style }) => style === item.style);
    const size = SIZES.find(({ value }) => value === item.size);
    const lineTotal = Math.round(colorway.price * 100) * item.quantity;
    const key = lineKey(item);
    return `
      <li class="store-item" data-line="${key}">
        <img src="${thumbUrl(colorway.id)}" alt="">
        <div>
          <h3>Free Run 5.0</h3>
          <p>${colorway.label}</p>
          <p>Size ${size.label}</p>
          <div class="store-qty" aria-label="Quantity">
            <button type="button" data-store-action="decrease" aria-label="Decrease quantity" ${item.quantity === 1 ? 'disabled' : ''}>−</button>
            <span aria-label="Current quantity">${item.quantity}</span>
            <button type="button" data-store-action="increase" aria-label="Increase quantity" ${item.quantity === quantityLimit ? 'disabled' : ''}>+</button>
            <button type="button" data-store-action="remove" class="store-remove">Remove</button>
          </div>
        </div>
        <strong>${formatCents(lineTotal)}</strong>
      </li>`;
  }

  function totalMarkup() {
    const { subtotal, shipping, total } = totals();
    return `
      <dl class="store-totals">
        <div><dt>Subtotal</dt><dd>${formatCents(subtotal)}</dd></div>
        <div><dt>Demo delivery</dt><dd>${shipping ? formatCents(shipping) : 'Free'}</dd></div>
        <div><dt>Total (USD)</dt><dd>${formatCents(total)}</dd></div>
      </dl>`;
  }

  function sampleFields(fields) {
    return `<dl class="store-sample">${fields.map(([label, value]) =>
      `<div><dt>${label}</dt><dd>${value}</dd></div>`
    ).join('')}</dl>`;
  }

  function bagMarkup() {
    if (!bag.length) return `<p>Your bag is empty. Select a color and size to get started.</p>
      <div class="store-actions">${button('close', 'Continue shopping', 'primary')}</div>`;
    return `
      <ul class="store-items">${bag.map(bagItemMarkup).join('')}</ul>
      ${totalMarkup()}
      <p class="store-note">Standard delivery shown by default. Update it at checkout.</p>
      <div class="store-actions">
        ${button('close', 'Continue shopping')}
        ${button('delivery', 'Demo checkout', 'primary')}
      </div>`;
  }

  function deliveryMarkup() {
    return `
      <p class="store-note">Step 1 of 2. Sample details only. Nothing is submitted or shipped.</p>
      <h3>Contact and shipping address</h3>
      ${sampleFields([
        ['Full name', sampleContact.name], ['Email', sampleContact.email], ['Phone', sampleContact.phone],
        ['Street address', sampleShipping[0]], ['City, state and ZIP', sampleShipping[1]], ['Country', sampleShipping[2]],
      ])}
      <fieldset class="store-delivery">
        <legend>Delivery method</legend>
        ${shippingOptions.map(({ id, name, eta, fee }) => `
          <label>
            <input type="radio" name="delivery" value="${id}" ${id === delivery ? 'checked' : ''}>
            <span><strong>${name}</strong><small>${eta}</small></span>
            <strong>${id === 'standard' && totals().subtotal >= freeShippingAt ? 'Free' : formatCents(fee)}</strong>
          </label>`).join('')}
      </fieldset>
      <div id="checkout-totals" aria-live="polite">${totalMarkup()}</div>
      <div class="store-actions">${button('bag', 'Back to bag')}${button('payment', 'Continue to payment', 'primary')}</div>`;
  }

  function paymentMarkup() {
    return `
      <p class="store-note">Step 2 of 2. Test card only. This demo never receives or charges a real card.</p>
      <h3>Test card details</h3>
      ${sampleFields([['Name on card', 'Alex Demo'], ['Card number', '•••• •••• •••• 4242'],
        ['Expiration', '12 / 34'], ['Security code', 'Not required for this demo']])}
      <label class="store-check"><input id="separate-billing" type="checkbox" ${separateBilling ? 'checked' : ''}> Use a separate sample billing address</label>
      <div id="billing-address" ${separateBilling ? '' : 'hidden'}>
        <h3>Billing address</h3>
        ${sampleFields([['Street address', sampleBilling[0]], ['City, state and ZIP', sampleBilling[1]], ['Country', sampleBilling[2]]])}
      </div>
      <label class="store-outcome" for="payment-outcome">Test payment result</label>
      <select id="payment-outcome">
        <option value="approve">Approve test payment</option>
        <option value="decline" ${paymentOutcome === 'decline' ? 'selected' : ''}>Decline test payment</option>
      </select>
      <p id="payment-error" class="store-error" role="alert"></p>
      ${totalMarkup()}
      <div class="store-actions">${button('delivery', 'Back to delivery')}${button('submit', 'Place demo order', 'primary')}</div>`;
  }

  function confirmationMarkup() {
    return `
      <p class="store-confirmed" role="status">Test order confirmed. No payment was collected.</p>
      ${sampleFields([['Demo order', receipt.id], ['Items', receipt.quantity],
        ['Delivery method', receipt.method.name], ['Order total', formatCents(receipt.total)]])}
      <p class="store-note">No items will ship and no confirmation email will be sent.</p>
      <div class="store-actions">${button('close', 'Continue shopping', 'primary')}</div>`;
  }

  function favoritesMarkup() {
    if (!favorites.length) return '<p>No saved colors yet. Use Favorite on a color you like.</p>';
    return `<ul class="store-items">${favorites.map((style) => {
      const colorway = COLORWAYS.find((item) => item.style === style);
      return `<li class="store-item">
        <img src="${thumbUrl(colorway.id)}" alt="">
        <div><h3>Free Run 5.0</h3><p>${colorway.label}</p>
          <button type="button" class="store-remove" data-store-action="choose-color" data-style="${style}">View color</button>
        </div>
        <strong>${money(colorway.price)}</strong>
      </li>`;
    }).join('')}</ul>`;
  }

  const screens = {
    bag: ['Shopping bag', bagMarkup],
    favorites: ['Favorites', favoritesMarkup],
    delivery: ['Delivery details', deliveryMarkup],
    payment: ['Test payment', paymentMarkup],
    confirmation: ['Demo order confirmed', confirmationMarkup],
  };

  function render(nextView, focusHeading = true) {
    view = nextView;
    const [heading, markup] = screens[view];
    title.textContent = heading;
    content.innerHTML = markup();
    if (focusHeading) {
      dialog.scrollTop = 0;
      title.focus();
    }
  }

  function open(nextView, trigger) {
    if (!dialog.open) {
      lastTrigger = trigger;
      dialog.showModal();
    }
    render(nextView);
  }

  function addToBag() {
    const size = SIZES.find((item) => item.value === state.selectedSize && !item.disabled);
    if (!size) {
      document.getElementById('size-warning').hidden = false;
      document.querySelector('#size-grid input:not(:disabled)')?.focus();
      return;
    }

    const line = { style: state.selectedColorway, size: size.value, quantity: 1 };
    const existing = bag.find((item) => lineKey(item) === lineKey(line));
    if (!existing) bag.push(line);
    else if (existing.quantity < quantityLimit) existing.quantity++;
    else {
      open('bag', addButton);
      content.insertAdjacentHTML('afterbegin', '<p class="store-error" role="alert">Limit of 3 per size and color in this demo.</p>');
      return;
    }

    save();
    syncHeader();
    open('bag', addButton);
    content.insertAdjacentHTML('afterbegin', '<p class="store-confirmed" role="status">Added to your bag.</p>');
  }

  function updateLine(action, key) {
    const item = bag.find((line) => lineKey(line) === key);
    if (!item) return;

    if (action === 'remove') bag = bag.filter((line) => line !== item);
    if (action === 'increase') item.quantity = Math.min(quantityLimit, item.quantity + 1);
    if (action === 'decrease') item.quantity = Math.max(1, item.quantity - 1);
    save();
    syncHeader();
    render('bag', false);

    const row = [...content.querySelectorAll('[data-line]')].find((line) => line.dataset.line === key);
    const controls = [...row?.querySelectorAll('button:not(:disabled)') ?? []];
    const next = controls.find((control) => control.dataset.storeAction === action) ?? controls[0];
    (next ?? title).focus();
    status.textContent = `Bag updated. ${itemCount()} items.`;
  }

  function placeDemoOrder() {
    if (!bag.length) return render('bag');
    if (paymentOutcome === 'decline') {
      document.getElementById('payment-error').textContent =
        'Test payment declined. Your bag is unchanged. Select Approve test payment to retry.';
      return;
    }

    receipt = { ...totals(), quantity: itemCount(), id: `DEMO-${Date.now().toString(36).slice(-6).toUpperCase()}` };
    bag = [];
    save();
    syncHeader();
    render('confirmation');
  }

  addButton.addEventListener('click', addToBag);
  bagButton.addEventListener('click', (event) => {
    event.preventDefault();
    delivery = 'standard';
    open('bag', bagButton);
  });
  headerFavorites.addEventListener('click', (event) => {
    event.preventDefault();
    open('favorites', headerFavorites);
  });
  favoriteButton.addEventListener('click', () => {
    const style = state.selectedColorway;
    favorites = favorites.includes(style) ? favorites.filter((item) => item !== style) : [...favorites, style];
    save();
    syncHeader();
    status.textContent = favorites.includes(style) ? 'Color saved to favorites.' : 'Color removed from favorites.';
  });
  document.addEventListener('click', (event) => {
    if (event.target.closest('.colorway-chip, [data-pick-color]')) syncHeader();
  });
  dialog.addEventListener('close', () => { lastTrigger?.focus(); });
  dialog.addEventListener('change', (event) => {
    const input = event.target;
    if (input.name === 'delivery') {
      delivery = input.value;
      document.getElementById('checkout-totals').innerHTML = totalMarkup();
    } else if (input.id === 'separate-billing') {
      separateBilling = input.checked;
      document.getElementById('billing-address').hidden = !separateBilling;
    } else if (input.id === 'payment-outcome') {
      paymentOutcome = input.value;
      document.getElementById('payment-error').textContent = '';
    }
  });
  dialog.addEventListener('click', (event) => {
    const control = event.target.closest('[data-store-action]');
    if (!control) return;
    const action = control.dataset.storeAction;
    if (action === 'close') dialog.close();
    else if (action === 'bag') { delivery = 'standard'; render('bag'); }
    else if (action === 'delivery') {
      if (view === 'bag') { delivery = 'standard'; separateBilling = false; paymentOutcome = 'approve'; }
      render(bag.length ? 'delivery' : 'bag');
    } else if (action === 'payment') render(bag.length ? 'payment' : 'bag');
    else if (action === 'submit') placeDemoOrder();
    else if (action === 'choose-color') {
      selectColorway(control.dataset.style);
      syncHeader();
      lastTrigger = document.querySelector('.colorway-chip.is-selected');
      dialog.close();
      document.getElementById('product').scrollIntoView({ block: 'start' });
    } else if (['increase', 'decrease', 'remove'].includes(action)) {
      updateLine(action, control.closest('[data-line]').dataset.line);
    }
  });

  syncHeader();
})();
