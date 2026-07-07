let escalaEditandoId = null;
let salvandoEscala = false;

// Funções Auxiliares de Tempo específicas para Escalas
function horaParaMinutos(hora) {
    let [h, m] = hora.split(":");
    return parseInt(h) * 60 + parseInt(m);
}

// ---------------- Criação de cores para legendas e atividades ----------------
function corAutomatica(nome) {
    let hash = 0;

    // 1. Gera o hash baseado no nome da atividade
    for (let i = 0; i < nome.length; i++) {
        hash = nome.charCodeAt(i) + ((hash << 5) - hash);
    }

    let cor = "#";

    for (let i = 0; i < 3; i++) {
        let value = (hash >> (i * 8)) & 255;        
        // 2. GARANTE O CONTRASTE COM BRANCO:
        // Limitamos o valor máximo de cada canal a 140 (em vez de 255).
        // Isso impede tons muito claros/pastel e força a criação de cores escuras ou fechadas.
        if (value > 140) {
            value = 40 + (value % 100); // Achata valores altos para uma faixa escura
        }
        cor += ("00" + value.toString(16)).slice(-2);
    }
    return cor;
}

async function carregarSelects() {
    let pessoas = await eel.listar_pessoas()();
    let pSelect = document.getElementById("pessoaSelect");
    if (pSelect) {
        pSelect.innerHTML = pessoas.map(p => `<option value="${p[3]}">${p[0]} (${p[1]})</option>`).join("");
    }

    let atividades = await eel.listar_atividades()();
    let aSelect = document.getElementById("atividadeSelect");
    if (aSelect) {
        aSelect.innerHTML = atividades.map(a => `<option value="${a[1]}">${a[0]}</option>`).join("");
    }
}

async function listarEscalas() {
    let escalas = await eel.listar_escalas()();
    let tbody = document.querySelector("#tabelaEscalas tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    escalas.forEach(e => {
        tbody.innerHTML += `
        <tr>
            <td>${formatarDataBR(e[0])}</td>
            <td>${e[1]}</td>
            <td>${e[2]}</td>
            <td>${e[3]}</td>
            <td>${e[4]}</td>
            <td>
                <button class="btn-primary" style="padding: 4px 8px; font-size: 12px;" onclick="editarEscala(${e[5]})">Editar</button>
                <button class="btn-secondary" style="padding: 4px 8px; font-size: 12px; background: #e53935;" onclick="deletarEscala(${e[5]})">Excluir</button>
            </td>
        </tr>`;
    });
    gerarGantt(escalas);
}

async function salvarEscala() {
    let data = document.getElementById("data").value;
    let horaInicio = document.getElementById("horaInicio").value;
    let horaFim = document.getElementById("horaFim").value;
    let pessoaId = document.getElementById("pessoaSelect").value;
    let atividadeId = document.getElementById("atividadeSelect").value;

    if (!data || !horaInicio || !horaFim) {
        mostrarToast("⚠️ Preencha todos os campos obrigatórios.");
        return;
    }

    if (horaParaMinutos(horaInicio) >= horaParaMinutos(horaFim)) {
        mostrarToast("⚠️ A hora de início deve ser menor que a hora de término.");
        return;
    }

    let msg;
    if (escalaEditandoId) {
        msg = await eel.atualizar_escala(escalaEditandoId, data, horaInicio, horaFim, parseInt(pessoaId), parseInt(atividadeId))();
        escalaEditandoId = null;
    } else {
        msg = await eel.criar_escala(data, horaInicio, horaFim, parseInt(pessoaId), parseInt(atividadeId))();
    }

    mostrarToast(msg);
    listarEscalas();
}

async function editarEscala(id) {
    let escalas = await eel.listar_escalas()();
    let e = escalas.find(x => x[5] === id);
    if (e) {
        document.getElementById("data").value = e[0];
        document.getElementById("horaInicio").value = e[1];
        document.getElementById("horaFim").value = e[2];
        
        // Mapeia e seleciona as chaves corretas nos dropdowns
        let pessoas = await eel.listar_pessoas()();
        let pObj = pessoas.find(x => x[0] === e[3]);
        if (pObj) document.getElementById("pessoaSelect").value = pObj[3];

        let atividades = await eel.listar_atividades()();
        let aObj = atividades.find(x => x[0] === e[4]);
        if (aObj) document.getElementById("atividadeSelect").value = aObj[1];

        escalaEditandoId = id;
    }
}

function cancelarEdicao() {
    escalaEditandoId = null;
    mostrarToast("Edição de escala cancelada.");
}

