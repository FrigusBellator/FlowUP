const HABITOS_KEY = 'habitos_';
const TRANSACOES_KEY = 'transacoes_';
const STORAGE_SETTINGS = 'app_settings_';

let usuarioAtual = null;
let habitos = [];
let transacoes = [];
let currentTab = 'habitos';
let graficoGastos = null;
let graficoEvolucao = null;
let graficoComparacao = null;

const dicasPorPerfil = {
    conservador: [
        'Mantenha 3-6 meses de gastos em poupança como fundo de emergência',
        'Considere investir em Tesouro Direto com títulos de longo prazo',
        'CDB com liquidez diária oferece segurança e rentabilidade',
        'Revise seus gastos mensais para cortar gastos desnecessários',
        'Fundo DI é uma boa opção com risco muito baixo'
    ],
    moderado: [
        'Estabeleça uma carteira 60% renda fixa, 40% renda variável',
        'Invista em fundos multimercado para diversificação automática',
        'Ações Blue Chips como Itaú, Vale e Petrobras são boas para começar',
        'Acompanhe a rentabilidade de seus investimentos mensalmente',
        'Reserve 20-30% do seu salário para investimentos'
    ],
    agressivo: [
        'Tenha sempre fundo de emergência em renda fixa (3-6 meses)',
        'Estude análise técnica antes de operar com cripto',
        'Diversifique entre Small Caps, Cripto e Opções',
        'Revise sua carteira semanalmente',
        'Não coloque mais de 5-10% em um único ativo especulativo'
    ]
};

function verificarAutenticacao() {
    const usuario = JSON.parse(localStorage.getItem('usuario_atual'));
    if (!usuario) {
        window.location.href = 'index.html';
        return false;
    }
    usuarioAtual = usuario;
    return true;
}

function carregarDados() {
    const userId = usuarioAtual.id;
    habitos = JSON.parse(localStorage.getItem(HABITOS_KEY + userId)) || [];
    transacoes = JSON.parse(localStorage.getItem(TRANSACOES_KEY + userId)) || [];
}

function salvarHabitos() {
    localStorage.setItem(HABITOS_KEY + usuarioAtual.id, JSON.stringify(habitos));
    atualizarDashboard();
}

function salvarTransacoes() {
    localStorage.setItem(TRANSACOES_KEY + usuarioAtual.id, JSON.stringify(transacoes));
    atualizarDashboard();
}

function gerarId() {
    return Math.random().toString(36).substr(2, 9);
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('app_theme_' + usuarioAtual.id, isDark ? 'dark' : 'light');

    const btn = document.getElementById('themeToggle');
    if (isDark) {
        btn.innerHTML = '<i class="bi bi-sun-fill"></i>';
    } else {
        btn.innerHTML = '<i class="bi bi-moon"></i>';
    }
}

function carregarTema() {
    const tema = localStorage.getItem('app_theme_' + usuarioAtual.id);
    if (tema === 'dark') {
        document.body.classList.add('dark-mode');
        const btn = document.getElementById('themeToggle');
        btn.innerHTML = '<i class="bi bi-sun-fill"></i>';
    }
}

function switchTab(tab) {
    currentTab = tab;

    document.querySelectorAll('[id$="Tab"]').forEach(el => {
        el.classList.add('d-none');
    });

    document.getElementById(tab + 'Tab').classList.remove('d-none');

    document.querySelectorAll('.list-group-item, .nav-link').forEach(el => {
        el.classList.remove('active');
    });

    if (tab === 'habitos') {
        renderHabitos();
    } else if (tab === 'financas') {
        renderFinancas();
    } else if (tab === 'relatorios') {
        renderRelatorios();
    } else if (tab === 'configuracoes') {
        renderConfiguracoes();
    }
}

function addHabito(event) {
    event.preventDefault();

    const titulo = document.getElementById('tituloHabito').value;
    const categoria = document.getElementById('categoriaHabito').value;
    const duracao = parseInt(document.getElementById('duracaoHabito').value);

    if (!titulo || !categoria || !duracao) {
        alert('Preencha todos os campos!');
        return;
    }

    habitos.push({
        id: gerarId(),
        titulo: titulo,
        categoria: categoria,
        diasTotais: duracao,
        diasFeitos: 0,
        status: 'ativa',
        dataCriacao: new Date().toISOString()
    });

    salvarHabitos();

    document.getElementById('tituloHabito').value = '';
    document.getElementById('categoriaHabito').value = '';
    document.getElementById('duracaoHabito').value = '';

    const modal = bootstrap.Modal.getInstance(document.getElementById('addHabitoModal'));
    modal.hide();
}

function marcarHabitoHoje(id) {
    const habito = habitos.find(h => h.id === id);
    if (habito && habito.status === 'ativa') {
        habito.diasFeitos = Math.min(habito.diasFeitos + 1, habito.diasTotais);

        if (habito.diasFeitos === habito.diasTotais) {
            habito.status = 'concluida';
        }

        salvarHabitos();
    }
}

function removerHabito(id) {
    if (confirm('Tem certeza que quer remover este hábito?')) {
        habitos = habitos.filter(h => h.id !== id);
        salvarHabitos();
    }
}

function filterHabitos() {
    renderHabitos();
}

function renderHabitos() {
    const filter = document.querySelector('input[name="filterHabito"]:checked')?.value || 'todos';

    let habitosFiltrados = habitos;
    if (filter === 'ativos') {
        habitosFiltrados = habitos.filter(h => h.status === 'ativa');
    } else if (filter === 'concluidos') {
        habitosFiltrados = habitos.filter(h => h.status === 'concluida');
    }

    const container = document.getElementById('habitosList');
    container.innerHTML = '';

    if (habitosFiltrados.length === 0) {
        container.innerHTML = '<p class="text-muted text-center py-4">Nenhum hábito encontrado</p>';
        return;
    }

    habitosFiltrados.forEach(habito => {
        const progresso = Math.round((habito.diasFeitos / habito.diasTotais) * 100);
        const cor = habito.status === 'concluida' ? 'success' : 'info';

        const card = document.createElement('div');
        card.className = 'mb-3 p-3 border rounded';
        card.innerHTML = `
            <div class="d-flex justify-content-between align-items-start mb-2">
                <div>
                    <h6 class="mb-1 fw-bold">${habito.titulo}</h6>
                    <small class="text-muted">${habito.categoria}</small>
                </div>
                <span class="badge bg-${cor}">${progresso}%</span>
            </div>
            <div class="progress mb-2">
                <div class="progress-bar bg-${cor}" style="width: ${progresso}%"></div>
            </div>
            <div class="d-flex gap-2">
                <button class="btn btn-sm btn-success flex-grow-1" onclick="marcarHabitoHoje('${habito.id}')">
                    <i class="bi bi-check-circle me-1"></i>Fiz Hoje
                </button>
                <button class="btn btn-sm btn-danger" onclick="removerHabito('${habito.id}')">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        `;
        container.appendChild(card);
    });

    atualizarEstatisticasHabitos();
}

function atualizarEstatisticasHabitos() {
    document.getElementById('totalHabitos').textContent = habitos.length;
    document.getElementById('habitosAtivos').textContent = habitos.filter(h => h.status === 'ativa').length;
    document.getElementById('habitosConcluidos').textContent = habitos.filter(h => h.status === 'concluida').length;

    let mediaProgresso = 0;
    if (habitos.length > 0) {
        mediaProgresso = Math.round(
            habitos.reduce((sum, h) => sum + (h.diasFeitos / h.diasTotais), 0) / habitos.length * 100
        );
    }
    document.getElementById('progressoMedio').textContent = mediaProgresso + '%';
}