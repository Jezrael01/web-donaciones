document.addEventListener('DOMContentLoaded', () => {
    fetchStats();
    fetchRate();
    // Refrescar cada minuto
    setInterval(fetchStats, 60000);
});

async function fetchStats() {
    try {
        const res = await fetch('/api/stats');
        if (!res.ok) throw new Error('Error de red');
        const data = await res.json();
        
        // Animación de números
        animateValue('total-usd', parseFloat(document.getElementById('total-usd').innerText), data.totalUsd, 1000);
        animateValue('total-bs', parseFloat(document.getElementById('total-bs').innerText), data.totalBs, 1000);
        animateValue('total-count', parseInt(document.getElementById('total-count').innerText), data.count, 1000);
        
        // Actualizar barra de progreso
        document.getElementById('goal-amount').innerText = data.goal;
        const progressPercent = data.progressPercent;
        
        setTimeout(() => {
            document.getElementById('progress-bar').style.width = `${progressPercent}%`;
            document.getElementById('progress-text').innerText = `${progressPercent}%`;
        }, 500);

    } catch (err) {
        console.error('Error fetching stats:', err);
    }
}

async function fetchRate() {
    try {
        const res = await fetch('/api/bcv');
        if (!res.ok) throw new Error('Error de red');
        const data = await res.json();
        document.getElementById('current-rate').innerText = data.rate;
    } catch (err) {
        console.error('Error fetching rate:', err);
        document.getElementById('current-rate').innerText = 'N/A';
    }
}

// Función auxiliar para animar números
function animateValue(id, start, end, duration) {
    if (start === end) return;
    const obj = document.getElementById(id);
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        
        // Ease out quad
        const easeOut = progress * (2 - progress);
        const current = start + (end - start) * easeOut;
        
        // Formatear si tiene decimales
        if (Number.isInteger(end)) {
            obj.innerHTML = Math.floor(current);
        } else {
            obj.innerHTML = current.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        }
        
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            // Asegurar valor final exacto
            if (Number.isInteger(end)) {
                obj.innerHTML = end;
            } else {
                obj.innerHTML = parseFloat(end).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            }
        }
    };
    window.requestAnimationFrame(step);
}
