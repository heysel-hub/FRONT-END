/* Shared sidebar render */
function renderSidebar(activePage) {
    const navItems = [
        {
            href: 'dashboard.html', key: 'dashboard', label: 'Dashboard',
            icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
               
            </svg>`
        },
        {
            href: 'reservas.html', key: 'reservas', label: 'Reservas',
            icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
               
            </svg>`
        },
        {
            href: 'productos.html', key: 'productos', label: 'Productos',
            icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                
            </svg>`
        },
        {
            href: 'pedidos.html', key: 'pedidos', label: 'Pedidos',
            icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
               
            </svg>`
        }
    ];

    return `
    <aside class="sidebar" id="sidebar">
        <div class="sidebar-header">
            <div class="sidebar-logo">
                <div class="sidebar-logo-mark">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                       
                    </svg>
                </div>
                <div class="sidebar-logo-text">
                    <span class="sidebar-brand">RESTAURANTE XYZ</span>
                    <span class="sidebar-tagline">Gestion</span>
                </div>
            </div>
        </div>

        <div class="nav-section">
            <span class="nav-section-label">Menu principal</span>
        </div>

        <nav class="sidebar-nav">
            ${navItems.map(item => `
                <a href="${item.href}" class="nav-item ${activePage === item.key ? 'active' : ''}">
                    ${item.icon}
                    <span>${item.label}</span>
                </a>
            `).join('')}
        </nav>

        <div class="sidebar-footer">
            <button class="btn btn-danger btn-full" id="btn-logout">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
                    <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                Cerrar sesion
            </button>
        </div>
    </aside>
    <div class="sidebar-overlay" id="sidebar-overlay"></div>
    <button class="sidebar-toggle" id="sidebar-toggle" aria-label="Abrir menu">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
    </button>`;
}

function initSidebar() {
    const toggle  = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (!toggle || !sidebar) return;
    const open  = () => { sidebar.classList.add('open'); overlay.classList.add('open'); };
    const close = () => { sidebar.classList.remove('open'); overlay.classList.remove('open'); };
    toggle.addEventListener('click', open);
    overlay.addEventListener('click', close);
}
