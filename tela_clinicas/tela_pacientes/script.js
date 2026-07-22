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

        this.initPatientFilters();
        this.initModals();
        this.initFormSubmit();
        this.initSearch();
        this.initSettings();
        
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

    // Inicialização da Barra de Busca de Pacientes
    initSearch() {
        const searchInput = document.getElementById('search-input');
        searchInput?.addEventListener('input', (e) => {
            this.searchQuery = e.target.value.toLowerCase().trim();
            this.renderPatientsList();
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

    // Inicialização dos Filtros por Status (Chips)
    initPatientFilters() {
        const chips = document.querySelectorAll('.chip');
        chips.forEach(chip => {
            chip.addEventListener('click', (e) => {
                chips.forEach(c => c.classList.remove('active'));
                e.currentTarget.classList.add('active');
                
                this.activeFilter = e.currentTarget.dataset.filter;
                this.renderPatientsList();
            });
        });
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

    // Atualiza todas as listagens da UI
    refreshAll() {
        this.renderPatientsList();
        this.applyRippleEffect();
    }

    // Inicialização do Formulário de Cadastro (Novo Paciente)
    initFormSubmit() {
        const form = document.getElementById('patient-form');
        form?.addEventListener('submit', (e) => {
            e.preventDefault();

            const nome = document.getElementById('input-nome').value.trim();
            const email = document.getElementById('input-email').value.trim().toLowerCase();
            const senha = document.getElementById('input-senha').value;
            const cpf = document.getElementById('input-cpf').value.trim() || "Não Informado";
            const nascimento = document.getElementById('input-nascimento').value || "Não Informada";
            const telefone = document.getElementById('input-telefone').value.trim() || "Não Informado";
            const convenio = document.getElementById('input-convenio').value || "Particular";
            const especialidade = document.getElementById('input-especialidade').value;
            const sala = document.getElementById('input-sala').value.trim() || "01";
            const horario = document.getElementById('input-horario').value;
            const obs = document.getElementById('input-obs').value.trim() || "Nenhuma observação.";

            if (!nome || !email || !senha || !especialidade || !horario) {
                this.showToast('Por favor, preencha todos os campos obrigatórios!');
                return;
            }

            const newPatient = {
                id: 'sfa-' + Date.now(),
                nome,
                email,
                senha,
                cpf,
                nascimento,
                telefone,
                convenio,
                especialidade,
                sala,
                horario,
                status: 'aguardando',
                chegou: false,
                obs
            };

            // Adiciona no Banco de Dados
            Database.addPatient(newPatient);

            this.showToast(`Paciente ${nome} cadastrado na fila com sucesso!`);
            form.reset();
            
            // Fecha o modal de cadastro
            const newPatientModal = document.getElementById('modal-overlay');
            if (newPatientModal) {
                newPatientModal.style.opacity = '0';
                setTimeout(() => newPatientModal.style.display = 'none', 300);
            }

            this.refreshAll();
        });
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