// Garante que os dados existam no escopo global
window.wizardData = {
    nome: '',
    objetivos: [],
    perfil: ''
};

window.currentWizardStep = 1;

// Torna a função globalmente acessível anexando ao objeto window
window.wizardNext = function(step) {
    console.log("Clicou em Próximo. Passo atual recebido:", step);
    
    // Garante que é número
    const stepNum = parseInt(step);

    if (validateStep(stepNum)) {
        window.currentWizardStep = stepNum + 1;
        showWizardStep(window.currentWizardStep);
    } else {
        console.log("Validação falhou para o passo:", stepNum);
    }
};

window.wizardPrev = function() {
    if (window.currentWizardStep > 1) {
        window.currentWizardStep--;
        showWizardStep(window.currentWizardStep);
    }
};

function validateStep(step) {
    // Passo 1: Nome
    if (step === 1) {
        const inputNome = document.getElementById('fullName');
        
        if (!inputNome) {
            alert('Erro técnico: Campo de nome (id="fullName") não encontrado no HTML.');
            return false;
        }

        const nome = inputNome.value.trim();
        
        if (!nome) {
            alert('Por favor, preencha o campo de nome antes de continuar.');
            inputNome.focus(); // Foca no campo para ajudar o usuário
            return false;
        }

        console.log("Nome validado:", nome);
        window.wizardData.nome = nome;
        return true;
    }

    // Passo 2: Objetivos
    if (step === 2) {
        const selecionados = document.querySelectorAll('.objective-card.selected');
        if (selecionados.length === 0) {
            alert('Selecione pelo menos um objetivo!');
            return false;
        }
        
        window.wizardData.objetivos = Array.from(selecionados).map(el => el.dataset.value);
        return true;
    }

    // Passo 3: Perfil
    if (step === 3) {
        const selecionado = document.querySelector('.investor-card.selected');
        if (!selecionado) {
            alert('Selecione seu perfil de investidor!');
            return false;
        }
        window.wizardData.perfil = selecionado.dataset.value;
        updateSummary();
        return true;
    }

    return true;
}

function showWizardStep(step) {
    console.log("Mudando para o passo:", step);

    // Remove classe active de todos
    const steps = document.querySelectorAll('.wizard-step');
    steps.forEach(s => s.classList.remove('active'));

    // Adiciona no atual
    const nextStepEl = document.getElementById(`step${step}`);
    if (nextStepEl) {
        nextStepEl.classList.add('active');
    } else {
        alert(`Erro técnico: A div do passo ${step} (id="step${step}") não existe no HTML.`);
        return;
    }

    // Atualiza barra
    const progressBar = document.getElementById('progressBar');
    const currentStepSpan = document.getElementById('currentStep');
    
    if(progressBar) progressBar.style.width = (step / 4) * 100 + '%';
    if(currentStepSpan) currentStepSpan.textContent = step;
}

function updateSummary() {
    document.getElementById('summaryName').textContent = window.wizardData.nome;

    const labelsObj = {
        'controlar': 'Controlar Gastos',
        'economizar': 'Economizar',
        'investir': 'Investir',
        'habitos': 'Hábitos',
        'combinar': 'Combinar Tudo'
    };

    const objTexto = window.wizardData.objetivos.map(o => labelsObj[o] || o).join(', ');
    document.getElementById('summaryObjectives').textContent = objTexto;

    const labelsPerfil = {
        'conservador': 'Conservador',
        'moderado': 'Moderado',
        'agressivo': 'Agressivo'
    };
    document.getElementById('summaryProfile').textContent = labelsPerfil[window.wizardData.perfil] || window.wizardData.perfil;
}

window.wizardFinish = function() {
    try {
        const usuarioAtual = JSON.parse(localStorage.getItem('usuario_atual'));
        if (!usuarioAtual) throw new Error("Usuário não logado");

        const usuarios = JSON.parse(localStorage.getItem('usuarios_app') || '[]');
        const index = usuarios.findIndex(u => u.id === usuarioAtual.id);

        const perfilData = {
            objetivos: window.wizardData.objetivos,
            tipoInvestidor: window.wizardData.perfil,
            dataCriacao: new Date().toISOString()
        };

        // Atualiza no array geral
        if (index !== -1) {
            usuarios[index].primeiroAcesso = false;
            usuarios[index].nome = window.wizardData.nome;
            usuarios[index].perfil = perfilData;
            localStorage.setItem('usuarios_app', JSON.stringify(usuarios));
        }

        // Atualiza sessão atual
        usuarioAtual.primeiroAcesso = false;
        usuarioAtual.nome = window.wizardData.nome;
        usuarioAtual.perfil = perfilData;
        localStorage.setItem('usuario_atual', JSON.stringify(usuarioAtual));

        window.location.href = 'dashboard.html';

    } catch (e) {
        console.error(e);
        alert('Erro ao salvar dados. Faça login novamente.');
        window.location.href = 'index.html';
    }
};

// Inicialização dos eventos de clique nos cards
document.addEventListener('DOMContentLoaded', () => {
    console.log("Wizard carregado com sucesso.");

    // Cards de Objetivos
    document.querySelectorAll('.objective-card').forEach(card => {
        card.onclick = function() {
            this.classList.toggle('selected');
        };
    });

    // Cards de Investidor
    document.querySelectorAll('.investor-card').forEach(card => {
        card.onclick = function() {
            document.querySelectorAll('.investor-card').forEach(c => c.classList.remove('selected'));
            this.classList.add('selected');
        };
    });
});