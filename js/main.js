
"use strict";

// ===================================
// Локальное хранилище
// ===================================

let favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
let cart = JSON.parse(localStorage.getItem("cart") || "[]");

function saveData() {
    localStorage.setItem("favorites", JSON.stringify(favorites));
    localStorage.setItem("cart", JSON.stringify(cart));
}

// ===================================
// Получение информации о товаре
// ===================================

function getProduct(card) {
    const badge = card.querySelector(".product-card__badge");

    return {
        id: card.dataset.id,
        name: card.dataset.name,
        price: Number(card.dataset.price),
        image: card.dataset.image,
        link: card.dataset.link,
        badge: badge ? badge.textContent.trim() : "",
        badgeClass: badge ? badge.className : "",
        cardClass: card.dataset.cardClass || card.className
    };
}

// ===================================
// Добавление и удаление из избранного
// ===================================

function toggleFavorite(product) {
    const exists = favorites.some(item => item.id === product.id);

    if (exists) {
        favorites = favorites.filter(item => item.id !== product.id);
    } else {
        favorites.push(product);
    }

    saveData();
    renderFavorites();
    updateButtons();
}

// ===================================
// Добавление в корзину
// ===================================

function addToCart(product) {
    const exists = cart.some(item => item.id === product.id);

    if (!exists) {
        cart.push(product);
    }

    saveData();
    renderCart();
    updateButtons();
}

// ===================================
// Удаление из корзины
// ===================================

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);

    saveData();
    renderCart();
    updateButtons();
}

// ===================================
// Обновление состояния кнопок
// ===================================

function updateButtons() {
    document.querySelectorAll("[data-id]").forEach(card => {
        const id = card.dataset.id;

        const favoriteButton = card.querySelector(".favorite-button");
        const cartButton = card.querySelector(".cart-button");

        const isFavorite = favorites.some(item => item.id === id);
        const isInCart = cart.some(item => item.id === id);

        if (favoriteButton) {
            favoriteButton.classList.toggle("is-active", isFavorite);

            favoriteButton.innerHTML = isFavorite
                ? '<i class="bi bi-heart-fill" aria-hidden="true"></i>'
                : '<i class="bi bi-heart" aria-hidden="true"></i>';

            favoriteButton.setAttribute("aria-pressed", String(isFavorite));

            favoriteButton.setAttribute(
                "aria-label",
                `Избранное: ${card.dataset.name}`
            );
        }

        if (cartButton) {
            cartButton.classList.toggle("is-added", isInCart);

            cartButton.innerHTML = isInCart
                ? '<i class="bi bi-check-lg" aria-hidden="true"></i> В корзине'
                : '<i class="bi bi-cart-plus" aria-hidden="true"></i> В корзину';
        }
    });
}

// ===================================
// Отображение избранных товаров
// ===================================

function renderFavorites() {
    const list = document.getElementById("favorites-list");
    const empty = document.getElementById("favorites-empty");

    if (!list || !empty) return;

    empty.hidden = favorites.length > 0;

    list.innerHTML = favorites.map(product => `
        <article class="${product.cardClass}"
                 data-id="${product.id}"
                 data-name="${product.name}"
                 data-price="${product.price}"
                 data-image="${product.image}"
                 data-link="${product.link}">

            <div class="product-card__image-wrapper">

                ${product.badge ? `
                    <span class="${product.badgeClass}">
                        ${product.badge}
                    </span>
                ` : ""}

                <button class="favorite-button"
                        type="button"
                        aria-label="Удалить из избранного"
                        aria-pressed="true">
                    <i class="bi bi-heart-fill" aria-hidden="true"></i>
                </button>

                <img class="product-card__image"
                     src="${product.image}"
                     alt="${product.name}"
                     width="300"
                     height="200"
                     loading="lazy">

            </div>

            <h3 class="product-card__title">
                <a href="${product.link}"
                   style="color: inherit; text-decoration: none;">
                    ${product.name}
                </a>
            </h3>

            <p class="product-card__price">
                Цена: ${product.price} руб.
            </p>

            <button class="button product-card__button cart-button"
                    type="button">
                <i class="bi bi-cart-plus" aria-hidden="true"></i>
                В корзину
            </button>

        </article>
    `).join("");
}

// ===================================
// Отображение товаров в корзине
// ===================================

