const STORAGE_KEY = 'usuarios_app';
const CURRENT_USER = 'usuario_atual';

function initializeDemoUser() {
    const usuarios = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    // Verifica se já existe o usuário demo novo
    const demoExists = usuarios.some(u => u.email === 'demo@flowup.com');

    if (!demoExists) {
        usuarios.push({
            id: gerarId(),
            email: 'demo@flowup.com',
            senha: hashPassword('demo123'),
            nome: 'Usuário Demo',
            primeiroAcesso: true,
            perfil: null,
            criado: new Date().toISOString()
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(usuarios));
    }
}

function gerarId() {
    return Math.random().toString(36).substr(2, 9);
}

function hashPassword(senha) {
    // Simples base64 para demonstração. Em produção, use hash real.
    return btoa(senha);
}

function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const senha = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    const usuarios = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const usuario = usuarios.find(u => u.email === email && u.senha === hashPassword(senha));

    if (usuario) {
        localStorage.setItem(CURRENT_USER, JSON.stringify({
            id: usuario.id,
            email: usuario.email,
            nome: usuario.nome,
            primeiroAcesso: usuario.primeiroAcesso,
            perfil: usuario.perfil
        }));

        if (rememberMe) {
            localStorage.setItem('rememberEmail', email);
        }

        if (usuario.primeiroAcesso) {
            window.location.href = 'wizard.html';
        } else {
            window.location.href = 'dashboard.html';
        }
    } else {
        alert('Email ou senha inválidos!');
    }
}

function handleRegister(event) {
    event.preventDefault();

    const email = document.getElementById('registerEmail').value;
    const senha = document.getElementById('registerPassword').value;
    const senhaConfirm = document.getElementById('registerPasswordConfirm').value;

    if (senha !== senhaConfirm) {
        alert('As senhas não correspondem!');
        return;
    }

    if (senha.length < 6) {
        alert('A senha deve ter no mínimo 6 caracteres!');
        return;
    }

    const usuarios = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

    if (usuarios.some(u => u.email === email)) {
        alert('Este email já está cadastrado!');
        return;
    }

    usuarios.push({
        id: gerarId(),
        email: email,
        senha: hashPassword(senha),
        nome: '',
        primeiroAcesso: true,
        perfil: null,
        criado: new Date().toISOString()
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(usuarios));
    alert('Cadastro realizado com sucesso! Faça login para continuar.');

    // Limpar formulário e mudar para aba de login
    document.getElementById('registerEmail').value = '';
    document.getElementById('registerPassword').value = '';
    document.getElementById('registerPasswordConfirm').value = '';
    
    // Bootstrap trigger para mudar aba
    const loginTabBtn = document.getElementById('loginTab');
    const loginTab = new bootstrap.Tab(loginTabBtn);
    loginTab.show();
}

window.addEventListener('DOMContentLoaded', () => {
    initializeDemoUser();

    const rememberEmail = localStorage.getItem('rememberEmail');
    if (rememberEmail) {
        document.getElementById('loginEmail').value = rememberEmail;
        document.getElementById('rememberMe').checked = true;
    }
});