async function deletarEscala(id) {
    if (confirm("Deseja mesmo remover esta escala?")) {
        let msg = await eel.deletar_escala(id)();
        mostrarToast(msg);
        listarEscalas();
    }
}

let todosConteudos = [];
let tudoAberto = false;

function gerarGantt(escalas) {
    let container = document.getElementById("ganttContainer");
    if (!container) return;

    container.innerHTML = "";
    todosConteudos = []; // Limpa referências antigas

    // ---------------- 1. HEADER DE HORAS (00h às 23h) ----------------
    let header = document.createElement("div");
    header.style.display = "flex";
    header.style.marginBottom = "10px";

    let colPessoa = document.createElement("div");
    colPessoa.style.width = "150px";
    colPessoa.style.fontSize = "14px";
    colPessoa.innerText = "Colaborador 📅";
    colPessoa.style.fontWeight = "bold";
    header.appendChild(colPessoa);

    let horas = document.createElement("div");
    horas.style.flex = "1";
    horas.style.display = "flex";

    for (let h = 0; h < 24; h++) {
        let hDiv = document.createElement("div");
        hDiv.style.flex = "1";
        hDiv.style.color = "#000000";
        hDiv.style.fontWeight = "bold";
        hDiv.style.fontSize = "13px";
        hDiv.style.textAlign = "center";
        hDiv.innerText = String(h).padStart(2, "0") + "h";
        horas.appendChild(hDiv);
    }
    header.appendChild(horas);
    container.appendChild(header);

    // ---------------- 2. AGRUPAR ESCALAS POR DATA ----------------
    let datas = {};
    escalas.forEach(e => {
        if (!datas[e[0]]) datas[e[0]] = [];
        datas[e[0]].push(e);
    });

    Object.keys(datas).sort().forEach((data, dataIndex) => {
        let corFundo = dataIndex % 2 === 0 ? "#f3e8ff" : "#ffffff";

        let grupo = document.createElement("div");
        grupo.style.marginBottom = "10px";

        // Header clicável da Data (Sanfona)
        let headerData = document.createElement("div");
        headerData.className = "header-data";
        headerData.style.cursor = "pointer";
        headerData.style.fontWeight = "bold";
        headerData.style.padding = "8px";   
        headerData.style.fontSize = "13px";
        headerData.style.borderLeft = "4px solid #820ad1";
        headerData.style.background = "#e0e0e0";
        headerData.style.borderRadius = "4px";
        headerData.innerText = "▶ " + formatarDataBR(data);

        let conteudo = document.createElement("div");
        conteudo.style.marginTop = "5px";
        conteudo.style.display = tudoAberto ? "block" : "none";
        headerData.innerText = (tudoAberto ? "▼ " : "▶ ") + formatarDataBR(data);

        headerData.onclick = () => {
            let visivel = conteudo.style.display === "block";
            conteudo.style.display = visivel ? "none" : "block";
            headerData.innerText = (visivel ? "▶ " : "▼ ") + formatarDataBR(data);
        };

        todosConteudos.push({ conteudo: conteudo, header: headerData });

        // ---------------- 3. AGRUPAR POR PESSOA DENTRO DA DATA ----------------
        let pessoas = {};
        datas[data].forEach(e => {
            if (!pessoas[e[3]]) pessoas[e[3]] = [];
            pessoas[e[3]].push(e);
        });

        Object.keys(pessoas).forEach(pessoa => {
            let row = document.createElement("div");
            row.style.display = "flex";
            row.style.marginBottom = "4px";
            row.style.background = corFundo;
            row.style.alignItems = "center";
            row.style.padding = "4px 0";
            row.style.borderLeft = "4px solid #820ad1";

            // Nome do Colaborador na Esquerda
            let pessoaDiv = document.createElement("div");
            pessoaDiv.style.width = "150px";
            pessoaDiv.style.fontSize = "12px";
            pessoaDiv.style.paddingLeft = "5px";
            pessoaDiv.style.fontWeight = "500";
            pessoaDiv.innerText = pessoa;
            row.appendChild(pessoaDiv);

            // Linha do tempo (Grid de Fundo)
            let linha = document.createElement("div");
            linha.style.position = "relative";
            linha.style.flex = "1";
            linha.style.height = "24px"; // Altura ideal para a barra interna
            linha.style.backgroundImage = "linear-gradient(to right, #ddd 1px, transparent 1px)";
            linha.style.backgroundSize = (100 / 24) + "% 100%";

            // Renderiza os blocos de plantão na linha deste colaborador
            pessoas[pessoa].forEach(e => {
                let inicio = horaParaMinutos(e[1]);
                let fim = horaParaMinutos(e[2]);

                let left = (inicio / 1440) * 100;
                let width = ((fim - inicio) / 1440) * 100;

                let bloco = document.createElement("div");
                bloco.className = "gantt-bar";
                bloco.style.position = "absolute";
                bloco.style.left = left + "%";
                bloco.style.width = width + "%";
                bloco.style.height = "100%";
                bloco.style.background = corAutomatica(e[4]);
                bloco.style.color = "white";
                bloco.style.display = "flex";
                bloco.style.alignItems = "center";
                bloco.style.justifyContent = "center";
                bloco.style.borderRadius = "4px";
                bloco.style.fontSize = "11px";
                bloco.style.boxShadow = "0 2px 4px rgba(0,0,0,0.15)";
                bloco.innerText = e[4];

                // Tooltip nativo reconfigurado
                let tooltip = document.createElement("div");
                tooltip.className = "tooltip";
                tooltip.innerHTML = `<strong>${e[3]}</strong><br>Atividade: ${e[4]}<br>Horário: ${e[1]} - ${e[2]}`;
                bloco.appendChild(tooltip);

                linha.appendChild(bloco);
            });

            row.appendChild(linha);
            conteudo.appendChild(row);
        });

        grupo.appendChild(headerData);
        grupo.appendChild(conteudo);
        container.appendChild(grupo);
    });

    atualizarKPIsEscalas(escalas);
}

