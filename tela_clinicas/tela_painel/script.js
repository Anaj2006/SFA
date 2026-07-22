/**
 * SFA - Sistema de Fila de Atendimento
 * Banco de Dados Local (localStorage) e Sincronização Síncrona
 * Aplicação de Clean Code, Programação Orientada a Objetos e ES6+.
 */

// ==========================================
// 1. DADOS PADRÃO E CONFIGURAÇÕES
// ==========================================
const AppConfig = {
    ANIMATION_DURATION: 800,
    TOAST_DURATION: 2800
};

const defaultPatients = [
    {
        id: "sfa-1",
        nome: "Maria Clara Silva",
        email: "maria@email.com",
        senha: "1234",
        cpf: "123.456.789-00",
        nascimento: "1995-08-12",
        telefone: "(71) 9 9999-1111",
        convenio: "Bradesco Saúde",
        especialidade: "Cardiologista",
        sala: "09",
        horario: "18:00",
        status: "aguardando",
        obs: "Paciente relatou cansaço leve ao realizar esforço físico.",
        chegou: false
    },
    {
        id: "sfa-2",
        nome: "João Silva",
        email: "joao@email.com",
        senha: "1234",
        cpf: "987.654.321-11",
        nascimento: "1988-03-24",
        telefone: "(71) 9 8888-2222",
        convenio: "Particular",
        especialidade: "Clínico Geral",
        sala: "01",
        horario: "17:30",
        status: "em-atendimento",
        obs: "Retorno para avaliação de exames periódicos de sangue.",
        chegou: true
    },
    {
        id: "sfa-3",
        nome: "Maria Souza",
        email: "msouza@email.com",
        senha: "1234",
        cpf: "456.789.123-22",
        nascimento: "1990-11-05",
        telefone: "(71) 9 7777-3333",
        convenio: "Unimed",
        especialidade: "Dermatologista",
        sala: "12",
        horario: "18:15",
        status: "aguardando",
        obs: "Acompanhamento de tratamento para dermatite atópica.",
        chegou: false
    },
    {
        id: "sfa-4",
        nome: "Carlos Pereira",
        email: "carlos@email.com",
        senha: "1234",
        cpf: "321.654.987-33",
        nascimento: "1975-06-30",
        telefone: "(71) 9 6666-4444",
        convenio: "SUS",
        especialidade: "Oftalmologista",
        sala: "07",
        horario: "16:00",
        status: "atendido",
        obs: "Consulta de rotina anual para renovação de óculos de grau.",
        chegou: true
    }
];

// ==========================================
// 2. CAMADA DE BANCO DE DADOS (LOCALSTORAGE)
// ==========================================
class Database {
    static getPatients() {
        const data = localStorage.getItem('sfa_patients');
        if (!data) {
            this.setPatients(defaultPatients);
            return defaultPatients;
        }
        return JSON.parse(data);
    }

    static setPatients(patients) {
        localStorage.setItem('sfa_patients', JSON.stringify(patients));
        // Dispara um evento personalizado para atualizar outras abas abertas no mesmo navegador
        window.dispatchEvent(new Event('sfa_db_update'));
    }

    static addPatient(patient) {
        const patients = this.getPatients();
        patients.push(patient);
        this.setPatients(patients);
    }

    static updatePatient(updatedPatient) {
        const patients = this.getPatients();
        const index = patients.findIndex(p => p.id === updatedPatient.id);
        if (index !== -1) {
            patients[index] = updatedPatient;
            this.setPatients(patients);
        }
    }

    static deletePatient(id) {
        const patients = this.getPatients();
        const filtered = patients.filter(p => p.id !== id);
        this.setPatients(filtered);
    }
}

// ==========================================
// 3. CONTROLADOR DE INTERFACE (UI)
// ==========================================
class UIController {
    constructor() {
        this.activeFilter = 'todos';
        this.searchQuery = '';
        this.selectedPatientId = null;

        this.initModals();
        this.initCallNext();
        this.initSettings();
        
        this.initClockAndGreeting();
        
        // Renderização Inicial
        this.refreshAll();

        // Escuta atualizações de banco de dados feitas em outras janelas/abas
        window.addEventListener('sfa_db_update', () => this.refreshAll());
    }

