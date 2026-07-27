// script.js
// Здесь всего два независимых блока логики:
// 1. Живые часы в верхней панели (просто для атмосферы терминала).
// 2. Открытие/закрытие модального окна с полным текстом карточки.

// ---------------------------------------------------------------
// 1. Часы в шапке
// ---------------------------------------------------------------
function updateClock() {
    const clockEl = document.getElementById("clock");
    if (!clockEl) return;

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");

    clockEl.textContent = `${hh}:${mm}:${ss}`;
}

// Обновляем часы сразу и потом каждую секунду
updateClock();
setInterval(updateClock, 1000);

// ---------------------------------------------------------------
// 2. Модальное окно с материалом карточки
// ---------------------------------------------------------------

// Собираем данные всех карточек в обычный JS-объект,
// используя скрытый блок #cards-data, который отрисовал Flask/Jinja.
function loadCardsData() {
    const data = {};
    const items = document.querySelectorAll("#cards-data .card-data");

    items.forEach((item) => {
        const id = item.getAttribute("data-id");
        data[id] = {
            tag: item.getAttribute("data-tag"),
            title: item.getAttribute("data-title"),
            // innerHTML тут безопасен: содержимое приходит из наших же
            // шаблонов на сервере, а не от пользователя.
            bodyHtml: item.innerHTML,
        };
    });

    return data;
}

const cardsData = loadCardsData();

const modal = document.getElementById("modal");
const modalTag = document.getElementById("modal-tag");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");

function openModal(cardId) {
    const card = cardsData[cardId];
    if (!card) return;

    modalTag.textContent = `[ДОСЬЕ: ${card.tag}]`;
    modalTitle.textContent = card.title;
    modalBody.innerHTML = card.bodyHtml;

    modal.hidden = false;
    document.body.style.overflow = "hidden"; // блокируем прокрутку фона
}

function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
}

// Вешаем обработчик на все кнопки "Открыть материал"
document.querySelectorAll("[data-open-modal]").forEach((button) => {
    button.addEventListener("click", () => {
        const cardId = button.getAttribute("data-card-id");
        openModal(cardId);
    });
});

// Закрытие по кнопке [X] и по клику на затемнённый фон
document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
});

// Закрытие по клавише Escape
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) {
        closeModal();
    }
});

// ---------------------------------------------------------------
// 3. Плавное появление карточек при прокрутке страницы
// ---------------------------------------------------------------
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("vis");
            revealObserver.unobserve(entry.target); // анимация только один раз
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));
