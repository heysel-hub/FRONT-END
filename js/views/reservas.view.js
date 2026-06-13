const ReservasView = {

    reservaSeleccionada: null,
    mesaSeleccionada: null,

    async init() {
        if (!SesionGuard.check()) return;
        await this.cargarMesas();
        await this.cargarReservas();
        this.bindEventos();
    },

    async cargarMesas() {
        const res = await ReservasService.listarMesas();
        if (res?.ok && res.data?.success) {
            this.renderCardsMesas(res.data.data);
            this.cargarSelectMesas(res.data.data);
        }
    },

    async cargarReservas() {
        const res = await ReservasService.listarReservas();
        if (res?.ok && res.data?.success) {
            this.renderTablaReservas(res.data.data);
        }
    },

    /* ── Mesas como tarjetas visuales ── */
    renderCardsMesas(mesas) {
        const grid = document.getElementById('mesas-grid');
        if (!grid) return;
        grid.innerHTML = '';

        if (mesas.length === 0) {
            grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:var(--text-3);padding:24px;font-weight:600;">No hay mesas registradas.</div>';
            return;
        }

        const estadoColor = {
            disponible:     { badge: 'success', color: '#7dcfad' },
            reservada:      { badge: 'warning', color: '#f9b84a' },
            ocupada:        { badge: 'danger',  color: '#f28b8b' },
            fuera_servicio: { badge: 'secondary',color: '#9a8a9e' },
        };

        for (const m of mesas) {
            const ec = estadoColor[m.estado] ?? estadoColor.fuera_servicio;
            const card = document.createElement('div');
            card.className = 'mesa-card';
            card.innerHTML = `
                <div class="mesa-icon">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="9" width="18" height="3" rx="1"/>
                        <path d="M5 12v6M19 12v6M3 18h18"/>
                    </svg>
                </div>
                <span class="mesa-numero">${m.numero}</span>
                <span class="mesa-cap">${m.capacidad} personas</span>
                <span class="badge badge-${ec.badge}">${m.estado.replace('_', ' ')}</span>
                <div class="mesa-card-actions">
                    <button class="btn btn-sm btn-ghost btn-icon-sm" data-id="${m.id}" data-action="editar-mesa" title="Editar">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                    <button class="btn btn-sm btn-ghost btn-icon-sm" data-id="${m.id}" data-action="estado-mesa" title="Cambiar estado">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
                            <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
                        </svg>
                    </button>
                </div>
            `;
            grid.appendChild(card);
        }

        // Bind events on cards
        grid.addEventListener('click', async (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            const id     = parseInt(btn.dataset.id);
            const action = btn.dataset.action;
            if (action === 'editar-mesa') {
                const res = await ReservasService.obtenerMesa(id);
                if (res?.ok && res.data?.success) {
                    this.mesaSeleccionada = res.data.data;
                    document.getElementById('input-numero-mesa').value = this.mesaSeleccionada.numero;
                    document.getElementById('input-capacidad').value   = this.mesaSeleccionada.capacidad;
                    document.getElementById('mesa-form-panel').classList.remove('hidden');
                    document.getElementById('mesa-form-panel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
            } else if (action === 'estado-mesa') {
                await this.cambiarEstadoMesa(id);
            }
        });
    },

    renderTablaReservas(reservas) {
        const tbody = document.getElementById('reservas-tbody');
        tbody.innerHTML = '';

        if (reservas.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:var(--text-3);padding:24px;font-weight:600;">No hay reservas registradas.</td></tr>';
            return;
        }

        for (const r of reservas) {
            const esCancelada = r.estado === 'cancelada';
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${r.id}</td>
                <td style="font-weight:700;">${r.nombre_cliente}</td>
                <td>${r.telefono_cliente}</td>
                <td>${r.cantidad_personas}</td>
                <td>${r.fecha}</td>
                <td>${r.hora}</td>
                <td>${r.mesa_id ?? '-'}</td>
                <td><span class="badge badge-${this.getBadgeReserva(r.estado)}">${r.estado}</span></td>
                <td>
                    <div class="table-actions">
                        ${!esCancelada ? `<button class="btn btn-sm btn-secondary" data-id="${r.id}" data-action="editar-reserva">Editar</button>` : ''}
                        ${!esCancelada ? `<button class="btn btn-sm btn-danger" data-id="${r.id}" data-action="cancelar-reserva">Cancelar</button>` : ''}
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        }
    },

    cargarSelectMesas(mesas) {
        const select = document.getElementById('input-mesa');
        if (!select) return;
        select.innerHTML = '<option value="">Seleccione una mesa</option>';
        for (const m of mesas) {
            if (m.estado !== 'fuera_servicio') {
                select.innerHTML += `<option value="${m.id}">Mesa ${m.numero} (${m.capacidad} personas)</option>`;
            }
        }
    },

    getBadgeMesa(estado) {
        const badges = { disponible: 'success', reservada: 'warning', ocupada: 'danger', fuera_servicio: 'secondary' };
        return badges[estado] ?? 'secondary';
    },

    getBadgeReserva(estado) {
        const badges = { pendiente: 'warning', confirmada: 'success', cancelada: 'danger', finalizada: 'secondary' };
        return badges[estado] ?? 'secondary';
    },

    async guardarMesa() {
        const data = {
            numero:    document.getElementById('input-numero-mesa').value.trim(),
            capacidad: parseInt(document.getElementById('input-capacidad').value),
        };
        if (!data.numero || !data.capacidad) { UiService.toast('Complete todos los campos.', 'error'); return; }
        let res;
        if (this.mesaSeleccionada) {
            res = await ReservasService.actualizarMesa(this.mesaSeleccionada.id, data);
        } else {
            res = await ReservasService.crearMesa(data);
        }
        if (res?.ok && res.data?.success) {
            UiService.toast(res.data.message, 'success');
            this.resetFormMesa();
            document.getElementById('mesa-form-panel').classList.add('hidden');
            await this.cargarMesas();
        } else {
            UiService.toast(res?.data?.message || 'Error al guardar.', 'error');
        }
    },

    async guardarReserva() {
        const data = {
            nombre_cliente:    document.getElementById('input-nombre-cliente').value.trim(),
            telefono_cliente:  document.getElementById('input-telefono').value.trim(),
            cantidad_personas: parseInt(document.getElementById('input-personas').value),
            fecha:             document.getElementById('input-fecha').value,
            hora:              document.getElementById('input-hora').value,
            observaciones:     document.getElementById('input-observaciones').value.trim(),
            mesa_id:           parseInt(document.getElementById('input-mesa').value),
        };

        if (!data.nombre_cliente || !data.telefono_cliente || !data.fecha || !data.hora || !data.mesa_id) {
            UiService.toast('Complete todos los campos obligatorios.', 'error'); return;
        }

        let res;
        if (this.reservaSeleccionada) {
            res = await ReservasService.actualizarReserva(this.reservaSeleccionada.id, data);
        } else {
            res = await ReservasService.crearReserva(data);
        }
        if (res?.ok && res.data?.success) {
            UiService.toast(res.data.message, 'success');
            this.resetFormReserva();
            document.getElementById('modal-reserva-overlay').classList.add('hidden');
            await this.cargarReservas();
            await this.cargarMesas();
        } else {
            UiService.toast(res?.data?.message || 'Error al guardar.', 'error');
        }
    },

    async cancelarReserva(id) {
        if (!confirm('¿Seguro que desea cancelar esta reserva?')) return;
        const res = await ReservasService.cancelarReserva(id);
        if (res?.ok && res.data?.success) {
            UiService.toast(res.data.message, 'success');
            await this.cargarReservas();
            await this.cargarMesas();
        } else {
            UiService.toast(res?.data?.message || 'Error al cancelar.', 'error');
        }
    },

    async cambiarEstadoMesa(id) {
        const estado = prompt('Nuevo estado (disponible, reservada, ocupada, fuera_servicio):');
        if (!estado) return;
        const res = await ReservasService.cambiarEstadoMesa(id, estado);
        if (res?.ok && res.data?.success) {
            UiService.toast(res.data.message, 'success');
            await this.cargarMesas();
        } else {
            UiService.toast(res?.data?.message || 'Error al cambiar estado.', 'error');
        }
    },

    resetFormMesa() {
        document.getElementById('mesa-form').reset();
        this.mesaSeleccionada = null;
    },

    resetFormReserva() {
        document.getElementById('reserva-form').reset();
        this.reservaSeleccionada = null;
    },

    bindEventos() {
        document.getElementById('mesa-form').addEventListener('submit', (e) => { e.preventDefault(); this.guardarMesa(); });
        document.getElementById('reserva-form').addEventListener('submit', (e) => { e.preventDefault(); this.guardarReserva(); });

        document.getElementById('reservas-tbody').addEventListener('click', async (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            const id     = parseInt(btn.dataset.id);
            const action = btn.dataset.action;
            if (action === 'editar-reserva') {
                const res = await ReservasService.obtenerReserva(id);
                if (res?.ok && res.data?.success) {
                    this.reservaSeleccionada = res.data.data;
                    const r = this.reservaSeleccionada;
                    document.getElementById('input-nombre-cliente').value = r.nombre_cliente;
                    document.getElementById('input-telefono').value       = r.telefono_cliente;
                    document.getElementById('input-personas').value       = r.cantidad_personas;
                    document.getElementById('input-fecha').value          = r.fecha;
                    document.getElementById('input-hora').value           = r.hora;
                    document.getElementById('input-observaciones').value  = r.observaciones ?? '';
                    document.getElementById('input-mesa').value           = r.mesa_id;
                    document.getElementById('modal-reserva-overlay').classList.remove('hidden');
                }
            } else if (action === 'cancelar-reserva') {
                await this.cancelarReserva(id);
            }
        });

        document.getElementById('filtro-fecha')?.addEventListener('change', async (e) => {
            const fecha = e.target.value;
            if (!fecha) { await this.cargarReservas(); return; }
            const res = await ReservasService.listarReservasPorFecha(fecha);
            if (res?.ok && res.data?.success) this.renderTablaReservas(res.data.data);
        });

        document.getElementById('filtro-estado')?.addEventListener('change', async (e) => {
            const estado = e.target.value;
            if (!estado) { await this.cargarReservas(); return; }
            const res = await ReservasService.listarReservasPorEstado(estado);
            if (res?.ok && res.data?.success) this.renderTablaReservas(res.data.data);
        });
    },
};

document.addEventListener('DOMContentLoaded', () => ReservasView.init());
