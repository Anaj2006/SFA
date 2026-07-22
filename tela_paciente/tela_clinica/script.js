document.addEventListener('DOMContentLoaded', function () {

    // ==========================================
    // 0. DADOS PADRÃO (demo)
    // ==========================================
    const DEFAULT_PASSWORD = '1234'; // senha padrão para todos os usuários demo

    const defaultPatients = [
        {
            id: "sfa-1",
            nome: "Maria Clara Silva",
            email: "maria@email.com",
            cpf: "123.456.789-00",
            nascimento: "1995-08-12",
            telefone: "(71) 9 9999-1111",
            convenio: "Bradesco Saúde",
            especialidade: "Otorrinolaringologista",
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
            cpf: "987.654.321-11",
            nascimento: "1988-03-24",
            telefone: "(71) 9 8888-2222",
            convenio: "Particular",
            especialidade: "Clínico Geral",
            sala: "01",
            horario: "17:30",
            status: "em-atendimento",
            obs: "Retorno para avaliação de exames periódicos.",
            chegou: true
        },
        {
            id: "sfa-3",
            nome: "Maria Souza",
            email: "msouza@email.com",
            cpf: "456.789.123-22",
            nascimento: "1990-11-05",
            telefone: "(71) 9 7777-3333",
            convenio: "Unimed",
            especialidade: "Dermatologista",
            sala: "12",
            horario: "18:15",
            status: "aguardando",
            obs: "Acompanhamento de dermatite atópica.",
            chegou: false
        },
        {
            id: "sfa-4",
            nome: "Carlos Pereira",
            email: "carlos@email.com",
            cpf: "321.654.987-33",
            nascimento: "1975-06-30",
            telefone: "(71) 9 6666-4444",
            convenio: "SUS",
            especialidade: "Oftalmologista",
            sala: "07",
            horario: "16:00",
            status: "atendido",
            obs: "Renovação de óculos de grau.",
            chegou: true
        }
    ];

    // ==========================================
    // 1. BANCO DE DADOS (localStorage)
    // ==========================================
    class Database {
        static getPatients() {
            const data = localStorage.getItem('sfa_patients');
            if (!data) {
                localStorage.setItem('sfa_patients', JSON.stringify(defaultPatients));
                return defaultPatients;
            }
            return JSON.parse(data);
        }
        static setPatients(patients) {
            localStorage.setItem('sfa_patients', JSON.stringify(patients));
            window.dispatchEvent(new Event('sfa_db_update'));
        }
        static addPatient(patient) {
            const patients = this.getPatients();
            patients.push(patient);
            this.setPatients(patients);
        }
        static updatePatient(id, changes) {
            const patients = this.getPatients();
            const idx = patients.findIndex(p => p.id === id);
            if (idx !== -1) {
                patients[idx] = { ...patients[idx], ...changes };
                this.setPatients(patients);
            }
        }
        static getActivePatientId() { return localStorage.getItem('sfa_active_patient_id'); }
        static setActivePatientId(id) { localStorage.setItem('sfa_active_patient_id', id); }
        static logout() { localStorage.removeItem('sfa_active_patient_id'); }
    }

    // ==========================================
    // 2. REFERÊNCIAS DOM
    // ==========================================
    const loginShell    = document.getElementById('login-shell');
    const mainShell     = document.getElementById('main-shell');

    // Login steps
    const loginContainer     = document.getElementById('login-container');
    const loginPasswordContainer = document.getElementById('login-password-container');
    const registerContainer  = document.getElementById('register-container');

    const loginEmailForm     = document.getElementById('login-email-form');
    const loginPasswordForm  = document.getElementById('login-password-form');
    const registerForm       = document.getElementById('register-form');

    const emailInput         = document.getElementById('email-input');
    const passwordInput      = document.getElementById('password-input');
    const togglePasswordBtn  = document.getElementById('toggle-password');
    const eyeIcon            = document.getElementById('eye-icon');

    const userFirstName      = document.getElementById('user-first-name');
    const loginEmailDisplay  = document.getElementById('login-email-display');
    const userAvatarMini     = document.getElementById('user-avatar-mini');

    const goToRegisterBtn    = document.getElementById('go-to-register');
    const goToLoginBtn       = document.getElementById('go-to-login');
    const backToEmailBtn     = document.getElementById('back-to-email');
    const backFromRegisterBtn = document.getElementById('back-from-register');
    const forgotPasswordBtn  = document.getElementById('forgot-password');

    // Profile panel
    const profileBtn         = document.getElementById('profile-btn');
    const profilePanel       = document.getElementById('profile-panel');
    const profileOverlay     = document.getElementById('profile-overlay');
    const profilePanelClose  = document.getElementById('profile-panel-close');
    const btnLogout          = document.getElementById('btn-logout');

    const navAvatar          = document.getElementById('nav-avatar');
    const panelAvatar        = document.getElementById('panel-avatar');
    const panelName          = document.getElementById('panel-name');
    const panelEmail         = document.getElementById('panel-email');
    const panelPhone         = document.getElementById('panel-phone');
    const panelConvenio      = document.getElementById('panel-convenio');
    const panelCpf           = document.getElementById('panel-cpf');

    // Notif banner
    const notifBanner  = document.getElementById('notif-banner');
    const notifClose   = document.getElementById('notif-close');
    const notifTitle   = document.getElementById('notif-title');
    const notifSubtitle = document.getElementById('notif-subtitle');

    // Tabs
    const tabs     = document.querySelectorAll('.nav-tab');
    const contents = document.querySelectorAll('.tab-content');

    // Dashboard elements
    const greetingLabel   = document.getElementById('greeting-label');
    const greetingTitle   = document.getElementById('greeting-title');
    const apptBadge       = document.getElementById('appt-badge');
    const apptDate        = document.getElementById('appt-date');
    const apptSpecialty   = document.getElementById('appt-specialty');
    const apptRoom        = document.getElementById('appt-room');
    const apptTime        = document.getElementById('appt-time');
    const apptFooter      = document.getElementById('appt-footer');
    const btnChegada      = document.getElementById('btn-chegada');
    const waitTime        = document.getElementById('wait-time');
    const positionNumber  = document.getElementById('position-number');
    const queueCount      = document.getElementById('queue-count');
    const progressPercent = document.getElementById('progress-percent');
    const progressFill    = document.getElementById('progress-fill');
    const progressDetail  = document.getElementById('progress-detail');

    // Clinic
    const clinicStatusEl   = document.getElementById('clinic-status-text');
    const clinicOpenStatus = document.getElementById('clinic-open-status');

    // State
    let pendingEmail = '';
    let pendingPatient = null;
    let previousStatus = null;

    // ==========================================
    // 3. UTILITÁRIOS
    // ==========================================
    function getInitials(name) {
        return name.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
    }

    function formatDate(date) {
        const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
        const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
        return `Hoje, ${date.getDate()} ${months[date.getMonth()]}`;
    }

    function getClinicStatus() {
        const now = new Date();
        const day = now.getDay(); // 0=Dom, 6=Sab
        const h = now.getHours() + now.getMinutes() / 60;
        if (day === 0) return false;
        if (day === 6) return h >= 8 && h < 14;
        return h >= 7.5 && h < 20;
    }

    function showToast(message, type = 'info') {
        const existing = document.querySelector('.toast');
        if (existing) existing.remove();
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        const icons = { success: '✓', error: '✕', info: 'ℹ' };
        toast.innerHTML = `<span class="toast-icon">${icons[type] || 'ℹ'}</span>${message}`;
        document.body.appendChild(toast);
        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateX(-50%) translateY(0)';
        });
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(-50%) translateY(20px)';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    function setInputState(fieldId, feedbackId, state, message = '') {
        const field = document.getElementById(fieldId);
        const feedback = document.getElementById(feedbackId);
        if (!field) return;
        field.classList.remove('input-error', 'input-success');
        if (state === 'error') field.classList.add('input-error');
        if (state === 'success') field.classList.add('input-success');
        if (feedback) {
            feedback.textContent = message;
            feedback.className = `input-feedback ${state === 'error' ? 'feedback-error' : state === 'success' ? 'feedback-success' : ''}`;
        }
    }

    function clearInputState(fieldId, feedbackId) {
        setInputState(fieldId, feedbackId, '', '');
    }

    // ==========================================
    // 4. VALIDADORES
    // ==========================================
    function isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
    function isValidName(name) {
        const parts = name.trim().split(/\s+/);
        if (parts.length < 2) return false;
        return parts.every(p => p.length >= 2 && /^[A-Za-zÀ-ÖØ-öø-ÿ'-]+$/.test(p));
    }
    function isValidPhone(phone) { const d = phone.replace(/\D/g, ''); return d.length === 10 || d.length === 11; }
    function isValidCPF(cpf) {
        cpf = cpf.replace(/\D/g, '');
        if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
        let s = 0;
        for (let i = 0; i < 9; i++) s += +cpf[i] * (10 - i);
        let r = 11 - (s % 11); if (r >= 10) r = 0;
        if (r !== +cpf[9]) return false;
        s = 0;
        for (let i = 0; i < 10; i++) s += +cpf[i] * (11 - i);
        r = 11 - (s % 11); if (r >= 10) r = 0;
        return r === +cpf[10];
    }

    function getPasswordStrength(pwd) {
        let score = 0;
        if (pwd.length >= 6) score++;
        if (pwd.length >= 10) score++;
        if (/[A-Z]/.test(pwd)) score++;
        if (/[0-9]/.test(pwd)) score++;
        if (/[^A-Za-z0-9]/.test(pwd)) score++;
        return score;
    }

    // ==========================================
    // 5. MÁSCARAS
    // ==========================================
    const regCpf = document.getElementById('reg-cpf');
    if (regCpf) {
        regCpf.addEventListener('input', function () {
            let v = this.value.replace(/\D/g, '').slice(0, 11);
            if (v.length > 9) v = v.replace(/^(\d{3})(\d{3})(\d{3})(\d{1,2})$/, '$1.$2.$3-$4');
            else if (v.length > 6) v = v.replace(/^(\d{3})(\d{3})(\d{1,3})$/, '$1.$2.$3');
            else if (v.length > 3) v = v.replace(/^(\d{3})(\d{1,3})$/, '$1.$2');
            this.value = v;
        });
    }

    const regPhone = document.getElementById('reg-phone');
    if (regPhone) {
        regPhone.addEventListener('input', function () {
            let v = this.value.replace(/\D/g, '').slice(0, 11);
            if (v.length > 10) v = v.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
            else if (v.length > 6) v = v.replace(/^(\d{2})(\d{4})(\d{0,4})$/, '($1) $2-$3');
            else if (v.length > 2) v = v.replace(/^(\d{2})(\d{0,4})$/, '($1) $2');
            else if (v.length > 0) v = '(' + v;
            this.value = v;
        });
    }

    const regPassword = document.getElementById('reg-password');
    const strengthFill = document.getElementById('strength-fill');
    const strengthLabel = document.getElementById('strength-label');
    if (regPassword) {
        regPassword.addEventListener('input', function () {
            const score = getPasswordStrength(this.value);
            const labels = ['', 'Muito fraca', 'Fraca', 'Razoável', 'Boa', 'Forte'];
            const colors = ['', '#ef4444', '#f59e0b', '#f59e0b', '#10b981', '#6c63ff'];
            if (strengthFill) { strengthFill.style.width = (score * 20) + '%'; strengthFill.style.background = colors[score] || '#e5e7eb'; }
            if (strengthLabel) { strengthLabel.textContent = labels[score] || ''; strengthLabel.style.color = colors[score] || '#9ca3af'; }
        });
    }

    // ==========================================
    // 6. FLUXO DE LOGIN
    // ==========================================
    function showContainer(id) {
        [loginContainer, loginPasswordContainer, registerContainer].forEach(c => {
            if (c) c.classList.add('hidden');
        });
        const target = document.getElementById(id);
        if (target) {
            target.classList.remove('hidden');
            target.style.animation = 'fadeSlideIn 0.35s cubic-bezier(0.16,1,0.3,1) both';
        }
    }

    // Step 1 — e-mail
    if (loginEmailForm) {
        loginEmailForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const val = emailInput.value.trim().toLowerCase();
            if (!isValidEmail(val)) {
                setInputState('email-field', 'email-feedback', 'error', 'E-mail inválido.');
                return;
            }
            const patients = Database.getPatients();
            const found = patients.find(p => p.email && p.email.toLowerCase() === val);
            if (!found) {
                setInputState('email-field', 'email-feedback', 'error', 'E-mail não cadastrado. Crie uma conta.');
                return;
            }
            clearInputState('email-field', 'email-feedback');
            pendingEmail = val;
            pendingPatient = found;

            // Preenche step 2
            const firstName = found.nome.split(' ')[0];
            if (userFirstName) userFirstName.textContent = firstName;
            if (loginEmailDisplay) loginEmailDisplay.textContent = val;
            if (userAvatarMini) userAvatarMini.textContent = getInitials(found.nome);
            showContainer('login-password-container');
            setTimeout(() => { if (passwordInput) passwordInput.focus(); }, 350);
        });
    }

    // Step 2 — senha
    if (loginPasswordForm) {
        loginPasswordForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const pwd = passwordInput.value;
            if (!pwd) {
                setInputState('password-field', 'password-feedback', 'error', 'Informe sua senha.');
                return;
            }
            // Demo: qualquer senha serve (ou compara com campo salvo se existir)
            const storedPwd = pendingPatient.senha || DEFAULT_PASSWORD;
            if (pwd !== storedPwd) {
                setInputState('password-field', 'password-feedback', 'error', 'Senha incorreta. Tente novamente.');
                passwordInput.value = '';
                passwordInput.focus();
                return;
            }
            clearInputState('password-field', 'password-feedback');
            Database.setActivePatientId(pendingPatient.id);
            showToast(`Bem-vindo de volta, ${pendingPatient.nome.split(' ')[0]}!`, 'success');
            goToDashboard();
        });
    }

    // Toggle senha
    if (togglePasswordBtn) {
        togglePasswordBtn.addEventListener('click', function () {
            const isText = passwordInput.type === 'text';
            passwordInput.type = isText ? 'password' : 'text';
            eyeIcon.innerHTML = isText
                ? '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'
                : '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>';
        });
    }

    // Esqueci a senha
    if (forgotPasswordBtn) {
        forgotPasswordBtn.addEventListener('click', function (e) {
            e.preventDefault();
            showToast(`Sua senha padrão de demonstração é: ${DEFAULT_PASSWORD}`, 'info');
        });
    }

    // Navegar entre containers
    if (goToRegisterBtn) goToRegisterBtn.addEventListener('click', e => { e.preventDefault(); showContainer('register-container'); });
    if (goToLoginBtn) goToLoginBtn.addEventListener('click', e => { e.preventDefault(); showContainer('login-container'); });
    if (backToEmailBtn) backToEmailBtn.addEventListener('click', () => { showContainer('login-container'); passwordInput.value = ''; });
    if (backFromRegisterBtn) backFromRegisterBtn.addEventListener('click', () => showContainer('login-container'));

    // ==========================================
    // 7. CADASTRO
    // ==========================================
    if (registerForm) {
        registerForm.addEventListener('submit', function (e) {
            e.preventDefault();
            let valid = true;

            const nameVal  = document.getElementById('reg-name').value.trim();
            const emailVal = document.getElementById('reg-email').value.trim().toLowerCase();
            const phoneVal = document.getElementById('reg-phone').value.trim();
            const cpfVal   = document.getElementById('reg-cpf').value.trim();
            const pwdVal   = document.getElementById('reg-password').value;

            // Validações individuais com feedback visual
            if (!isValidName(nameVal)) {
                setInputState('reg-name', 'reg-name-feedback', 'error', 'Digite nome e sobrenome.');
                valid = false;
            } else clearInputState('reg-name', 'reg-name-feedback');

            if (!isValidEmail(emailVal)) {
                setInputState('reg-email', 'reg-email-feedback', 'error', 'E-mail inválido.');
                valid = false;
            } else clearInputState('reg-email', 'reg-email-feedback');

            if (!isValidPhone(phoneVal)) {
                setInputState('reg-phone', 'reg-phone-feedback', 'error', 'Telefone inválido.');
                valid = false;
            } else clearInputState('reg-phone', 'reg-phone-feedback');

            if (!isValidCPF(cpfVal)) {
                setInputState('reg-cpf', 'reg-cpf-feedback', 'error', 'CPF inválido.');
                valid = false;
            } else clearInputState('reg-cpf', 'reg-cpf-feedback');

            if (!pwdVal || pwdVal.length < 4) {
                setInputState('reg-password', 'reg-password-feedback', 'error', 'Senha precisa ter no mínimo 4 caracteres.');
                valid = false;
            } else clearInputState('reg-password', 'reg-password-feedback');

            if (!valid) return;

            const patients = Database.getPatients();
            const cleanCpf = cpfVal.replace(/\D/g, '');
            if (patients.some(p => p.cpf && p.cpf.replace(/\D/g, '') === cleanCpf)) {
                setInputState('reg-cpf', 'reg-cpf-feedback', 'error', 'CPF já cadastrado. Faça login.');
                return;
            }
            if (patients.some(p => p.email && p.email.toLowerCase() === emailVal)) {
                setInputState('reg-email', 'reg-email-feedback', 'error', 'E-mail já cadastrado. Faça login.');
                return;
            }

            const specialties = ['Clínico Geral', 'Cardiologista', 'Dermatologista', 'Oftalmologista'];
            const chosenSpecialty = specialties[Math.floor(Math.random() * specialties.length)];
            const chosenRoom = Math.floor(Math.random() * 12 + 1).toString().padStart(2, '0');
            const now = new Date(); now.setMinutes(now.getMinutes() + 20);
            const chosenTime = now.toTimeString().slice(0, 5);

            const newPatient = {
                id: 'sfa-' + Date.now(),
                nome: nameVal, email: emailVal, cpf: cpfVal,
                nascimento: '', telefone: phoneVal,
                convenio: 'Particular', especialidade: chosenSpecialty,
                sala: chosenRoom, horario: chosenTime,
                status: 'aguardando', senha: pwdVal,
                obs: 'Cadastro via Portal de Autoatendimento.',
                chegou: false
            };

            Database.addPatient(newPatient);
            Database.setActivePatientId(newPatient.id);
            showToast(`Cadastro realizado! Bem-vindo, ${nameVal.split(' ')[0]}!`, 'success');
            registerForm.reset();
            goToDashboard();
        });
    }

    // Login social (usa Maria Clara por padrão)
    [document.getElementById('btn-google'), document.getElementById('btn-apple'), document.getElementById('btn-phone')].forEach(btn => {
        if (!btn) return;
        btn.addEventListener('click', function () {
            const p = Database.getPatients().find(x => x.id === 'sfa-1') || Database.getPatients()[0];
            if (p) {
                Database.setActivePatientId(p.id);
                btn.style.transform = 'scale(0.97)';
                setTimeout(() => {
                    btn.style.transform = '';
                    showToast(`Acessando como ${p.nome.split(' ')[0]}...`, 'success');
                    goToDashboard();
                }, 150);
            }
        });
    });

    // ==========================================
    // 8. NAVEGAÇÃO PARA DASHBOARD
    // ==========================================
    function goToDashboard() {
        loginShell.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => {
            loginShell.classList.add('hidden');
            mainShell.classList.remove('hidden');
            mainShell.style.animation = 'fadeSlideIn 0.4s cubic-bezier(0.16,1,0.3,1) forwards';
            renderPatientDashboard();
            updateClinicStatus();
        }, 300);
    }

    // ==========================================
    // 9. PAINEL DE PERFIL
    // ==========================================
    function openProfilePanel(patient) {
        if (!patient) return;
        const init = getInitials(patient.nome);
        if (panelAvatar) panelAvatar.textContent = init;
        if (panelName)  panelName.textContent  = patient.nome;
        if (panelEmail) panelEmail.textContent  = patient.email || '—';
        if (panelPhone) panelPhone.textContent  = patient.telefone || '—';
        if (panelConvenio) panelConvenio.textContent = patient.convenio || '—';
        if (panelCpf) panelCpf.textContent = patient.cpf || '—';

        profilePanel.classList.remove('hidden');
        profileOverlay.classList.remove('hidden');
        requestAnimationFrame(() => {
            profilePanel.classList.add('panel-open');
            profileOverlay.classList.add('overlay-visible');
        });
    }

    function closeProfilePanel() {
        profilePanel.classList.remove('panel-open');
        profileOverlay.classList.remove('overlay-visible');
        setTimeout(() => {
            profilePanel.classList.add('hidden');
            profileOverlay.classList.add('hidden');
        }, 300);
    }

    if (profileBtn) {
        profileBtn.addEventListener('click', () => {
            const id = Database.getActivePatientId();
            const p = Database.getPatients().find(x => x.id === id);
            openProfilePanel(p);
        });
    }
    if (profilePanelClose) profilePanelClose.addEventListener('click', closeProfilePanel);
    if (profileOverlay) profileOverlay.addEventListener('click', closeProfilePanel);

    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            closeProfilePanel();
            setTimeout(() => {
                Database.logout();
                window.location.href = '../tela_cadastro/cadastro.html';
            }, 350);
        });
    }

    // ==========================================
    // 10. BOTÃO AVISAR CHEGADA
    // ==========================================
    if (btnChegada) {
        btnChegada.addEventListener('click', function () {
            const id = Database.getActivePatientId();
            if (!id) return;
            const patients = Database.getPatients();
            const p = patients.find(x => x.id === id);
            if (!p || p.chegou) return;

            Database.updatePatient(id, { chegou: true });
            btnChegada.disabled = true;
            btnChegada.classList.add('chegada-confirmed');
            btnChegada.innerHTML = `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                Chegada Confirmada!
            `;
            showToast('✅ Recepção notificada! Aguarde ser chamado.', 'success');
        });
    }

    // ==========================================
    // 11. BANNER DE NOTIFICAÇÃO
    // ==========================================
    function showNotifBanner(title, subtitle) {
        if (!notifBanner) return;
        if (notifTitle) notifTitle.textContent = title;
        if (notifSubtitle) notifSubtitle.textContent = subtitle;
        notifBanner.classList.remove('hidden');
        requestAnimationFrame(() => notifBanner.classList.add('banner-visible'));
        // Vibrar se suportado
        if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    }

    function hideNotifBanner() {
        notifBanner.classList.remove('banner-visible');
        setTimeout(() => notifBanner.classList.add('hidden'), 400);
    }

    if (notifClose) notifClose.addEventListener('click', hideNotifBanner);

    // ==========================================
    // 12. RENDERIZAÇÃO DO DASHBOARD
    // ==========================================
    function renderPatientDashboard() {
        const activeId = Database.getActivePatientId();
        if (!activeId) return;

        const patients = Database.getPatients();
        const p = patients.find(x => x.id === activeId);

        if (!p) { Database.logout(); location.reload(); return; }

        // Detecta mudança de status para notificar
        if (previousStatus && previousStatus !== p.status) {
            if (p.status === 'em-atendimento') {
                showNotifBanner('🔔 Sua vez chegou!', `Dirija-se à Sala ${p.sala} para atendimento.`);
            } else if (p.status === 'atendido') {
                showNotifBanner('✅ Atendimento concluído!', 'Obrigado pela visita. Até a próxima!');
            }
        }
        previousStatus = p.status;

        // Avatar no nav
        if (navAvatar) navAvatar.textContent = getInitials(p.nome);

        // Saudação
        const hour = new Date().getHours();
        const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';
        if (greetingLabel) greetingLabel.textContent = `${greeting}, ${p.nome.split(' ')[0]} 👋`;
        if (greetingTitle) {
            greetingTitle.innerHTML = p.status === 'em-atendimento'
                ? 'Sua consulta <span class="text-gradient">Iniciou!</span>'
                : p.status === 'atendido'
                ? 'Consulta <span class="text-gradient">Concluída</span>'
                : 'Sua consulta de hoje';
        }

        // Data atual
        if (apptDate) apptDate.textContent = formatDate(new Date());

        // Dados da consulta
        if (apptSpecialty) apptSpecialty.textContent = p.especialidade;
        if (apptRoom) apptRoom.textContent = `Sala ${p.sala}`;
        if (apptTime) apptTime.textContent = p.horario;

        // Badge de status
        if (apptBadge) {
            const statusMap = {
                'aguardando': { text: 'Agendada', cls: '' },
                'em-atendimento': { text: 'Em Atendimento', cls: 'priority' },
                'atendido': { text: 'Concluída', cls: 'success' }
            };
            const s = statusMap[p.status] || statusMap['aguardando'];
            apptBadge.className = `appointment-badge ${s.cls}`;
            apptBadge.innerHTML = `<span class="badge-dot"></span>${s.text}`;
        }

        // Botão de chegada
        if (btnChegada) {
            if (p.chegou || p.status !== 'aguardando') {
                btnChegada.disabled = true;
                if (p.chegou) {
                    btnChegada.classList.add('chegada-confirmed');
                    btnChegada.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>Chegada Confirmada!`;
                }
            } else {
                btnChegada.disabled = false;
                btnChegada.classList.remove('chegada-confirmed');
                btnChegada.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>Avisar que Cheguei`;
            }
            // Ocultar footer se já foi atendido
            if (apptFooter) apptFooter.style.display = p.status === 'atendido' ? 'none' : '';
        }

        // Métricas
        const waiting = patients.filter(x => x.status === 'aguardando').sort((a, b) => a.horario.localeCompare(b.horario));
        const myIndex = waiting.findIndex(x => x.id === p.id);
        const myPos = myIndex + 1;
        const estWait = myPos > 0 ? myPos * 10 : 0;

        if (waitTime) {
            if (p.status === 'em-atendimento') waitTime.innerHTML = `<span style="font-size:18px">Agora</span>`;
            else if (p.status === 'atendido') waitTime.innerHTML = `<span style="font-size:16px">Pronto</span>`;
            else waitTime.innerHTML = `${estWait}<small>min</small>`;
        }
        if (positionNumber) {
            if (p.status === 'em-atendimento') positionNumber.innerHTML = `<span style="font-size:16px">Ativo</span>`;
            else if (p.status === 'atendido') positionNumber.innerHTML = `<span style="font-size:16px">✓</span>`;
            else positionNumber.textContent = myPos > 0 ? myPos : '—';
        }
        if (queueCount) queueCount.textContent = waiting.length;

        // Progresso
        const total = patients.length;
        const attended = patients.filter(x => x.status === 'atendido').length;
        const pct = total > 0 ? Math.round((attended / total) * 100) : 0;
        if (progressPercent) progressPercent.textContent = `${pct}%`;
        if (progressFill) progressFill.style.width = `${pct}%`;
        if (progressDetail) progressDetail.textContent = `${attended} de ${total} pacientes já foram atendidos hoje`;
    }

    // ==========================================
    // 13. STATUS DA CLÍNICA (Dinâmico)
    // ==========================================
    function updateClinicStatus() {
        if (!clinicStatusEl || !clinicOpenStatus) return;
        const isOpen = getClinicStatus();
        const dot = clinicOpenStatus.querySelector('.status-dot');
        if (isOpen) {
            clinicStatusEl.textContent = 'Aberta agora';
            if (dot) { dot.classList.remove('closed'); dot.classList.add('open'); }
            clinicOpenStatus.style.background = 'var(--green-light)';
            clinicOpenStatus.style.color = 'var(--green)';
        } else {
            clinicStatusEl.textContent = 'Fechada no momento';
            if (dot) { dot.classList.remove('open'); dot.classList.add('closed'); }
            clinicOpenStatus.style.background = 'var(--red-light)';
            clinicOpenStatus.style.color = 'var(--red)';
        }

        // Destaca o dia da semana atual
        const dayOfWeek = new Date().getDay();
        const allRows = document.querySelectorAll('.hours-row');
        allRows.forEach(r => r.classList.remove('today'));
        if (dayOfWeek >= 1 && dayOfWeek <= 5) {
            document.getElementById('hours-seg-sex')?.classList.add('today');
        } else if (dayOfWeek === 6) {
            document.getElementById('hours-sab')?.classList.add('today');
        } else {
            document.getElementById('hours-dom')?.classList.add('today');
        }
    }

    // ==========================================
    // 14. TABS
    // ==========================================
    tabs.forEach(tab => {
        tab.addEventListener('click', function () {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            contents.forEach(c => c.classList.remove('active'));
            const target = document.getElementById('content-' + tab.dataset.tab);
            if (target) target.classList.add('active');
            if (tab.dataset.tab === 'clinica') updateClinicStatus();
        });
    });

    // Efeito ripple nos contatos
    document.querySelectorAll('.contact-item').forEach(item => {
        item.addEventListener('click', function (e) {
            const ripple = document.createElement('span');
            ripple.style.cssText = 'position:absolute;border-radius:50%;background:rgba(108,99,255,0.15);width:100px;height:100px;pointer-events:none;transform:scale(0);animation:ripple 0.6s ease-out forwards;';
            const rect = this.getBoundingClientRect();
            ripple.style.left = (e.clientX - rect.left - 50) + 'px';
            ripple.style.top = (e.clientY - rect.top - 50) + 'px';
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        });
    });

    // Injeção de animações extras
    const styleEl = document.createElement('style');
    styleEl.textContent = `
        @keyframes ripple { to { transform: scale(4); opacity: 0; } }
        @keyframes fadeOut { from { opacity:1 } to { opacity:0 } }
        @keyframes slideDown { from { transform:translateY(-100%); opacity:0 } to { transform:translateY(0); opacity:1 } }
    `;
    document.head.appendChild(styleEl);

    // ==========================================
    // 15. SINCRONIZAÇÃO EM TEMPO REAL
    // ==========================================
    window.addEventListener('sfa_db_update', renderPatientDashboard);
    window.addEventListener('storage', e => {
        if (e.key === 'sfa_patients') renderPatientDashboard();
    });

    // ==========================================
    // 16. INICIALIZAÇÃO
    // ==========================================
    function checkActiveSession() {
        const activeId = Database.getActivePatientId();
        if (!activeId) {
            window.location.href = '../tela_cadastro/cadastro.html';
            return;
        }
        mainShell.classList.remove('hidden');
        renderPatientDashboard();
        updateClinicStatus();
    }

    checkActiveSession();
});
