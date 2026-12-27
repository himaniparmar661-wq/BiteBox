/* BiteBox — shared interactivity (vanilla JS, no dependencies)
   Cart state is persisted in localStorage under 'bitebox_cart'.
   Item shape: { name, price, img, qty }                     */

(function () {
  'use strict';

  var CART_KEY = 'bitebox_cart';
  var PROMO_CODE = 'BITE20';
  var FREE_DELIVERY_ABOVE = 499;
  var DELIVERY_FEE = 40;
  var DISCOUNT_RATE = 0.20;

  /* ---------------- Cart state ---------------- */

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateBadge();
  }

  function cartCount(cart) {
    return (cart || getCart()).reduce(function (sum, i) { return sum + i.qty; }, 0);
  }

  function addToCart(product) {
    var cart = getCart();
    var found = null;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].name === product.name) { found = cart[i]; break; }
    }
    if (found) {
      found.qty += 1;
    } else {
      cart.push({ name: product.name, price: product.price, img: product.img, qty: 1 });
    }
    saveCart(cart);
  }

  function setQty(name, qty) {
    var cart = getCart();
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].name === name) {
        if (qty <= 0) { cart.splice(i, 1); } else { cart[i].qty = qty; }
        break;
      }
    }
    saveCart(cart);
    renderCartPage();
    if (drawerOpen) renderDrawer();
  }

  function removeItem(name) {
    saveCart(getCart().filter(function (i) { return i.name !== name; }));
    renderCartPage();
    if (drawerOpen) renderDrawer();
  }

  function clearCart() {
    saveCart([]);
    renderCartPage();
    if (drawerOpen) renderDrawer();
  }

  function subtotal(cart) {
    return (cart || getCart()).reduce(function (sum, i) { return sum + i.price * i.qty; }, 0);
  }

  /* ---------------- Badge ---------------- */

  function updateBadge() {
    var count = cartCount();
    document.querySelectorAll('.cart-badge').forEach(function (badge) {
      badge.textContent = count;
      badge.classList.toggle('hidden', count === 0);
    });
  }

  /* ---------------- Toast ---------------- */

  var toastTimer = null;
  function toast(message) {
    var el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ---------------- Cart drawer ---------------- */

  var drawerOpen = false;

  function ensureDrawer() {
    if (document.querySelector('.cart-drawer')) return;

    var overlay = document.createElement('div');
    overlay.className = 'cart-overlay';
    overlay.addEventListener('click', closeDrawer);

    var drawer = document.createElement('aside');
    drawer.className = 'cart-drawer';
    drawer.setAttribute('aria-label', 'Shopping cart');
    drawer.innerHTML =
      '<div class="cart-drawer-header">' +
        '<h3>Your Cart</h3>' +
        '<button class="cart-drawer-close" aria-label="Close cart">&times;</button>' +
      '</div>' +
      '<div class="cart-drawer-body"></div>' +
      '<div class="cart-drawer-footer"></div>';

    drawer.querySelector('.cart-drawer-close').addEventListener('click', closeDrawer);
    document.body.appendChild(overlay);
    document.body.appendChild(drawer);
  }

  function openDrawer() {
    ensureDrawer();
    drawerOpen = true;
    renderDrawer();
    document.querySelector('.cart-overlay').classList.add('open');
    document.querySelector('.cart-drawer').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    drawerOpen = false;
    var overlay = document.querySelector('.cart-overlay');
    var drawer = document.querySelector('.cart-drawer');
    if (overlay) overlay.classList.remove('open');
    if (drawer) drawer.classList.remove('open');
    document.body.style.overflow = '';
  }

  function inr(n) { return '₹' + n.toLocaleString('en-IN'); }

  function renderDrawer() {
    var cart = getCart();
    var body = document.querySelector('.cart-drawer-body');
    var footer = document.querySelector('.cart-drawer-footer');
    if (!body || !footer) return;

    if (cart.length === 0) {
      body.innerHTML = '<div class="cart-drawer-empty">Your cart is empty.<br>Yummy food awaits!</div>';
      footer.innerHTML = '';
      return;
    }

    var html = '';
    cart.forEach(function (item) {
      html +=
        '<div class="cart-drawer-item">' +
          '<img src="' + item.img + '" alt="' + item.name + '">' +
          '<div class="info">' +
            '<div class="name">' + item.name + '</div>' +
            '<div class="price">' + inr(item.price) + '</div>' +
            '<div class="controls">' +
              '<button data-action="dec" data-name="' + item.name + '">-</button>' +
              '<span>' + item.qty + '</span>' +
              '<button data-action="inc" data-name="' + item.name + '">+</button>' +
              '<button class="remove" data-action="remove" data-name="' + item.name + '">Remove</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    });
    body.innerHTML = html;

    var sub = subtotal(cart);
    var promoApplied = localStorage.getItem('bitebox_promo') === 'applied' && sub > FREE_DELIVERY_ABOVE;
    var discount = promoApplied ? Math.round(sub * DISCOUNT_RATE) : 0;
    var delivery = sub >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
    var total = sub - discount + delivery;

    var promoHtml = promoApplied
      ? '<div class="row"><span>Promo ' + PROMO_CODE + ' (20% off)</span><span>-' + inr(discount) + '</span></div>'
      : '<div class="promo-row">' +
          '<input type="text" class="drawer-promo-input" placeholder="Promo code" value="' + PROMO_CODE + '">' +
          '<button class="drawer-promo-apply">Apply</button>' +
        '</div>';

    var freeNote = sub >= FREE_DELIVERY_ABOVE
      ? '<div class="free-note ok">Free delivery unlocked!</div>'
      : '<div class="free-note warn">Add ' + inr(FREE_DELIVERY_ABOVE - sub) + ' more for free delivery</div>';

    footer.innerHTML =
      promoHtml +
      '<div class="row"><span>Subtotal</span><span>' + inr(sub) + '</span></div>' +
      (promoApplied ? '<div class="row"><span>Discount</span><span>-' + inr(discount) + '</span></div>' : '') +
      '<div class="row"><span>' + (delivery === 0 ? 'Delivery' : 'Delivery') + '</span><span>' + (delivery === 0 ? 'FREE' : inr(delivery)) + '</span></div>' +
      freeNote +
      '<div class="row total"><span>Total</span><span>' + inr(total) + '</span></div>' +
      '<button class="checkout-btn">Place Order</button>' +
      '<a class="view-cart" href="cart.html">View full cart &rarr;</a>';

    footer.querySelectorAll('[data-action="inc"], [data-action="dec"], [data-action="remove"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var name = btn.getAttribute('data-name');
        var action = btn.getAttribute('data-action');
        var item = getCart().find(function (i) { return i.name === name; });
        if (!item) return;
        if (action === 'inc') setQty(name, item.qty + 1);
        else if (action === 'dec') setQty(name, item.qty - 1);
        else if (action === 'remove') removeItem(name);
      });
    });

    var applyBtn = footer.querySelector('.drawer-promo-apply');
    if (applyBtn) {
      applyBtn.addEventListener('click', function () {
        var input = footer.querySelector('.drawer-promo-input');
        var code = (input.value || '').trim().toUpperCase();
        if (code === PROMO_CODE && sub > FREE_DELIVERY_ABOVE) {
          localStorage.setItem('bitebox_promo', 'applied');
          toast('Promo ' + PROMO_CODE + ' applied!');
        } else if (code === PROMO_CODE) {
          toast('Add ' + inr(FREE_DELIVERY_ABOVE - sub) + ' more to use ' + PROMO_CODE);
        } else {
          toast('Invalid promo code');
        }
        renderDrawer();
      });
    }

    var checkoutBtn = footer.querySelector('.checkout-btn');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', function () {
        body.innerHTML =
          '<div class="order-success">' +
            '<div class="tick">&#10003;</div>' +
            '<h4>Order Placed!</h4>' +
            '<p>Thank you! Your order #' + orderId() + ' is confirmed.<br>' +
            'We will deliver it hot &amp; fresh soon. Bon app&eacute;tit!</p>' +
          '</div>';
        footer.innerHTML =
          '<button class="checkout-btn" id="drawer-continue">Continue Shopping</button>';
        footer.querySelector('#drawer-continue').addEventListener('click', function () {
          clearCart();
          closeDrawer();
          if (window.location.pathname.indexOf('cart.html') !== -1) {
            window.location.href = 'menu.html';
          }
        });
        clearCart();
        updateBadge();
      });
    }
  }

  function orderId() {
    return 'BB-' + Math.floor(1000 + Math.random() * 9000);
  }

  /* ---------------- Cart page (cart.html) ---------------- */

  function renderCartPage() {
    var tbody = document.getElementById('cart-items-body');
    if (!tbody) return;

    var cart = getCart();

    if (cart.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="5" class="cart-empty">Your cart is empty. ' +
        '<a href="menu.html">Browse the menu</a> to add something tasty!</td></tr>';
    } else {
      var html = '';
      cart.forEach(function (item) {
        html +=
          '<tr>' +
            '<td><div class="cart-item">' +
              '<img src="' + item.img + '" alt="' + item.name + '">' +
              '<div><h3>' + item.name + '</h3><p>Freshly prepared, delivered hot.</p></div>' +
            '</div></td>' +
            '<td class="item-price">' + inr(item.price) + '</td>' +
            '<td><div class="qty-control">' +
              '<button data-cart-dec="' + item.name + '">-</button>' +
              '<span>' + item.qty + '</span>' +
              '<button data-cart-inc="' + item.name + '">+</button>' +
            '</div></td>' +
            '<td class="item-total">' + inr(item.price * item.qty) + '</td>' +
            '<td><img class="cart-remove" src="assets/icons/deleteicon.png" alt="Remove" data-cart-remove="' + item.name + '"></td>' +
          '</tr>';
      });
      tbody.innerHTML = html;

      tbody.querySelectorAll('[data-cart-inc]').forEach(function (b) {
        b.addEventListener('click', function () {
          var name = b.getAttribute('data-cart-inc');
          var item = getCart().find(function (i) { return i.name === name; });
          if (item) setQty(name, item.qty + 1);
        });
      });
      tbody.querySelectorAll('[data-cart-dec]').forEach(function (b) {
        b.addEventListener('click', function () {
          var name = b.getAttribute('data-cart-dec');
          var item = getCart().find(function (i) { return i.name === name; });
          if (item) setQty(name, item.qty - 1);
        });
      });
      tbody.querySelectorAll('[data-cart-remove]').forEach(function (b) {
        b.addEventListener('click', function () {
          removeItem(b.getAttribute('data-cart-remove'));
          toast('Item removed');
        });
      });
    }

    updateCartSummary();
  }

  function updateCartSummary() {
    var cart = getCart();
    var sub = subtotal(cart);
    var promoApplied = localStorage.getItem('bitebox_promo') === 'applied' && sub > FREE_DELIVERY_ABOVE;
    var discount = promoApplied ? Math.round(sub * DISCOUNT_RATE) : 0;
    var delivery = sub >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
    var packaging = cart.length ? 20 : 0;
    var total = sub - discount + delivery + packaging;
    var count = cartCount(cart);

    var set = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    set('summary-items', count + (count === 1 ? ' Item' : ' Items'));
    set('summary-subtotal', inr(sub));
    set('summary-discount', '-' + inr(discount));
    set('summary-delivery', delivery === 0 ? 'FREE' : inr(delivery));
    set('summary-packaging', inr(packaging));
    set('summary-total', inr(total));

    var discountRow = document.getElementById('summary-discount-row');
    if (discountRow) discountRow.style.display = discount > 0 ? 'flex' : 'none';

    var freeNote = document.getElementById('free-delivery-note');
    if (freeNote) {
      if (sub >= FREE_DELIVERY_ABOVE) {
        freeNote.textContent = 'Free delivery unlocked!';
        freeNote.className = 'free-delivery ok';
      } else {
        freeNote.textContent = 'Add ' + inr(FREE_DELIVERY_ABOVE - sub) + ' more for free delivery';
        freeNote.className = 'free-delivery warn';
      }
    }

    var promoInput = document.getElementById('cart-promo-input');
    if (promoInput && promoApplied) promoInput.value = PROMO_CODE;
  }

  /* ---------------- Wire-up ---------------- */

  function wireAddToCartButtons() {
    document.querySelectorAll('.add-to-cart[data-name]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = btn.closest('.dish-card, .menu-card') || document;
        addToCart({
          name: btn.getAttribute('data-name'),
          price: parseInt(btn.getAttribute('data-price'), 10) || 0,
          img: btn.getAttribute('data-img') || ''
        });
        toast('Added to cart!');
        if (drawerOpen) renderDrawer();
      });
    });
  }

  function wireCartLinks() {
    document.querySelectorAll('a[href="cart.html"], a[href="./cart.html"]').forEach(function (link) {
      // ensure badge exists inside the link
      if (!link.querySelector('.cart-badge')) {
        var badge = document.createElement('span');
        badge.className = 'cart-badge hidden';
        link.appendChild(badge);
      }
      link.classList.add('cart-link');
      link.addEventListener('click', function (e) {
        e.preventDefault();
        openDrawer();
      });
    });
    updateBadge();
  }

  function wirePromoForms() {
    var applyPromo = function (inputId, btnSelector) {
      var input = document.getElementById(inputId);
      if (!input) return;
      var btn = input.parentElement.querySelector(btnSelector) ||
                document.querySelector(btnSelector);
      if (!btn) return;
      btn.addEventListener('click', function () {
        var code = (input.value || '').trim().toUpperCase();
        var sub = subtotal();
        if (code === PROMO_CODE && sub > FREE_DELIVERY_ABOVE) {
          localStorage.setItem('bitebox_promo', 'applied');
          toast('Promo ' + PROMO_CODE + ' applied! 20% off');
        } else if (code === PROMO_CODE) {
          toast('Add ' + inr(FREE_DELIVERY_ABOVE - sub) + ' more to use ' + PROMO_CODE);
        } else {
          localStorage.removeItem('bitebox_promo');
          toast('Invalid promo code');
        }
        renderCartPage();
        if (drawerOpen) renderDrawer();
      });
    };
    applyPromo('cart-promo-input', '#cart-promo-apply, .cart-promo-apply');
  }

  function wireFilters() {
    var pills = document.querySelectorAll('.filter-pill');
    if (!pills.length) return;
    var cards = document.querySelectorAll('.menu-card[data-category]');

    pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        pills.forEach(function (p) { p.classList.remove('active'); });
        pill.classList.add('active');
        var filter = pill.getAttribute('data-filter');
        cards.forEach(function (card) {
          var show = filter === 'all' || card.getAttribute('data-category') === filter;
          card.hidden = !show;
          if (show) {
            card.classList.remove('card-in');
            void card.offsetWidth; // restart animation
            card.classList.add('card-in');
          }
        });
      });
    });

    // Category cards jump to the matching filter
    document.querySelectorAll('.category-card[data-filter]').forEach(function (card) {
      card.addEventListener('click', function () {
        var target = card.getAttribute('data-filter');
        var pill = document.querySelector('.filter-pill[data-filter="' + target + '"]');
        if (pill) {
          pill.click();
          document.getElementById('menu-items').scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  function wireNewsletter() {
    var form = document.querySelector('.newsletter-form');
    if (!form || form.tagName !== 'FORM') return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = form.querySelector('input[type="email"]');
      if (!input || !input.value || input.value.indexOf('@') === -1) {
        toast('Please enter a valid email address');
        return;
      }
      var msg = form.querySelector('.newsletter-success');
      if (!msg) {
        msg = document.createElement('p');
        msg.className = 'newsletter-success';
        form.appendChild(msg);
      }
      msg.textContent = 'Thanks for subscribing! Fresh offers are on the way.';
      input.value = '';
      toast('Subscribed successfully!');
    });
  }

  function wireCopyCode() {
    document.querySelectorAll('.copy-code').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var codeEl = btn.closest('.offer-code');
        var code = codeEl ? codeEl.querySelector('strong, .code-text') : null;
        var text = code ? code.textContent.trim() : PROMO_CODE;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            toast('Code ' + text + ' copied!');
          });
        } else {
          var ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          toast('Code ' + text + ' copied!');
        }
      });
    });
  }

  function wireTrackOrder() {
    var trigger = document.querySelector('.track-order, a[href="#track-order"], [data-track-order]');
    if (!trigger) return;

    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML =
      '<div class="modal" role="dialog" aria-label="Track your order">' +
        '<h3>Track Your Order</h3>' +
        '<p class="order-id">Order #' + orderId() + ' &bull; Placed today</p>' +
        '<div class="status-list">' +
          '<div class="status-step done"><span class="dot"></span>Order Confirmed</div>' +
          '<div class="status-step done"><span class="dot"></span>Preparing your food</div>' +
          '<div class="status-step current"><span class="dot"></span>Out for delivery &mdash; arriving in 20-30 mins</div>' +
          '<div class="status-step"><span class="dot"></span>Delivered</div>' +
        '</div>' +
        '<button class="modal-close">Close</button>' +
      '</div>';
    document.body.appendChild(overlay);

    function open() { overlay.classList.add('open'); }
    function close() { overlay.classList.remove('open'); }

    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      open();
    });
    overlay.querySelector('.modal-close').addEventListener('click', close);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeDrawer(); close(); }
    });
  }

  function wireCartPageButtons() {
    var clearBtn = document.querySelector('#clear-cart-btn, .clear-cart-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        clearCart();
        localStorage.removeItem('bitebox_promo');
        toast('Cart cleared');
      });
    }
    var checkoutBtn = document.querySelector('#checkout-btn, .checkout-btn-page');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', function () {
        var cart = getCart();
        if (!cart.length) { toast('Your cart is empty'); return; }
        alert('Order placed successfully! Order #' + orderId() +
          '\nTotal: ' + inr(subtotal(cart)) +
          '\nThank you for ordering from BiteBox!');
        clearCart();
        localStorage.removeItem('bitebox_promo');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireCartLinks();
    wireAddToCartButtons();
    wireFilters();
    wireNewsletter();
    wireCopyCode();
    wireTrackOrder();
    wirePromoForms();
    wireCartPageButtons();
    renderCartPage();
    updateBadge();
  });
})();
