let data = [];


document.addEventListener('DOMContentLoaded', () => {

    const dateOptions = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    };
    document.getElementById('dateDisplay').innerText = new Date().toLocaleDateString('en-US', dateOptions);


    renderUI();
});

function addEntry() {
    const descInput = document.getElementById('desc');
    const amountInput = document.getElementById('amount');
    const typeInput = document.getElementById('type');

    const desc = descInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const type = typeInput.value;

    if (!desc || isNaN(amount)) {
        descInput.classList.add('border-red-500');
        setTimeout(() => descInput.classList.remove('border-red-500'), 2000);
        return;
    }

    const entry = {
        id: Date.now(),
        desc,
        amount,
        type
    };


    data.unshift(entry);


    renderUI();

    descInput.value = '';
    amountInput.value = '';
}

function deleteEntry(id) {
    data = data.filter(item => item.id !== id);
    renderUI();
}

function renderUI() {
    const list = document.getElementById('entriesList');
    const pdfList = document.getElementById('pdfTableBody');
    list.innerHTML = '';
    pdfList.innerHTML = '';

    let income = 0;
    let expense = 0;

    data.forEach(item => {
        const isInc = item.type === 'income';
        if (isInc) income += item.amount;
        else expense += item.amount;

        // Dashboard Table Row
        list.innerHTML += `
            <tr class="animate-row group hover:bg-slate-50 transition-colors">
                <td class="px-8 py-5 font-semibold text-slate-700">${item.desc}</td>
                <td class="px-8 py-5">
                    <span class="px-3 py-1 rounded-full text-[10px] font-black uppercase ${isInc ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}">
                        ${item.type}
                    </span>
                </td>
                <td class="px-8 py-5 text-right font-bold text-lg ${isInc ? 'text-green-600' : 'text-red-600'}">
                    ${isInc ? '+' : '-'}${item.amount.toLocaleString()}
                    <button onclick="deleteEntry(${item.id})" class="ml-4 opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all text-sm">✕</button>
                </td>
            </tr>
        `;

        // PDF Template Row
        pdfList.innerHTML += `
            <tr>
                <td style="padding: 15px; border-bottom: 1px solid #f1f5f9;">${item.desc}</td>
                <td style="padding: 15px; border-bottom: 1px solid #f1f5f9; font-weight: bold; color: ${isInc ? '#10b981' : '#ef4444'}">${item.type.toUpperCase()}</td>
                <td style="padding: 15px; border-bottom: 1px solid #f1f5f9; text-align: right; font-weight: bold;">${item.amount.toLocaleString()}</td>
            </tr>
        `;
    });

    const balance = income - expense;
    document.getElementById('totalIncome').innerText = `PKR ${income.toLocaleString()}`;
    document.getElementById('totalExpense').innerText = `PKR ${expense.toLocaleString()}`;
    document.getElementById('totalBalance').innerText = `PKR ${balance.toLocaleString()}`;

    // Sync values for PDF
    document.getElementById('pdfGrandTotal').innerText = `PKR ${balance.toLocaleString()}`;
    document.getElementById('pdfDate').innerText = new Date().toDateString();
}

function clearData() {
    data = [];
    renderUI();
}

function generatePDF() {
    if (data.length === 0) {
        alert("Please add data before generating PDF");
        return;
    }
    const element = document.getElementById('invoice-template');
    element.style.display = 'block';

    const pdfOptions = {
        margin: 0.5,
        filename: 'Transaction_Report.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 3 },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(pdfOptions).from(element).save().then(() => {
        element.style.display = 'none';
    });
}