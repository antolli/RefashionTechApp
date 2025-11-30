const API_BASE = window.location.origin + '/api';

let empresas = [];
let coletas = [];

document.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    setupForms();
    loadDashboard();
    loadEmpresas();
    loadSelos();
    
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('data-coleta').value = today;
});

function setupNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const pageId = btn.dataset.page;
            switchPage(pageId);
        });
    });
}

function switchPage(pageId) {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.page === pageId);
    });

    document.querySelectorAll('.page').forEach(page => {
        page.classList.toggle('active', page.id === pageId);
    });

    if (pageId === 'dashboard') {
        loadDashboard();
    } else if (pageId === 'coleta') {
        loadEmpresasForSelect();
    } else if (pageId === 'selos') {
        loadSelos();
    }
}

function setupForms() {
    document.getElementById('cadastro-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await cadastrarEmpresa();
    });

    document.getElementById('coleta-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await registrarColeta();
    });
}

async function fetchAPI(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        if (!response.ok) {
            throw new Error(`Erro: ${response.statusText}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Erro na API:', error);
        showNotification('Erro ao conectar com o servidor', 'error');
        throw error;
    }
}

async function cadastrarEmpresa() {
    const form = document.getElementById('cadastro-form');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    try {
        const empresa = await fetchAPI('/empresas', {
            method: 'POST',
            body: JSON.stringify(data)
        });

        showNotification('Empresa cadastrada com sucesso!');
        form.reset();
        loadEmpresas();
        loadEmpresasForSelect();
        switchPage('dashboard');
    } catch (error) {
        showNotification('Erro ao cadastrar empresa', 'error');
    }
}

async function registrarColeta() {
    const form = document.getElementById('coleta-form');
    const formData = new FormData(form);
    const data = {
        empresa_id: parseInt(formData.get('empresa_id')),
        quantidade_kg: parseFloat(formData.get('quantidade_kg')),
        data_coleta: formData.get('data_coleta'),
        tipo_material: formData.get('tipo_material') || null
    };

    try {
        await fetchAPI('/coletas', {
            method: 'POST',
            body: JSON.stringify(data)
        });

        showNotification('Coleta registrada com sucesso!');
        form.reset();
        document.getElementById('data-coleta').value = new Date().toISOString().split('T')[0];
        loadDashboard();
        loadSelos();
    } catch (error) {
        showNotification('Erro ao registrar coleta', 'error');
    }
}

async function loadDashboard() {
    try {
        const [empresasData, coletasData] = await Promise.all([
            fetchAPI('/empresas'),
            fetchAPI('/coletas')
        ]);

        empresas = empresasData;
        coletas = coletasData;

        const totalReciclado = coletas.reduce((sum, c) => sum + (c.quantidade_kg || 0), 0);
        const totalEmpresas = empresas.length;
        const totalColetas = coletas.length;

        document.getElementById('total-reciclado').textContent = `${totalReciclado.toFixed(1)} kg`;
        document.getElementById('total-empresas').textContent = totalEmpresas;
        document.getElementById('total-coletas').textContent = totalColetas;

        renderEmpresasList(empresas);
    } catch (error) {
        console.error('Erro ao carregar dashboard:', error);
    }
}

async function loadEmpresas() {
    try {
        empresas = await fetchAPI('/empresas');
        renderEmpresasList(empresas);
    } catch (error) {
        console.error('Erro ao carregar empresas:', error);
    }
}

async function loadEmpresasForSelect() {
    try {
        const empresasData = await fetchAPI('/empresas');
        const select = document.getElementById('empresa-coleta');
        select.innerHTML = '<option value="">Selecione uma empresa</option>';
        
        empresasData.forEach(empresa => {
            const option = document.createElement('option');
            option.value = empresa.id;
            option.textContent = empresa.nome;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Erro ao carregar empresas:', error);
    }
}

async function renderEmpresasList(empresasList) {
    const container = document.getElementById('empresas-list');
    
    if (empresasList.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>Nenhuma empresa cadastrada ainda.</p></div>';
        return;
    }

    container.innerHTML = '';

    for (const empresa of empresasList) {
        try {
            const stats = await fetchAPI(`/empresas/${empresa.id}/estatisticas`);
            const card = createEmpresaCard(empresa, stats);
            container.appendChild(card);
        } catch (error) {
            console.error(`Erro ao carregar estatísticas da empresa ${empresa.id}:`, error);
        }
    }
}

function createEmpresaCard(empresa, stats) {
    const card = document.createElement('div');
    card.className = 'empresa-card';
    
    const nivel = stats.nivel_selo || 'Iniciante';
    const totalKg = stats.total_reciclado_kg || 0;
    const totalColetas = stats.total_coletas || 0;

    card.innerHTML = `
        <h4>${empresa.nome}</h4>
        ${empresa.cnpj ? `<p><strong>CNPJ:</strong> ${empresa.cnpj}</p>` : ''}
        <p><strong>Email:</strong> ${empresa.email}</p>
        ${empresa.telefone ? `<p><strong>Telefone:</strong> ${empresa.telefone}</p>` : ''}
        <div class="empresa-stats">
            <div class="empresa-stat">
                <strong>${totalKg.toFixed(1)}</strong>
                <span>kg reciclados</span>
            </div>
            <div class="empresa-stat">
                <strong>${totalColetas}</strong>
                <span>coletas</span>
            </div>
            <div class="empresa-stat">
                <strong>${nivel}</strong>
                <span>selo</span>
            </div>
        </div>
    `;

    return card;
}

async function loadSelos() {
    try {
        const empresasData = await fetchAPI('/empresas');
        const container = document.getElementById('selos-list');
        
        if (empresasData.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>Nenhuma empresa cadastrada ainda.</p></div>';
            return;
        }

        container.innerHTML = '';

        for (const empresa of empresasData) {
            try {
                const selo = await fetchAPI(`/empresas/${empresa.id}/selo`);
                const card = createSeloCard(empresa, selo);
                container.appendChild(card);
            } catch (error) {
                console.error(`Erro ao carregar selo da empresa ${empresa.id}:`, error);
            }
        }
    } catch (error) {
        console.error('Erro ao carregar selos:', error);
    }
}

function getSeloImage(nivel) {
    const nivelLower = nivel.toLowerCase();
    if (nivelLower === 'ouro' || nivelLower === 'gold') {
        return '/selos/gold.png';
    } else if (nivelLower === 'prata' || nivelLower === 'silver') {
        return '/selos/silver.png';
    } else if (nivelLower === 'bronze') {
        return '/selos/bronze.png';
    } else {
        return '/selos/beginner.png';
    }
}

function createSeloCard(empresa, selo) {
    const card = document.createElement('div');
    card.className = 'selo-card';
    
    const nivel = selo.nivel || 'Iniciante';
    const quantidadeKg = selo.quantidade_total_kg || 0;
    const nivelClass = nivel.toLowerCase();
    const seloImage = getSeloImage(nivel);

    card.innerHTML = `
        <div class="selo-badge">
            <img src="${seloImage}" alt="Selo ${nivel}" class="selo-image">
        </div>
        <div class="selo-nivel ${nivelClass}">Selo ${nivel}</div>
        <h4>${empresa.nome}</h4>
        <div class="selo-info">
            <p><strong>Total Reciclado:</strong> ${quantidadeKg.toFixed(1)} kg</p>
            ${selo.data_emissao ? `<p><strong>Data de Emissão:</strong> ${formatDate(selo.data_emissao)}</p>` : ''}
        </div>
        <div class="selo-share">
            <button class="btn btn-share" onclick="compartilharSelo('${empresa.nome}', '${nivel}', ${quantidadeKg})">
                Compartilhar Selo
            </button>
        </div>
    `;

    return card;
}

function compartilharSelo(empresaNome, nivel, quantidadeKg) {
    const texto = `${empresaNome} recebeu o Selo ${nivel} do EcoSelo!\n\nTotal reciclado: ${quantidadeKg.toFixed(1)} kg\n\n#EcoSelo #ReFashionTech #Sustentabilidade`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Selo EcoSelo',
            text: texto
        }).catch(err => console.log('Erro ao compartilhar:', err));
    } else {
        navigator.clipboard.writeText(texto).then(() => {
            showNotification('Texto copiado para a área de transferência!');
        }).catch(err => {
            console.error('Erro ao copiar:', err);
            showNotification('Erro ao copiar texto', 'error');
        });
    }
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
}

function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(reg => console.log('Service Worker registrado'))
            .catch(err => console.log('Erro ao registrar Service Worker:', err));
    });
}


