document.addEventListener('DOMContentLoaded', () => {
  /* ===== ЧАСЫ ===== */
  function updateClock() {
    const clock = document.getElementById('clock');
    if (!clock) return;
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    clock.textContent = `${hours}:${minutes}:${seconds}`;
  }
  setInterval(updateClock, 1000);
  updateClock();

  /* ===== СЛАЙДЕР ===== */
  const slidesContainer = document.getElementById('slides');
  if (!slidesContainer) return;

  const slideEls = Array.from(slidesContainer.querySelectorAll('.slide'));
  const prevBtn = document.querySelector('.prev');
  const nextBtn = document.querySelector('.next');
  const dotsContainer = document.getElementById('dots');

  let index = 0;
  const total = slideEls.length;

  // Создаём точки-индикаторы
  for (let i = 0; i < total; i++) {
    const btn = document.createElement('button');
    btn.className = 'dot';
    btn.setAttribute('aria-label', `Перейти к слайду ${i+1}`);
    btn.addEventListener('click', () => {
      goTo(i);
      resetAutoplay();
    });
    dotsContainer.appendChild(btn);
  }
  const dots = Array.from(dotsContainer.querySelectorAll('.dot'));

  function updateUI() {
    // смещаем контейнер
    slidesContainer.style.transform = `translateX(-${index * 100}%)`;
    // точки
    dots.forEach((d, i) => d.classList.toggle('active', i === index));
  }

  function goTo(i) {
    index = ((i % total) + total) % total; // корректируем в диапазон
    updateUI();
  }

  // Кнопки
  prevBtn && prevBtn.addEventListener('click', () => { goTo(index - 1); resetAutoplay(); });
  nextBtn && nextBtn.addEventListener('click', () => { goTo(index + 1); resetAutoplay(); });

  // Клавиши
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { prevBtn && prevBtn.click(); }
    if (e.key === 'ArrowRight') { nextBtn && nextBtn.click(); }
  });

  // Автопрокрутка
  let autoplay = setInterval(() => { goTo(index + 1); }, 5000);
  function resetAutoplay() {
    clearInterval(autoplay);
    autoplay = setInterval(() => { goTo(index + 1); }, 5000);
  }

  // Пауза при наведении
  const sliderEl = document.querySelector('.slider');
  sliderEl && sliderEl.addEventListener('mouseenter', () => clearInterval(autoplay));
  sliderEl && sliderEl.addEventListener('mouseleave', () => resetAutoplay());

  // Обработка ошибок загрузки изображений — ставим запасной источник из data-fallback
  slidesContainer.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      const fallback = img.dataset.fallback || ('https://picsum.photos/900/500?random=' + Math.floor(Math.random()*1000));
      if (img.src !== fallback) img.src = fallback;
    });
    // подгружаем (если используется lazy: можно заменить src на data-src и подгружать)
  });

  // стартовый рендер
  goTo(0);

  /* ===== СИСТЕМА АВТОРИЗАЦИИ ===== */
  const authModal = document.getElementById('authModal');
  const userBtn = document.getElementById('userBtn');
  const closeButtons = document.querySelectorAll('.close');
  const tabButtons = document.querySelectorAll('.tab-btn');
  const authForms = document.querySelectorAll('.auth-form');
  const showRegisterLink = document.getElementById('showRegister');
  const showLoginLink = document.getElementById('showLogin');

  // Открытие модального окна авторизации
  userBtn.addEventListener('click', () => {
    authModal.style.display = 'block';
  });

  // Закрытие модальных окон
  closeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      authModal.style.display = 'none';
      cartModal.style.display = 'none';
    });
  });

  // Закрытие при клике вне модального окна
  window.addEventListener('click', (e) => {
    if (e.target === authModal) {
      authModal.style.display = 'none';
    }
    if (e.target === cartModal) {
      cartModal.style.display = 'none';
    }
  });

  // Переключение между вкладками входа и регистрации
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      
      // Обновляем активные кнопки
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Показываем соответствующую форму
      authForms.forEach(form => {
        form.classList.remove('active');
        if (form.id === `${tabId}Form`) {
          form.classList.add('active');
        }
      });
    });
  });

  // Ссылки для переключения между формами
  showRegisterLink.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelector('[data-tab="register"]').click();
  });

  showLoginLink.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelector('[data-tab="login"]').click();
  });

  // Обработка формы входа
  document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    // Здесь должна быть логика отправки данных на сервер
    alert('Вход выполнен! (это демо-версия)');
    userBtn.textContent = 'Профиль';
    authModal.style.display = 'none';
  });

  // Обработка формы регистрации
  document.getElementById('registerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    // Здесь должна быть логика отправки данных на сервер
    alert('Регистрация завершена! (это демо-версия)');
    userBtn.textContent = 'Профиль';
    authModal.style.display = 'none';
  });

  /* ===== КОРЗИНА ===== */
  const cartModal = document.getElementById('cartModal');
  const cartBtn = document.getElementById('cartBtn');
  const cartCount = document.getElementById('cartCount');
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const addToCartButtons = document.querySelectorAll('.add-to-cart');

  let cart = [];

  // Открытие корзины
  cartBtn.addEventListener('click', () => {
    updateCartModal();
    cartModal.style.display = 'block';
  });

  // Добавление товара в корзину
  addToCartButtons.forEach(button => {
    button.addEventListener('click', () => {
      const productElement = button.closest('.shoe');
      const productId = productElement.getAttribute('data-id');
      const productName = productElement.getAttribute('data-name');
      const productPrice = parseInt(productElement.getAttribute('data-price'));
      
      addToCart(productId, productName, productPrice);
    });
  });

  // Функция добавления в корзину
  function addToCart(id, name, price) {
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        id,
        name,
        price,
        quantity: 1
      });
    }
    
    updateCartCount();
    showCartNotification();
  }

  // Обновление счетчика корзины
  function updateCartCount() {
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;
  }

  // Показать уведомление о добавлении в корзину
  function showCartNotification() {
    const notification = document.createElement('div');
    notification.textContent = 'Товар добавлен в корзину!';
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #333;
      color: #fff;
      padding: 15px;
      border-radius: 5px;
      z-index: 1001;
      border: 1px solid #555;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 3000);
  }

  // Обновление модального окна корзины
  function updateCartModal() {
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
      cartItems.innerHTML = '<p>Корзина пуста</p>';
      cartTotal.textContent = '0';
      checkoutBtn.disabled = true;
      return;
    }
    
    let total = 0;
    
    cart.forEach(item => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;
      
      const cartItemElement = document.createElement('div');
      cartItemElement.className = 'cart-item';
      cartItemElement.innerHTML = `
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${item.price} ₽</div>
        </div>
        <div class="cart-item-quantity">
          <button class="quantity-btn minus" data-id="${item.id}">-</button>
          <span>${item.quantity}</span>
          <button class="quantity-btn plus" data-id="${item.id}">+</button>
        </div>
        <div class="cart-item-total">${itemTotal} ₽</div>
        <button class="remove-item" data-id="${item.id}">Удалить</button>
      `;
      
      cartItems.appendChild(cartItemElement);
    });
    
    cartTotal.textContent = total;
    checkoutBtn.disabled = false;
    
    // Добавляем обработчики для кнопок изменения количества и удаления
    document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        updateQuantity(id, -1);
      });
    });
    
    document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        updateQuantity(id, 1);
      });
    });
    
    document.querySelectorAll('.remove-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        removeFromCart(id);
      });
    });
  }

  // Обновление количества товара
  function updateQuantity(id, change) {
    const item = cart.find(item => item.id === id);
    
    if (item) {
      item.quantity += change;
      
      if (item.quantity <= 0) {
        removeFromCart(id);
      } else {
        updateCartCount();
        updateCartModal();
      }
    }
  }

  // Удаление товара из корзины
  function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartCount();
    updateCartModal();
  }

  // Оформление заказа
  checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) return;
    
    // Здесь должна быть логика оформления заказа
    alert('Заказ оформлен! (это демо-версия)');
    cart = [];
    updateCartCount();
    updateCartModal();
    cartModal.style.display = 'none';
  });
});