// La contraseña "fija" por ahora
const ADMIN_PASS = 'psm2026';

document.addEventListener('DOMContentLoaded', () => {
    // Verificar si ya está "logueado" (sesión simple en sessionStorage)
    if (sessionStorage.getItem('psm_admin_auth') === 'true') {
        showPanel();
    }

    // Login Form
    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const pass = document.getElementById('password').value;
        if (pass === ADMIN_PASS) {
            sessionStorage.setItem('psm_admin_auth', 'true');
            showPanel();
        } else {
            document.getElementById('login-error').classList.remove('hidden');
        }
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
        sessionStorage.removeItem('psm_admin_auth');
        window.location.reload();
    });

    // Fetch Rate Button
    document.getElementById('fetch-rate-btn').addEventListener('click', fetchBcvRate);

    // Calculadora dinámica
    document.getElementById('monto-bs').addEventListener('input', updateCalc);
    document.getElementById('tasa-bcv').addEventListener('input', updateCalc);

    // Formulario de Donación
    document.getElementById('donation-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const monto_bs = parseFloat(document.getElementById('monto-bs').value);
        const tasa_bcv = parseFloat(document.getElementById('tasa-bcv').value);
        const btn = document.getElementById('submit-btn');
        const msg = document.getElementById('form-msg');
        
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Registrando...';
        msg.classList.add('hidden');
        
        try {
            const res = await fetch('/api/donations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ monto_bs, tasa_bcv })
            });
            
            if (!res.ok) throw new Error('Error al guardar');
            
            // Éxito
            document.getElementById('monto-bs').value = '';
            updateCalc();
            msg.innerText = '¡Aporte registrado exitosamente!';
            msg.className = 'mt-4 text-sm text-center text-emerald-400 block';
            
            // Actualizar tabla
            fetchDonations();
            
            setTimeout(() => { msg.classList.add('hidden'); }, 3000);
        } catch (err) {
            msg.innerText = 'Error: ' + err.message;
            msg.className = 'mt-4 text-sm text-center text-red-400 block';
        } finally {
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-plus"></i> Registrar Aporte';
        }
    });
});

function showPanel() {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('admin-panel').classList.remove('hidden');
    
    // Cargar datos iniciales
    fetchBcvRate();
    fetchDonations();
}

async function fetchBcvRate() {
    const input = document.getElementById('tasa-bcv');
    const icon = document.querySelector('#fetch-rate-btn i');
    icon.classList.add('fa-spin');
    
    try {
        const res = await fetch('/api/bcv');
        const data = await res.json();
        if (data.rate) {
            input.value = data.rate;
            updateCalc();
        }
    } catch (err) {
        console.error('Error fetching BCV rate', err);
    } finally {
        icon.classList.remove('fa-spin');
    }
}

function updateCalc() {
    const bs = parseFloat(document.getElementById('monto-bs').value) || 0;
    const tasa = parseFloat(document.getElementById('tasa-bcv').value) || 0;
    const calc = document.getElementById('calc-usd');
    
    if (bs > 0 && tasa > 0) {
        calc.innerText = (bs / tasa).toFixed(2);
    } else {
        calc.innerText = '0.00';
    }
}

async function fetchDonations() {
    const tbody = document.getElementById('donations-table');
    
    try {
        const res = await fetch('/api/donations');
        const data = await res.json();
        
        tbody.innerHTML = '';
        
        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="py-8 text-center text-slate-500">No hay aportes registrados aún.</td></tr>';
            return;
        }
        
        data.forEach(d => {
            const date = new Date(d.created_at);
            const tr = document.createElement('tr');
            tr.className = 'border-b border-slate-700/50 hover:bg-slate-800/50 transition-colors';
            
            tr.innerHTML = `
                <td class="py-3">
                    <div class="font-medium text-white">${date.toLocaleDateString('es-VE')}</div>
                    <div class="text-xs text-slate-500">${date.toLocaleTimeString('es-VE')}</div>
                </td>
                <td class="py-3 text-right font-medium text-white">Bs ${parseFloat(d.monto_bs).toFixed(2)}</td>
                <td class="py-3 text-right text-slate-400">Bs ${parseFloat(d.tasa_bcv).toFixed(2)}</td>
                <td class="py-3 text-right font-bold text-emerald-400">$${parseFloat(d.monto_usd).toFixed(2)}</td>
            `;
            tbody.appendChild(tr);
        });
        
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="4" class="py-8 text-center text-red-400">Error cargando el historial</td></tr>`;
    }
}
