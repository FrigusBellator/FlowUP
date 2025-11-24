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
let graficoProjecao = null;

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

function getSettings() {
    return JSON.parse(localStorage.getItem(STORAGE_SETTINGS + usuarioAtual.id) || '{}');
}

function saveSettings(settings) {
    localStorage.setItem(STORAGE_SETTINGS + usuarioAtual.id, JSON.stringify(settings));
}

function salvarSalario() {
    const salario = parseFloat(document.getElementById('salarioInput').value) || 0;
    const settings = getSettings();
    settings.salario = salario;
    saveSettings(settings);
    atualizarDashboard();
}

function salvarDespesasFixas() {
    const despesas = parseFloat(document.getElementById('despesasFixasInput').value) || 0;
    const settings = getSettings();
    settings.despesasFixas = despesas;
    saveSettings(settings);
    atualizarDashboard();
}

function salvarMetaEconomia() {
    const meta = parseFloat(document.getElementById('metaEconomiaInput').value) || 0;
    const settings = getSettings();
    settings.metaEconomia = meta;
    saveSettings(settings);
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

    // Correção para o nome do ID da tab de configurações
    const tabId = tab === 'configuracoes' ? 'configuracoesTab' : tab + 'Tab';
    const tabElement = document.getElementById(tabId);
    
    if (tabElement) {
        tabElement.classList.remove('d-none');
    }

    document.querySelectorAll('.list-group-item, .nav-link').forEach(el => {
        el.classList.remove('active');
    });

    if (tab === 'habitos') {
        renderHabitos();
    } else if (tab === 'financas') {
        renderFinancas();
    } else if (tab === 'projecao') {
        renderProjecao();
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

function addTransacao(event) {
    event.preventDefault();

    const data = document.getElementById('dataTransacao').value;
    const descricao = document.getElementById('descricaoTransacao').value;
    const categoria = document.getElementById('categoriaTransacao').value;
    const tipo = document.getElementById('tipoTransacao').value;
    const valor = parseFloat(document.getElementById('valorTransacao').value);

    if (!data || !descricao || !categoria || !tipo || !valor) {
        alert('Preencha todos os campos!');
        return;
    }

    transacoes.push({
        id: gerarId(),
        data: data,
        descricao: descricao,
        categoria: categoria,
        tipo: tipo,
        valor: valor,
        dataCriacao: new Date().toISOString()
    });

    salvarTransacoes();

    document.getElementById('dataTransacao').value = '';
    document.getElementById('descricaoTransacao').value = '';
    document.getElementById('categoriaTransacao').value = '';
    document.getElementById('tipoTransacao').value = 'gasto';
    document.getElementById('valorTransacao').value = '';

    document.getElementById('dataTransacao').valueAsDate = new Date();
}

function removerTransacao(id) {
    if (confirm('Tem certeza que quer remover esta transação?')) {
        transacoes = transacoes.filter(t => t.id !== id);
        salvarTransacoes();
    }
}

function renderFinancas() {
    const settings = getSettings();

    const saldoTotal = transacoes.reduce((sum, t) => {
        if (t.tipo === 'renda') return sum + t.valor;
        if (t.tipo === 'gasto') return sum - t.valor;
        return sum;
    }, 0);

    const mesAtual = new Date().toISOString().slice(0, 7);
    const transacoesMes = transacoes.filter(t => t.data.startsWith(mesAtual));

    const despesasMes = transacoesMes
        .filter(t => t.tipo === 'gasto')
        .reduce((sum, t) => sum + t.valor, 0);

    const economizado = transacoesMes
        .filter(t => t.tipo === 'economia')
        .reduce((sum, t) => sum + t.valor, 0);

    document.getElementById('saldoTotal').textContent = `R$ ${saldoTotal.toFixed(2)}`;
    document.getElementById('despesasMes').textContent = `R$ ${despesasMes.toFixed(2)}`;
    document.getElementById('economizado').textContent = `R$ ${economizado.toFixed(2)}`;
    document.getElementById('salarioMensal').textContent = `R$ ${(settings.salario || 0).toFixed(2)}`;

    document.getElementById('salarioInput').value = settings.salario || '';
    document.getElementById('despesasFixasInput').value = settings.despesasFixas || '';
    document.getElementById('metaEconomiaInput').value = settings.metaEconomia || '';

    if (usuarioAtual.perfil && usuarioAtual.perfil.tipoInvestidor) {
        const dicas = dicasPorPerfil[usuarioAtual.perfil.tipoInvestidor];
        const diaIndex = new Date().getDate() % dicas.length;
        document.getElementById('dicaDoDia').textContent = dicas[diaIndex];
    }

    renderResumoMensal();
    renderTransacoes();
    renderGraficoGastos();
}

function renderResumoMensal() {
    const settings = getSettings();
    const mesAtual = new Date().toISOString().slice(0, 7);
    const transacoesMes = transacoes.filter(t => t.data.startsWith(mesAtual));

    const receitas = transacoesMes.filter(t => t.tipo === 'renda').reduce((sum, t) => sum + t.valor, 0);
    const gastos = transacoesMes.filter(t => t.tipo === 'gasto').reduce((sum, t) => sum + t.valor, 0);
    const economia = transacoesMes.filter(t => t.tipo === 'economia').reduce((sum, t) => sum + t.valor, 0);

    const salario = settings.salario || 0;
    const despesasFixas = settings.despesasFixas || 0;
    const metaEconomia = settings.metaEconomia || 0;

    const totalReceitas = salario + receitas;
    const totalGastos = despesasFixas + gastos;
    const saldo = totalReceitas - totalGastos;
    const progressoMeta = metaEconomia > 0 ? Math.round((economia / metaEconomia) * 100) : 0;

    document.getElementById('resumoMensal').innerHTML = `
        <div class="mb-3">
            <p class="mb-1"><strong>Salário Fixo:</strong> <span class="text-success">R$ ${salario.toFixed(2)}</span></p>
            <p class="mb-1"><strong>Receitas Extras:</strong> <span class="text-success">R$ ${receitas.toFixed(2)}</span></p>
            <p class="mb-1"><strong>Total Receitas:</strong> <span class="text-success fw-bold">R$ ${totalReceitas.toFixed(2)}</span></p>
        </div>
        <div class="mb-3">
            <p class="mb-1"><strong>Despesas Fixas:</strong> <span class="text-danger">R$ ${despesasFixas.toFixed(2)}</span></p>
            <p class="mb-1"><strong>Despesas Variáveis:</strong> <span class="text-danger">R$ ${gastos.toFixed(2)}</span></p>
            <p class="mb-1"><strong>Total Gastos:</strong> <span class="text-danger fw-bold">R$ ${totalGastos.toFixed(2)}</span></p>
        </div>
        <div class="mb-3">
            <p class="mb-1"><strong>Saldo do Mês:</strong> <span class="fw-bold">${saldo >= 0 ? 'R$' : '-R$'} ${Math.abs(saldo).toFixed(2)}</span></p>
            <p class="mb-1"><strong>Economizado:</strong> <span class="text-info">R$ ${economia.toFixed(2)}</span></p>
            <p class="mb-1"><strong>Meta de Economia:</strong> R$ ${metaEconomia.toFixed(2)}</p>
            <div class="progress mt-2">
                <div class="progress-bar bg-info" style="width: ${Math.min(progressoMeta, 100)}%">${progressoMeta}%</div>
            </div>
        </div>
    `;
}

function renderTransacoes() {
    const tbody = document.getElementById('transacoesList');
    tbody.innerHTML = '';

    const transacoesSortidas = [...transacoes].sort((a, b) => new Date(b.data) - new Date(a.data));

    if (transacoesSortidas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-muted">Nenhuma transação registrada</td></tr>';
        return;
    }

    transacoesSortidas.forEach(transacao => {
        const tipoBadge = transacao.tipo === 'renda' ? 'success' : 
                         transacao.tipo === 'economia' ? 'info' : 'danger';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${new Date(transacao.data).toLocaleDateString('pt-BR')}</td>
            <td>${transacao.descricao}</td>
            <td>${transacao.categoria}</td>
            <td><span class="badge bg-${tipoBadge}">${transacao.tipo}</span></td>
            <td>R$ ${transacao.valor.toFixed(2)}</td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="removerTransacao('${transacao.id}')">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderGraficoGastos() {
    const mesAtual = new Date().toISOString().slice(0, 7);
    const transacoesMes = transacoes.filter(t => t.data.startsWith(mesAtual) && t.tipo === 'gasto');

    const categorias = {};
    transacoesMes.forEach(t => {
        categorias[t.categoria] = (categorias[t.categoria] || 0) + t.valor;
    });

    const ctx = document.getElementById('graficoGastos');

    if (graficoGastos) {
        graficoGastos.destroy();
    }

    graficoGastos = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(categorias),
            datasets: [{
                data: Object.values(categorias),
                // CORES ATUALIZADAS PARA FLOWUP (Verdes e Azuis)
                backgroundColor: [
                    'rgba(0, 200, 151, 0.8)',
                    'rgba(0, 150, 136, 0.8)',
                    'rgba(77, 182, 172, 0.8)',
                    'rgba(38, 166, 154, 0.8)',
                    'rgba(128, 203, 196, 0.8)',
                    'rgba(26, 60, 64, 0.8)'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function renderProjecao() {
    const settings = getSettings();
    const salario = settings.salario || 0;
    const despesasFixas = settings.despesasFixas || 0;
    const metaEconomia = settings.metaEconomia || 0;

    const mesAtual = new Date().toISOString().slice(0, 7);
    const transacoesMes = transacoes.filter(t => t.data.startsWith(mesAtual));
    const gastosVariaveisMedio = transacoesMes
        .filter(t => t.tipo === 'gasto')
        .reduce((sum, t) => sum + t.valor, 0);

    const saldoMensal = salario - despesasFixas - gastosVariaveisMedio - metaEconomia;

    const projecao1Mes = saldoMensal * 1;
    const projecao3Meses = saldoMensal * 3;
    const projecao6Meses = saldoMensal * 6;
    const projecao12Meses = saldoMensal * 12;

    document.getElementById('projecaoProxMes').textContent = `R$ ${projecao1Mes.toFixed(2)}`;
    document.getElementById('projecao3Meses').textContent = `R$ ${projecao3Meses.toFixed(2)}`;
    document.getElementById('projecao6Meses').textContent = `R$ ${projecao6Meses.toFixed(2)}`;
    document.getElementById('projecao1Ano').textContent = `R$ ${projecao12Meses.toFixed(2)}`;

    const detalhamento = document.getElementById('detalhamentoProjecao');
    detalhamento.innerHTML = `
        <div class="alert alert-info">
            <h6>Cálculo da Projeção</h6>
            <p class="mb-1">Salário Mensal: R$ ${salario.toFixed(2)}</p>
            <p class="mb-1">Despesas Fixas: R$ ${despesasFixas.toFixed(2)}</p>
            <p class="mb-1">Despesas Variáveis (média): R$ ${gastosVariaveisMedio.toFixed(2)}</p>
            <p class="mb-1">Meta de Economia: R$ ${metaEconomia.toFixed(2)}</p>
            <p class="mb-0 fw-bold">Saldo Mensal Projetado: R$ ${saldoMensal.toFixed(2)}</p>
        </div>
        <div class="mt-3">
            <h6>Análise</h6>
            <p>${saldoMensal > 0 ? 
                'Sua situação financeira está positiva! Continue economizando para atingir suas metas.' : 
                'Atenção! Suas despesas estão maiores que suas receitas. Revise seus gastos.'
            }</p>
            <p>Em 1 ano, considerando o padrão atual, você terá: <strong>R$ ${projecao12Meses.toFixed(2)}</strong></p>
        </div>
    `;

    renderGraficoProjecao(saldoMensal);
}

function renderGraficoProjecao(saldoMensal) {
    const meses = [];
    const valores = [];

    let acumulado = 0;
    for (let i = 1; i <= 12; i++) {
        acumulado += saldoMensal;
        meses.push(`Mês ${i}`);
        valores.push(acumulado);
    }

    const ctx = document.getElementById('graficoProjecao');

    if (graficoProjecao) {
        graficoProjecao.destroy();
    }

    graficoProjecao = new Chart(ctx, {
        type: 'line',
        data: {
            labels: meses,
            datasets: [{
                label: 'Saldo Acumulado Projetado',
                data: valores,
                // CORES ATUALIZADAS (Verde FlowUp)
                borderColor: '#00C897',
                backgroundColor: 'rgba(0, 200, 151, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Valor (R$)'
                    }
                }
            }
        }
    });
}

function renderRelatorios() {
    renderGraficoEvolucao();
    renderGraficoComparacao();
    renderResumoHabitos();
    renderResumoFinanceiro();
}

function renderGraficoEvolucao() {
    const meses = [];
    const valores = [];

    for (let i = 6; i >= 0; i--) {
        const data = new Date();
        data.setMonth(data.getMonth() - i);
        const mesStr = data.toISOString().slice(0, 7);
        const mesNome = data.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });

        meses.push(mesNome);

        const gastos = transacoes
            .filter(t => t.data.startsWith(mesStr) && t.tipo === 'gasto')
            .reduce((sum, t) => sum + t.valor, 0);

        valores.push(gastos);
    }

    const ctx = document.getElementById('graficoEvolucao');

    if (graficoEvolucao) {
        graficoEvolucao.destroy();
    }

    graficoEvolucao = new Chart(ctx, {
        type: 'line',
        data: {
            labels: meses,
            datasets: [{
                label: 'Gastos',
                data: valores,
                borderColor: '#dc3545',
                backgroundColor: 'rgba(220, 53, 69, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Valor (R$)'
                    }
                }
            }
        }
    });
}

function renderGraficoComparacao() {
    const dataAtual = new Date();
    const mesAtualStr = dataAtual.toISOString().slice(0, 7);

    const dataMesAnterior = new Date();
    dataMesAnterior.setMonth(dataMesAnterior.getMonth() - 1);
    const mesAnteriorStr = dataMesAnterior.toISOString().slice(0, 7);

    const gastosAtual = transacoes
        .filter(t => t.data.startsWith(mesAtualStr) && t.tipo === 'gasto')
        .reduce((sum, t) => sum + t.valor, 0);

    const gastosAnterior = transacoes
        .filter(t => t.data.startsWith(mesAnteriorStr) && t.tipo === 'gasto')
        .reduce((sum, t) => sum + t.valor, 0);

    const ctx = document.getElementById('graficoComparacao');

    if (graficoComparacao) {
        graficoComparacao.destroy();
    }

    graficoComparacao = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Mês Anterior', 'Mês Atual'],
            datasets: [{
                label: 'Gastos (R$)',
                data: [gastosAnterior, gastosAtual],
                // Cores Atualizadas
                backgroundColor: [
                    'rgba(77, 182, 172, 0.8)',
                    'rgba(0, 200, 151, 0.8)'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function renderResumoHabitos() {
    const total = habitos.length;
    const concluidos = habitos.filter(h => h.status === 'concluida').length;
    const taxa = total > 0 ? Math.round((concluidos / total) * 100) : 0;

    document.getElementById('resumoHabitos').innerHTML = `
        <div class="mb-3">
            <p class="mb-1"><strong>Taxa de Conclusão:</strong> ${taxa}%</p>
            <div class="progress">
                <div class="progress-bar" style="width: ${taxa}%"></div>
            </div>
        </div>
        <div class="mb-2">
            <p class="mb-0"><strong>Total:</strong> ${total} hábitos</p>
            <p class="mb-0"><strong>Concluídos:</strong> ${concluidos}</p>
        </div>
    `;
}

function renderResumoFinanceiro() {
    const mesAtual = new Date().toISOString().slice(0, 7);
    const transacoesMes = transacoes.filter(t => t.data.startsWith(mesAtual));

    const receitas = transacoesMes
        .filter(t => t.tipo === 'renda')
        .reduce((sum, t) => sum + t.valor, 0);

    const gastos = transacoesMes
        .filter(t => t.tipo === 'gasto')
        .reduce((sum, t) => sum + t.valor, 0);

    const economia = transacoesMes
        .filter(t => t.tipo === 'economia')
        .reduce((sum, t) => sum + t.valor, 0);

    const saldo = receitas - gastos;

    document.getElementById('resumoFinanceiro').innerHTML = `
        <div class="mb-3">
            <p class="mb-1"><strong>Receitas:</strong> <span class="text-success">R$ ${receitas.toFixed(2)}</span></p>
            <p class="mb-1"><strong>Gastos:</strong> <span class="text-danger">R$ ${gastos.toFixed(2)}</span></p>
            <p class="mb-1"><strong>Economia:</strong> <span class="text-info">R$ ${economia.toFixed(2)}</span></p>
            <p class="mb-0"><strong>Saldo:</strong> <span class="fw-bold">R$ ${saldo.toFixed(2)}</span></p>
        </div>
    `;
}

function renderConfiguracoes() {
    document.getElementById('configNome').textContent = usuarioAtual.nome || 'Não definido';
    document.getElementById('configEmail').textContent = usuarioAtual.email;

    if (usuarioAtual.perfil) {
        const perfilLabels = {
            'conservador': 'Conservador',
            'moderado': 'Moderado',
            'agressivo': 'Agressivo'
        };
        document.getElementById('configPerfil').textContent = perfilLabels[usuarioAtual.perfil.tipoInvestidor] || 'Não definido';

        const objetivosLabels = {
            'controlar': 'Controlar Gastos',
            'economizar': 'Economizar para Meta',
            'investir': 'Investir e Crescer',
            'habitos': 'Melhorar Hábitos',
            'combinar': 'Combinar Tudo'
        };

        const objetivos = usuarioAtual.perfil.objetivos
            .map(obj => objetivosLabels[obj] || obj)
            .join(', ');

        document.getElementById('configObjetivos').textContent = objetivos;
    }
}

function voltarAoWizard() {
    if (confirm('Deseja alterar seu perfil? Isso o levará ao assistente novamente.')) {
        const usuarios = JSON.parse(localStorage.getItem('usuarios_app'));
        const usuarioIndex = usuarios.findIndex(u => u.id === usuarioAtual.id);
        if (usuarioIndex !== -1) {
            usuarios[usuarioIndex].primeiroAcesso = true;
            localStorage.setItem('usuarios_app', JSON.stringify(usuarios));
        }
        window.location.href = 'wizard.html';
    }
}

function exportarDados() {
    const dados = {
        usuario: usuarioAtual,
        habitos: habitos,
        transacoes: transacoes,
        settings: getSettings(),
        dataExportacao: new Date().toISOString()
    };

    const json = JSON.stringify(dados, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    // Nome do arquivo atualizado para FlowUp
    a.download = `FlowUp_${usuarioAtual.email}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
}

function limparDados() {
    if (confirm('Tem certeza? Todos os seus dados serão perdidos!')) {
        if (confirm('Tem CERTEZA absoluta?')) {
            const userId = usuarioAtual.id;
            localStorage.removeItem(HABITOS_KEY + userId);
            localStorage.removeItem(TRANSACOES_KEY + userId);
            localStorage.removeItem(STORAGE_SETTINGS + userId);

            habitos = [];
            transacoes = [];

            atualizarDashboard();
            alert('Dados limpos com sucesso!');
        }
    }
}

function handleLogout() {
    localStorage.removeItem('usuario_atual');
    window.location.href = 'index.html';
}

function atualizarDashboard() {
    if (currentTab === 'habitos') {
        renderHabitos();
    } else if (currentTab === 'financas') {
        renderFinancas();
    } else if (currentTab === 'projecao') {
        renderProjecao();
    } else if (currentTab === 'relatorios') {
        renderRelatorios();
    } else if (currentTab === 'configuracoes') {
        renderConfiguracoes();
    }
}

window.addEventListener('DOMContentLoaded', () => {
    if (!verificarAutenticacao()) return;

    carregarDados();
    carregarTema();

    document.getElementById('userNameNav').textContent = usuarioAtual.nome || usuarioAtual.email;

    document.getElementById('dataTransacao').valueAsDate = new Date();

    switchTab('habitos');
});