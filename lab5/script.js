class TrainingRequest {
    constructor(name, email, phone, tariff, date, time, agree) {
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.tariff = tariff;
        this.date = date;
        this.time = time;
        this.agree = agree;
    }

    print() {
        console.log('Новая заявка');
        console.log(`Имя:        ${this.name}`);
        console.log(`Email:      ${this.email}`);
        console.log(`Телефон:    ${this.phone}`);
        console.log(`Абонемент:  ${this.tariff}`);
        console.log(`Дата:       ${this.date}`);
        console.log(`Время:      ${this.time}`);
        console.log(`Согласие:   ${this.agree ? 'да' : 'нет'}`);
    }
}

const form = document.getElementById('signup-form');
const message = document.getElementById('form-message');

const fields = [...form.querySelectorAll('[required]')];
const hints = new Map();
for (const field of fields) {
    const hint = document.createElement('small');
    hint.id = field.id + '-hint';
    hint.setAttribute('aria-live', 'polite');
    field.setAttribute('aria-describedby', hint.id);
    (field.closest('label') || field).after(hint);
    hints.set(field, hint);
}

function validate(field) {
    field.setCustomValidity('');
    if (field.id === 'name' && !field.value.trim()) {
        field.setCustomValidity('Введите имя.');
    }
    if (field.id === 'phone' && !/^\+?[\d\s()-]+$/.test(field.value)) {
        field.setCustomValidity('Введите телефон, например +7 900 000-00-00.');
    } else if (field.id === 'phone' && !/^\d{10,15}$/.test(field.value.replace(/\D/g, ''))) {
        field.setCustomValidity('В номере должно быть от 10 до 15 цифр.');
    }
    hints.get(field).textContent = field.validationMessage;
    field.setAttribute('aria-invalid', String(!field.validity.valid));
}

form.noValidate = true;
form.addEventListener('input', event => {
    message.textContent = '';
    if (hints.has(event.target)) validate(event.target);
});

form.addEventListener('submit', async function (event) {
    event.preventDefault();

    fields.forEach(validate);
    if (!form.reportValidity()) return;
    const button = form.querySelector('button[type="submit"]');
    if (button.disabled) return;
    const request = new TrainingRequest(
        document.getElementById('name').value,
        document.getElementById('email').value,
        document.getElementById('phone').value,
        document.getElementById('tariff').value,
        document.getElementById('date').value,
        document.querySelector('input[name="time"]:checked').value,
        document.getElementById('agree').checked,
    );

    request.print();

    button.disabled = true;
    const controls = [...form.elements];
    controls.forEach(control => control.disabled = true);
    message.textContent = 'Отправляем заявку…';
    try {
        const response = await fetch('http://localhost:8000/requests', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(request)
        });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        message.textContent = 'Спасибо! Заявка отправлена.';
        form.reset();
    } catch (error) {
        message.textContent = 'Ошибка отправки. Проверьте подключение к серверу и повторите попытку.';
        console.error(error);
    } finally {
        controls.forEach(control => control.disabled = false);
    }
});
