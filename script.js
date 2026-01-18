    // Hosting paketlari
const plans = [
    {
        name: "Basic",
        price: "$9.99/oy",
        features: [
            "10 GB SSD xotira",
            "100 GB trafik",
            "1 ta domen",
            "5 ta email akkaunt",
            "24/7 texnik yordam"
        ]
    },
    {
        name: "Pro",
        price: "$19.99/oy",
        features: [
            "50 GB SSD xotira",
            "Unlimited trafik",
            "5 ta domen",
            "Unlimited email",
            "SSL sertifikat",
            "Avtomatik backup",
            "24/7 texnik yordam"
        ]
    }
];

// Hosting paketlarini yuklash
function loadPlans() {
    const container = document.getElementById('plansContainer');
    const selectedPlan = localStorage.getItem('selectedPlan');
    
    container.innerHTML = plans.map(plan => `
        <div class="plan-card ${selectedPlan === plan.name ? 'selected' : ''}" id="plan-${plan.name}">
            <h3>${plan.name}</h3>
            <div class="price">${plan.price}</div>
            <ul>
                ${plan.features.map(feature => `<li>${feature}</li>`).join('')}
            </ul>
            <button onclick="selectPlan('${plan.name}')">
                ${selectedPlan === plan.name ? 'Tanlangan ✓' : 'Tanlash'}
            </button>
        </div>
    `).join('');
}

// Paket tanlash
function selectPlan(planName) {
    localStorage.setItem('selectedPlan', planName);
    document.querySelectorAll('.plan-card').forEach(card => card.classList.remove('selected'));
    document.getElementById(`plan-${planName}`).classList.add('selected');
    document.querySelectorAll('.plan-card button').forEach((btn, idx) => {
        btn.textContent = plans[idx].name === planName ? 'Tanlangan ✓' : 'Tanlash';
    });
}

// Domen tekshirish
async function checkDomain() {
    const domain = document.getElementById('domainInput').value.trim().toLowerCase();
    if (!domain) { showModal('Iltimos, domen nomini kiriting!', false); return; }

    const domainRegex = /^[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,}$/;
    if (!domainRegex.test(domain)) { showModal('Noto\'g\'ri domen formati! Misol: example.com', false); return; }

    showModal('Tekshirilmoqda...', true);

    try {
        const response = await fetch(`https://cloudflare-dns.com/dns-query?name=${domain}&type=A`, {
            headers: { 'Accept': 'application/dns-json' }
        });
        const data = await response.json();

        if (data.Status === 0 && data.Answer && data.Answer.length > 0) {
            const ip = data.Answer[0].data;
            showModal(`<span class="not-available">✗ ${domain}</span> band!<br>IP: ${ip}`, false);
        } else {
            showModal(`<span class="available">✓ ${domain}</span> mavjud!<br>Xarid qilish mumkin.`, true);
        }
    } catch (error) {
        const img = new Image();
        const timeout = setTimeout(() => { img.src = ''; showModal(`<span class="available">✓ ${domain}</span> mavjud!`, true); }, 3000);
        img.onload = img.onerror = function() {
            clearTimeout(timeout);
            if (this.width > 0 || this.height > 0) {
                showModal(`<span class="not-available">✗ ${domain}</span> band!`, false);
            } else {
                showModal(`<span class="not-available">✗ ${domain}</span> band!`, false);
            }
        };
        img.src = `https://${domain}/favicon.ico?_=${Date.now()}`;
    }
}

// Modal funksiyalari
function showModal(message, isAvailable) {
    const modal = document.getElementById('modal');
    const modalMessage = document.getElementById('modalMessage');
    modalMessage.innerHTML = message;
    modal.classList.add('active');
}

function closeModal() { document.getElementById('modal').classList.remove('active'); }

// Modalni tashqaridan bosish bilan yopish
document.getElementById('modal').addEventListener('click', function(e) {
    if (e.target === this) closeModal();
});

// Enter tugmasi bilan domen qidirish
document.getElementById('domainInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') checkDomain();
});

// Sahifa yuklanganda paketlarni chiqarish
loadPlans();