function renderCart() {
    const list = document.getElementById("cart-list");
    const empty = document.getElementById("cart-empty");

    if (!list || !empty) return;

    empty.hidden = cart.length > 0;

    list.innerHTML = cart.map(product => `
        <article class="${product.cardClass}"
                 data-id="${product.id}">

            <img class="product-card__image"
                 src="${product.image}"
                 alt="${product.name}"
                 width="300"
                 height="200"
                 loading="lazy">

            <h3 class="product-card__title">
                <a href="${product.link}"
                   style="color: inherit; text-decoration: none;">
                    ${product.name}
                </a>
            </h3>

            <p class="product-card__price">
                Цена: ${product.price} руб.
            </p>

            <button class="button product-card__button order-button"
                    type="button"
                    data-product="${product.name}">
                Заказать
            </button>

            <button class="remove-cart-button"
                    type="button">
                <i class="bi bi-trash" aria-hidden="true"></i>
                Удалить из корзины
            </button>

        </article>
    `).join("");
}

// ===================================
// Модальное окно заказа
// ===================================

const orderDialog = document.getElementById("order-dialog");
const closeDialogButton = document.getElementById("close-order-dialog");
const selectedProductInput = document.getElementById("selected-product");
const orderForm = document.getElementById("order-form");
const successMessage = document.getElementById("success-message");

// ===================================
// Обработка нажатий на кнопки
// ===================================

document.addEventListener("click", event => {

    const favoriteButton = event.target.closest(".favorite-button");
    const cartButton = event.target.closest(".cart-button");
    const removeButton = event.target.closest(".remove-cart-button");
    const orderButton = event.target.closest(".order-button");

    if (favoriteButton) {
        const card = favoriteButton.closest("[data-id]");

        if (card) {
            toggleFavorite(getProduct(card));
        }
    }

    if (cartButton) {
        const card = cartButton.closest("[data-id]");

        if (card) {
            addToCart(getProduct(card));
        }
    }

    if (removeButton) {
        const card = removeButton.closest("[data-id]");

        if (card) {
            removeFromCart(card.dataset.id);
        }
    }

    if (orderButton && orderDialog && selectedProductInput) {
        selectedProductInput.value = orderButton.dataset.product;

        if (successMessage) {
            successMessage.hidden = true;
        }

        orderDialog.showModal();
    }
});

// ===================================
// Закрытие модального окна
// ===================================

if (closeDialogButton && orderDialog) {
    closeDialogButton.addEventListener("click", () => {
        orderDialog.close();
    });
}

// ===================================
// Проверка и отправка формы заказа
// ===================================

if (orderForm) {
    orderForm.addEventListener("submit", event => {
        event.preventDefault();

        const formElements = Array.from(orderForm.elements);

        formElements.forEach(element => {
            if (element.willValidate) {
                element.removeAttribute("aria-invalid");
            }
        });

        if (!orderForm.checkValidity()) {

            formElements.forEach(element => {
                if (element.willValidate && !element.checkValidity()) {
                    element.setAttribute("aria-invalid", "true");
                }
            });

            orderForm.reportValidity();
            return;
        }

        if (successMessage) {
            successMessage.hidden = false;
        }

        orderForm.reset();

        if (orderDialog) {
            orderDialog.close();
        }
    });
}

// ===================================
// Первоначальная загрузка страницы
// ===================================

renderFavorites();
renderCart();
updateButtons();


/* ===============================
   Работа с данными товара
   =============================== */

// Основные данные товара
const demoProduct = {
    name: "Слава КПСС — Россия34",
    category: "CD-диск",
    price: 5300,
    discount: 10,
    inStock: true
};

// Форматирование цены
function formatPrice(price) {
    return price.toLocaleString("ru-RU") + " руб.";
}

// Расчёт цены со скидкой
function calculateDiscount(price, discount) {
    return price - price * discount / 100;
}

// Определение статуса товара
function getProductStatus(product) {
    if (!product.inStock) {
        return "Нет в наличии";
    }

    if (product.inStock && product.discount > 0) {
        return "В наличии со скидкой";
    }

    return "В наличии";
}

// Формирование краткого описания
function getProductDescription(product) {
    return `${product.name} — ${product.category}. Цена: ${formatPrice(product.price)}`;
}

// Вывод результатов в консоль
console.log("Название:", demoProduct.name);
console.log("Цена:", formatPrice(demoProduct.price));
console.log("Скидка:", demoProduct.discount + "%");
console.log("Цена со скидкой:",
    formatPrice(calculateDiscount(demoProduct.price, demoProduct.discount)));
console.log("Статус:", getProductStatus(demoProduct));
console.log("Описание:", getProductDescription(demoProduct));