// ---------------- 4. CORREÇÃO DA FUNÇÃO DO BOTÃO EXPANDIR TUDO ----------------
function toggleExpandirTudo() {
    tudoAberto = !tudoAberto;
    todosConteudos.forEach(item => {
        item.conteudo.style.display = tudoAberto ? "block" : "none";
        let texto = item.header.innerText.replace("▼ ", "").replace("▶ ", "");
        item.header.innerText = (tudoAberto ? "▼ " : "▶ ") + texto;
    });
    let btn = document.getElementById("btnToggleTimeline");
    if (btn) btn.innerText = tudoAberto ? "Recolher tudo" : "Expandir tudo";
}

function atualizarKPIsEscalas(escalas) {
    let kpiContainer = document.getElementById("dashboardKPIs");
    if (!kpiContainer) return;

    let totalEscalas = escalas.length;
    let pessoasUnicas = new Set(escalas.map(e => e[3])).size;

    kpiContainer.innerHTML = `
        <div class="kpi-card">Total Plantões: <strong>${totalEscalas}</strong></div>
        <div class="kpi-card">Profissionais Alocados: <strong>${pessoasUnicas}</strong></div>
    `;
}

async function filtrarEscalas() {
    let inicio = document.getElementById("dataInicioFiltro").value;
    let fim = document.getElementById("dataFimFiltro").value;

    let escalas = await eel.listar_escalas()();
    let filtradas = escalas.filter(e => {
        let dataE = e[0];
        if (inicio && dataE < inicio) return false;
        if (fim && dataE > fim) return false;
        return true;
    });

    let tbody = document.querySelector("#tabelaEscalas tbody");
    if (tbody) {
        tbody.innerHTML = filtradas.map(e => `
        <tr>
            <td>${formatarDataBR(e[0])}</td><td>${e[1]}</td><td>${e[2]}</td><td>${e[3]}</td><td>${e[4]}</td>
            <td>
                <button class="btn-primary" style="padding:4px 8px; font-size:12px;" onclick="editarEscala(${e[5]})">Editar</button>
                <button class="btn-secondary" style="padding:4px 8px; font-size:12px; background:#e53935;" onclick="deletarEscala(${e[5]})">Excluir</button>
            </td>
        </tr>`).join("");
    }
    gerarGantt(filtradas);
}

// Inicialização da Página de Escalas
document.addEventListener("DOMContentLoaded", async () => {
    await carregarMenu();
    if (document.getElementById("tabelaEscalas")) {
        await carregarSelects();
        await listarEscalas();

        // Atalho de Enter nos campos de entrada da escala
        ["data", "horaInicio", "horaFim", "pessoaSelect", "atividadeSelect"].forEach(id => {
            let input = document.getElementById(id);
            if (input) {
                input.addEventListener("keypress", async function(e) {
                    if (e.key === "Enter" && !salvandoEscala) {
                        salvandoEscala = true;
                        await salvarEscala();
                        salvandoEscala = false;
                    }
                });
            }
        });
    }
});