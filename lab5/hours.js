const tableBody = document.querySelector('#hours');
const statusText = document.querySelector('#hours-status');

async function loadHours() {
    try {
        const response = await fetch('http://localhost:8000/hours', { cache: 'no-store' });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const { rows } = await response.json();
        const fragment = document.createDocumentFragment();
        for (const values of rows) {
            if (!Array.isArray(values) || values.length !== 3 ||
                !values.every(value => typeof value === 'string')) {
                throw new Error('Неверный формат строки');
            }
            const row = document.createElement('tr');
            row.className = 'table__row';
            values.forEach((value, index) => {
                const cell = row.insertCell();
                cell.className = 'table__cell table__cell--' + ['left', 'center', 'right'][index];
                cell.textContent = value;
            });
            fragment.append(row);
        }
        tableBody.replaceChildren(fragment);
        statusText.textContent = 'Обновлено в ' + new Date().toLocaleTimeString();
    } catch (error) {
        statusText.textContent = 'Не удалось обновить часы работы. Следующая попытка через 5 минут.';
        console.error(error);
    } finally {
        setTimeout(loadHours, 5 * 60 * 1000);
    }
}

loadHours();
