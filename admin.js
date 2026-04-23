document.addEventListener('DOMContentLoaded', () => {
    
    // Auth Check
    if (localStorage.getItem('adminToken') !== 'secret-admin-token-12345') {
        window.location.href = '/login';
        return;
    }

    // Logout Functionality
    document.querySelector('.logout-btn').addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('adminToken');
        window.location.href = '/login';
    });

    // Nav highlights
    const navItems = document.querySelectorAll('.nav-item:not(.logout-btn)');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // Make functions globally available for inline onclick attributes
    window.updateStatus = async (id, status) => {
        try {
            await fetch(`/api/reservations/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            loadReservations(); // Refresh immediately
        } catch (e) {
            console.error(e);
            alert("Failed to update status.");
        }
    };

    window.deleteReservation = async (id) => {
        if(confirm(`Are you sure you want to permanently delete reservation ${id}?`)) {
            try {
                await fetch(`/api/reservations/${id}`, { method: 'DELETE' });
                loadReservations(); // Refresh immediately
            } catch (e) {
                console.error(e);
                alert("Failed to delete reservation.");
            }
        }
    };

    // Fetch and render reservations
    async function loadReservations() {
        const tbody = document.querySelector('table tbody');
        if (!tbody) return;
        
        try {
            const res = await fetch('/api/reservations');
            const reservations = await res.json();
            
            tbody.innerHTML = ''; 
            
            if(reservations.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 3rem; color: var(--text-secondary);">No reservations yet.</td></tr>';
                document.querySelector('.stat-card:nth-child(1) h3').textContent = "0";
                document.querySelector('.stat-card:nth-child(3) h3').textContent = "0";
                return;
            }

            reservations.forEach(r => {
                const tr = document.createElement('tr');
                const badgeClass = r.status.toLowerCase() === 'confirmed' ? 'confirmed' : (r.status.toLowerCase() === 'cancelled' ? 'cancelled' : 'pending');
                
                // Format date nicely
                const dateObj = new Date(`${r.date}T${r.time}`);
                let formattedDate = `${r.date} ${r.time}`;
                if(!isNaN(dateObj.getTime())) {
                    formattedDate = dateObj.toLocaleString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
                }

                // Generate Action Buttons based on status
                let actionHTML = '';
                if(r.status === 'Pending') {
                    actionHTML += `<button class="action-btn" title="Confirm" onclick="updateStatus('${r.id}', 'Confirmed')" style="color: var(--success);"><i class="ph ph-check-circle"></i></button>`;
                    actionHTML += `<button class="action-btn" title="Cancel" onclick="updateStatus('${r.id}', 'Cancelled')" style="color: var(--warning);"><i class="ph ph-x-circle"></i></button>`;
                } else if(r.status === 'Confirmed') {
                    actionHTML += `<button class="action-btn" title="Cancel" onclick="updateStatus('${r.id}', 'Cancelled')" style="color: var(--warning);"><i class="ph ph-x-circle"></i></button>`;
                }
                actionHTML += `<button class="action-btn" title="Delete" onclick="deleteReservation('${r.id}')" style="color: var(--danger);"><i class="ph ph-trash"></i></button>`;

                tr.innerHTML = `
                    <td>${r.id}</td>
                    <td><div class="guest-name">${r.name}</div></td>
                    <td>${formattedDate}</td>
                    <td>${r.guests} Pax</td>
                    <td>${r.email}</td>
                    <td><span class="status-badge ${badgeClass}">${r.status}</span></td>
                    <td style="display:flex; gap: 8px;">
                        ${actionHTML}
                    </td>
                `;
                tbody.appendChild(tr);
            });
            
            // Update Dashboard Stats
            document.querySelector('.stat-card:nth-child(1) h3').textContent = reservations.length;
            const pendingCount = reservations.filter(r => r.status === 'Pending').length;
            document.querySelector('.stat-card:nth-child(3) h3').textContent = pendingCount;

        } catch (err) {
            console.error('Failed to load reservations:', err);
        }
    }

    loadReservations();
    
    // Auto refresh every 5 seconds
    setInterval(loadReservations, 5000);
});