    // Relógio e Saudação
    initClockAndGreeting() {
        const updateClock = () => {
            const greetingTextEl = document.getElementById('greeting-text');
            const greetingDateEl = document.getElementById('greeting-date');
            const greetingTimeEl = document.getElementById('greeting-time');

            const now = new Date();
            const hour = now.getHours();

            if (greetingTextEl) {
                const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';
                greetingTextEl.textContent = `${greeting} 👋`;
            }

            if (greetingDateEl) {
                const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
                const day = String(now.getDate()).padStart(2, '0');
                const year = now.getFullYear();
                greetingDateEl.textContent = `${day}/${months[now.getMonth()]}/${year} 📆`;
            }

            if (greetingTimeEl) {
                const hh = String(hour).padStart(2, '0');
                const mm = String(now.getMinutes()).padStart(2, '0');
                greetingTimeEl.textContent = `${hh}:${mm} ⏰`;
            }
        };

        updateClock();
        setInterval(updateClock, 60000);
    }

    // Gerenciamento de Abas Principal
    initTabs() {
        const tabs = document.querySelectorAll('.nav-tab');
        const contents = document.querySelectorAll('.tab-content');

        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                const targetId = e.currentTarget.dataset.tab;
                
                tabs.forEach(t => t.classList.remove('active'));
                e.currentTarget.classList.add('active');

                contents.forEach(c => c.classList.remove('active'));
                document.getElementById(`content-${targetId}`)?.classList.add('active');

                this.refreshAll();
            });
        });
    }

    // Efeito Visual Ripple de Clique
    applyRippleEffect() {
        const clickables = document.querySelectorAll('.btn-call-next, .queue-item, .patient-card, .nav-tab, .btn-submit, .nav-settings-btn, .chip, .modal-close');
        
        clickables.forEach(el => {
            // Remove listener anterior para evitar múltiplos efeitos duplicados ao re-renderizar
            el.onmousedown = null;
            el.onmousedown = function(e) {
                const rect = this.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                
                if (window.getComputedStyle(this).position === 'static') {
                    this.style.position = 'relative';
                }
                this.style.overflow = 'hidden';

                const ripple = document.createElement('span');
                ripple.style.cssText = `
                    position: absolute;
                    border-radius: 50%;
                    background: rgba(108,99,255,0.25);
                    width: ${size}px;
                    height: ${size}px;
                    pointer-events: none;
                    transform: scale(0);
                    animation: rippleEffect 0.6s linear forwards;
                    left: ${e.clientX - rect.left - size / 2}px;
                    top: ${e.clientY - rect.top - size / 2}px;
                `;
                
                this.appendChild(ripple);
                setTimeout(() => ripple.remove(), 600);
            };
        });
    }

    // Inicialização das Configurações (Reset do Banco de Dados)
    initSettings() {
        const settingsBtn = document.getElementById('settings-btn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => {
                if (confirm('Deseja redefinir o banco de dados para os valores padrão de demonstração? Isso limpará as alterações e recarregará a tela.')) {
                    localStorage.removeItem('sfa_patients');
                    localStorage.removeItem('sfa_active_patient_id');
                    this.showToast('Banco de dados reiniciado com sucesso! Recarregando...');
                    setTimeout(() => {
                        location.reload();
                    }, 1200);
                }
            });
        }
    }

    // Renderiza a Fila Dinâmica no Painel
    renderQueue() {
        const queueListContainer = document.getElementById('queue-list');
        const queueCountBadge = document.getElementById('queue-badge');
        if (!queueListContainer) return;

        const patients = Database.getPatients();
        // Filtra pacientes que estão aguardando ou em atendimento
        const activeQueue = patients.filter(p => p.status === 'aguardando' || p.status === 'em-atendimento');
        
        // Ordena por horário agendado
        activeQueue.sort((a, b) => a.horario.localeCompare(b.horario));

        // Atualiza o contador de pessoas aguardando
        const waitingCount = patients.filter(p => p.status === 'aguardando').length;
        if (queueCountBadge) {
            queueCountBadge.textContent = `${waitingCount} aguardando`;
        }

        if (activeQueue.length === 0) {
            queueListContainer.innerHTML = `
                <div class="empty-state" style="text-align: center; padding: 32px; color: var(--text-muted); font-size: 14px;">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom: 8px;"><circle cx="12" cy="12" r="10"/><path d="M8 12h8"/></svg>
                    <p>Nenhum paciente na fila de atendimento hoje.</p>
                </div>
            `;
            return;
        }

        let html = '';
        let pos = 1;

        activeQueue.forEach(p => {
            const initials = p.nome.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
            const statusClass = p.status === 'em-atendimento' ? 'em-atendimento' : 'aguardando';
            const statusText = p.status === 'em-atendimento' ? 'Em Atendimento' : 'Aguardando';
            const positionText = p.status === 'em-atendimento' ? 'Ativo' : `${pos++}º`;

            html += `
                <div class="queue-item" data-id="${p.id}">
                    <div class="qi-avatar">${initials}</div>
                    <div class="qi-info">
                        <span class="qi-name">${p.nome}</span>
                        <span class="qi-detail">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                            ${p.especialidade} &bull; Sala ${p.sala}
                        </span>
                        <span class="qi-detail">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                            ${p.horario} &bull; <span class="qi-badge ${statusClass}">${statusText}</span>
                        </span>
                    </div>
                    <div class="qi-position">${positionText}</div>
                </div>
            `;
        });

        queueListContainer.innerHTML = html;

        // Adiciona listeners para abrir detalhes do paciente ao clicar
        queueListContainer.querySelectorAll('.queue-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                this.openDetailsModal(id);
            });
        });
    }

    // Renderiza a Seção "Próximo Paciente"
    renderNextPatient() {
        const nextPatientCard = document.getElementById('next-patient-card');
        const btnCallNext = document.getElementById('btn-call-next');
        if (!nextPatientCard) return;

        const patients = Database.getPatients();
        // O próximo na fila é o primeiro com status 'aguardando' ordenado por horário
        const waitingPatients = patients
            .filter(p => p.status === 'aguardando')
            .sort((a, b) => a.horario.localeCompare(b.horario));

        if (waitingPatients.length === 0) {
            nextPatientCard.innerHTML = `
                <div style="padding: 24px; text-align: center; color: var(--text-muted); font-size: 14px; background: rgba(255,255,255,0.02); border: 1px dashed var(--border); border-radius: 12px; width: 100%;">
                    Nenhum paciente aguardando na fila.
                </div>
            `;
            if (btnCallNext) btnCallNext.disabled = true;
            return;
        }

        if (btnCallNext) btnCallNext.disabled = false;
        const next = waitingPatients[0];
        const initials = next.nome.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

        nextPatientCard.innerHTML = `
            <div class="np-avatar" style="background: var(--primary-light); color: var(--primary);">
                <span>${initials}</span>
            </div>
            <div class="np-info">
                <span class="np-name">${next.nome}</span>
                <span class="np-detail">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                    <span>${next.especialidade}</span>
                </span>
                <span class="np-detail">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    <span>${next.horario} &bull; Sala ${next.sala}</span>
                </span>
            </div>
            <div class="np-position">
                <span class="np-pos-number">1º</span>
            </div>
        `;

        // Abrir modal de detalhes ao clicar no card de próximo
        nextPatientCard.onclick = () => this.openDetailsModal(next.id);
    }

    // Renderiza a Lista Completa de Pacientes na Aba "Pacientes"
    renderPatientsList() {
        const patientListContainer = document.getElementById('patient-list');
        if (!patientListContainer) return;

        const patients = Database.getPatients();

        // Filtra por Query de Busca e Status do Filtro Ativo
        const filtered = patients.filter(p => {
            const matchesSearch = p.nome.toLowerCase().includes(this.searchQuery) || 
                                  p.cpf.includes(this.searchQuery) ||
                                  p.especialidade.toLowerCase().includes(this.searchQuery);
            
            const matchesFilter = this.activeFilter === 'todos' || p.status === this.activeFilter;

            return matchesSearch && matchesFilter;
        });

        if (filtered.length === 0) {
            patientListContainer.innerHTML = `
                <div class="empty-state" style="text-align: center; padding: 48px 16px; color: var(--text-muted); font-size: 14px;">
                    <p>Nenhum paciente cadastrado corresponde aos filtros aplicados.</p>
                </div>
            `;
            return;
        }

        let html = '';
        filtered.forEach(p => {
            const initials = p.nome.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
            let avatarClass = 'av-blue';
            let statusText = 'Aguardando';

            if (p.status === 'em-atendimento') {
                avatarClass = 'av-amber';
                statusText = 'Em Atendimento';
            } else if (p.status === 'atendido') {
                avatarClass = 'av-green';
                statusText = 'Atendido';
            }

            html += `
                <div class="patient-card" data-status="${p.status}" data-id="${p.id}">
                    <div class="pc-avatar ${avatarClass}">${initials}</div>
                    <div class="pc-info">
                        <div class="pc-name">${p.nome}</div>
                        <div class="pc-meta">
                            <span class="pc-status ${p.status}">${statusText}</span>
                            <span style="font-size:11px; color: var(--text-muted); margin-left: 6px;">
                                &bull; Sala ${p.sala} às ${p.horario}
                            </span>
                        </div>
                    </div>
                </div>
            `;
        });

        patientListContainer.innerHTML = html;

        // Adiciona listeners para abrir detalhes ao clicar no card de paciente
        patientListContainer.querySelectorAll('.patient-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                this.openDetailsModal(id);
            });
        });
    }

    // Atualiza todas as listagens da UI e anima o Dashboard
    refreshAll() {
        this.renderQueue();
        this.renderNextPatient();
        this.updateDashboardStats();
        this.applyRippleEffect();
    }

    // Abertura e Fechamento de Modais do Sistema
    initModals() {
        // --- 1. MODAL DE CADASTRO (Novo Paciente) ---
        const addPatientBtn = document.getElementById('btn-add-patient');
        const modalOverlay = document.getElementById('modal-overlay');
        const modalClose = document.getElementById('modal-close');

        if (addPatientBtn && modalOverlay) {
            addPatientBtn.addEventListener('click', () => {
                modalOverlay.style.display = 'flex';
                requestAnimationFrame(() => modalOverlay.style.opacity = '1');
            });
        }

        const closeNewPatient = () => {
            if (modalOverlay) {
                modalOverlay.style.opacity = '0';
                setTimeout(() => modalOverlay.style.display = 'none', 300);
            }
        };

        modalClose?.addEventListener('click', closeNewPatient);
        modalOverlay?.addEventListener('click', (e) => {
            if (e.target === modalOverlay) closeNewPatient();
        });

        // --- 2. MODAL DE DETALHES DO PACIENTE ---
        const detailOverlay = document.getElementById('modal-detail-overlay');
        const detailClose = document.getElementById('modal-detail-close');

        const closeDetails = () => {
            if (detailOverlay) {
                detailOverlay.style.opacity = '0';
                setTimeout(() => detailOverlay.style.display = 'none', 300);
            }
        };

        detailClose?.addEventListener('click', closeDetails);
        detailOverlay?.addEventListener('click', (e) => {
            if (e.target === detailOverlay) closeDetails();
        });
    }

    // Abertura dinâmica do modal de edição/detalhes
    openDetailsModal(patientId) {
        const detailOverlay = document.getElementById('modal-detail-overlay');
        const detailBody = document.getElementById('detail-body');
        if (!detailOverlay || !detailBody) return;

        const patients = Database.getPatients();
        const p = patients.find(patient => patient.id === patientId);
        if (!p) return;

        this.selectedPatientId = patientId;

        // Converte data para formato legível no Brasil
        let dataNascFormatada = "Não informada";
        if (p.nascimento && p.nascimento !== "Não Informada") {
            const dataParts = p.nascimento.split('-');
            if (dataParts.length === 3) {
                dataNascFormatada = `${dataParts[2]}/${dataParts[1]}/${dataParts[0]}`;
            }
        }

        detailBody.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:16px;">
                <div style="background: rgba(108,99,255,0.05); border: 1px solid rgba(108,99,255,0.1); border-radius:12px; padding:16px; display:flex; flex-direction:column; gap:8px;">
                    <div style="font-size: 16px; font-weight: 700; color: var(--text-main);">${p.nome}</div>
                    <div style="font-size: 12px; color: var(--text-muted);">CPF: ${p.cpf} &bull; Nasc: ${dataNascFormatada}</div>
                </div>

                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px;">
                    <div>
                        <label style="font-size:11px; font-weight:600; color:var(--text-muted); text-transform:uppercase;">Especialidade</label>
                        <div style="font-size:13px; font-weight:600; color:var(--text-main); margin-top:2px;">${p.especialidade}</div>
                    </div>
                    <div>
                        <label style="font-size:11px; font-weight:600; color:var(--text-muted); text-transform:uppercase;">Horário & Sala</label>
                        <div style="font-size:13px; font-weight:600; color:var(--text-main); margin-top:2px;">${p.horario} &bull; Sala ${p.sala}</div>
                    </div>
                    <div>
                        <label style="font-size:11px; font-weight:600; color:var(--text-muted); text-transform:uppercase;">Telefone</label>
                        <div style="font-size:13px; color:var(--text-main); margin-top:2px;">${p.telefone}</div>
                    </div>
                    <div>
                        <label style="font-size:11px; font-weight:600; color:var(--text-muted); text-transform:uppercase;">Convênio</label>
                        <div style="font-size:13px; color:var(--text-main); margin-top:2px;">${p.convenio}</div>
                    </div>
                </div>

                <div>
                    <label style="font-size:11px; font-weight:600; color:var(--text-muted); text-transform:uppercase; display:block; margin-bottom:4px;">Observações</label>
                    <div style="font-size:12.5px; color:var(--text-muted); line-height:1.4; background: rgba(255,255,255,0.02); border: 1px solid var(--border); border-radius:8px; padding:10px; min-height:60px;">
                        ${p.obs}
                    </div>
                </div>

                <div>
                    <label for="detail-status" style="font-size:11px; font-weight:600; color:var(--text-muted); text-transform:uppercase; display:block; margin-bottom:6px;">Status do Atendimento</label>
                    <select id="detail-status" style="width:100%; padding:10px; background:#18181F; border:1px solid var(--border); border-radius:8px; color:white; font-size:13px; font-family:inherit; font-weight:600;">
                        <option value="aguardando" ${p.status === 'aguardando' ? 'selected' : ''}>Aguardando na fila</option>
                        <option value="em-atendimento" ${p.status === 'em-atendimento' ? 'selected' : ''}>Em Atendimento</option>
                        <option value="atendido" ${p.status === 'atendido' ? 'selected' : ''}>Atendido / Concluído</option>
                    </select>
                </div>

                <div style="display:flex; gap:8px; margin-top:8px;">
                    <button type="button" id="detail-btn-delete" style="flex:1; padding:12px; background: rgba(234,67,53,0.1); border: 1px solid rgba(234,67,53,0.2); border-radius:8px; color:#EA4335; font-size:13px; font-weight:600; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px; transition: all 0.2s;">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                        Excluir
                    </button>
                    <button type="button" id="detail-btn-save" style="flex:2; padding:12px; background: var(--primary); border:none; border-radius:8px; color:white; font-size:13px; font-weight:600; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px; box-shadow:0 4px 12px rgba(108,99,255,0.3); transition: all 0.2s;">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                        Salvar Alterações
                    </button>
                </div>
            </div>
        `;

        // Mostra o Modal de Detalhes
        detailOverlay.style.display = 'flex';
        requestAnimationFrame(() => detailOverlay.style.opacity = '1');

        // Foca no save e delete
        const saveBtn = document.getElementById('detail-btn-save');
        const deleteBtn = document.getElementById('detail-btn-delete');
        const statusSelect = document.getElementById('detail-status');

        saveBtn?.addEventListener('click', () => {
            const newStatus = statusSelect.value;
            
            // Regra de Negócio: Se mudar para "em-atendimento", finaliza outros que estivessem "em-atendimento"
            if (newStatus === 'em-atendimento') {
                const allPatients = Database.getPatients();
                allPatients.forEach(patient => {
                    if (patient.id !== p.id && patient.status === 'em-atendimento') {
                        patient.status = 'atendido'; // Regra de Negócio: Finaliza atendimentos anteriores
                    }
                });
                Database.setPatients(allPatients);
            }

            p.status = newStatus;
            Database.updatePatient(p);

            this.showToast(`Dados de ${p.nome} atualizados com sucesso!`);
            closeDetails();
            this.refreshAll();
        });

        deleteBtn?.addEventListener('click', () => {
            if (confirm(`Tem certeza que deseja remover ${p.nome} do sistema?`)) {
                Database.deletePatient(p.id);
                this.showToast(`Paciente ${p.nome} removido da fila.`);
                closeDetails();
                this.refreshAll();
            }
        });
    }

    // Inicializa a ação do botão administrativo "Chamar paciente"
    initCallNext() {
        const btnCallNext = document.querySelector('.btn-call-next');
        btnCallNext?.addEventListener('click', () => {
            const patients = Database.getPatients();
            // Acha o primeiro paciente com status "aguardando" ordenado por horário
            const waiting = patients
                .filter(p => p.status === 'aguardando')
                .sort((a, b) => a.horario.localeCompare(b.horario));

            if (waiting.length === 0) {
                this.showToast('Não há nenhum paciente aguardando na fila de hoje!');
                return;
            }

            const next = waiting[0];

            // Regra de Negócio: Conclui qualquer outro paciente ativo em atendimento
            patients.forEach(p => {
                if (p.status === 'em-atendimento') {
                    p.status = 'atendido';
                }
            });

            // Atualiza o status do chamado para "em-atendimento"
            const dbIndex = patients.findIndex(p => p.id === next.id);
            if (dbIndex !== -1) {
                patients[dbIndex].status = 'em-atendimento';
            }

            Database.setPatients(patients);
            this.showToast(`Chamando ${next.nome} para a Sala ${next.sala}!`);
            
            this.refreshAll();
        });
    }

    // Sistema de Notificações (Toast)
    showToast(message) {
        document.querySelector('.toast')?.remove();

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);

        requestAnimationFrame(() => toast.classList.add('show'));

        setTimeout(() => {
            toast.classList.remove('show');
            toast.addEventListener('transitionend', () => toast.remove(), { once: true });
        }, AppConfig.TOAST_DURATION);
    }

    // Realiza a atualização dinâmica dos Stats Cards com animação gradual de números
    updateDashboardStats() {
        const patients = Database.getPatients();

        const waitingCount = patients.filter(p => p.status === 'aguardando').length;
        const attendedCount = patients.filter(p => p.status === 'atendido').length;
        const averageTime = waitingCount * 5; // 5 min de espera estimada por paciente aguardando
        const totalCount = patients.length;

        // Animação dos contadores numéricos
        this.animateValue('stat-na-fila', waitingCount);
        this.animateValue('stat-atendidos', attendedCount);
        this.animateValue('stat-espera', averageTime);
        this.animateValue('stat-total-num', totalCount);
    }

    /**
     * Anima a contagem numérica de um elemento HTML
     */
    animateValue(elementId, targetValue, duration = AppConfig.ANIMATION_DURATION) {
        const element = document.getElementById(elementId);
        if (!element) return;

        const smallTag = element.querySelector('small');
        const smallText = smallTag ? smallTag.textContent : '';
        const hasTilde = element.textContent.includes('~');

        let startTimestamp = null;
        const startValue = parseInt(element.textContent.replace(/[^0-9]/g, '')) || 0;

        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            
            const easeOut = 1 - Math.pow(1 - progress, 4);
            const current = Math.floor(startValue + easeOut * (targetValue - startValue));

            const prefix = hasTilde ? '~' : '';
            const suffix = smallText ? `<small>${smallText}</small>` : '';
            
            element.innerHTML = `${prefix}${current}${suffix}`;

            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                element.innerHTML = `${prefix}${targetValue}${suffix}`;
            }
        };

        requestAnimationFrame(step);
    }
}

// ==========================================
// 4. INICIALIZAÇÃO DA APLICAÇÃO
// ==========================================
class ClinicApp {
    static init() {
        try {
            this.ui = new UIController();
            console.log('✅ SFA App: Inicializado com persistência local e dados síncronos.');
        } catch (error) {
            console.error('❌ SFA App: Erro crítico ao inicializar.', error);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => ClinicApp.init());