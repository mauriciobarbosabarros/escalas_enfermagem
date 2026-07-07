// ---------------- MENU ----------------
async function carregarMenu() {
    try {
        const response = await fetch("menu.html");
        const menuHtml = await response.text();
        document.getElementById("menu").innerHTML = menuHtml;
    } catch (e) {
        console.error("Erro ao carregar menu:", e);
    }
}

function mostrarToast(mensagem) {
    let toast = document.getElementById("toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        toast.className = "toast";
        document.body.appendChild(toast);
    }

    toast.innerText = mensagem;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}


// ---------------- FUNÇÕES AUX ----------------
function horaParaMinutos(hora) {
    let [h, m] = hora.split(":");
    return parseInt(h) * 60 + parseInt(m);
}

// function corAtividade(nome) {
//     nome = nome.toLowerCase();

//     if (nome.includes("vacina")) return "#4CAF50";
//     if (nome.includes("triagem")) return "#2196F3";
//     if (nome.includes("consulta")) return "#FF9800";

//     return "#9E9E9E";
// }

function formatarDataBR(dataStr) {
    if (!dataStr) return "";
    let [ano, mes, dia] = dataStr.split("-");
    return `${dia}/${mes}/${ano}`;
}

let todosConteudos = [];
let tudoAberto = false;


// ALTERNÂNCIA DE TEMAS
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    if (document.body.classList.contains('dark-mode')) {
        localStorage.setItem('theme', 'dark');
    } else {
        localStorage.setItem('theme', 'light');
    }
}

// Aplica tema salvo ao carregar
window.onload = function() {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
    }
}


// ---------------- SELECTS ----------------
async function carregarSelects() {
    try {
        let pessoas = await eel.listar_pessoas()();
        let atividades = await eel.listar_atividades()();

        let pessoaSelect = document.getElementById("pessoaSelect");
        let atividadeSelect = document.getElementById("atividadeSelect");

        if (!pessoaSelect || !atividadeSelect) return;

        pessoaSelect.innerHTML = "";
        atividadeSelect.innerHTML = "";

        pessoas.forEach(p => {
            pessoaSelect.innerHTML += `<option value="${p[3]}">${p[0]} - ${p[1]}</option>`;
        });

        atividades.forEach(a => {
            atividadeSelect.innerHTML += `<option value="${a[1]}">${a[0]}</option>`;
        });

    } catch (e) {
        console.error("Erro ao carregar selects:", e);
    }
}

// ---------------- PESSOAS ----------------
let pessoaEditandoId = null;

async function listarPessoas() {
    let pessoas = await eel.listar_pessoas()();
    let tbody = document.querySelector("#tabelaPessoas tbody");
    if (!tbody) return;

    tbody.innerHTML = "";

    pessoas.forEach(p => {
        let row = `
        <tr>
            <td>${p[0]}</td>
            <td>${p[1]}</td>
            <td>${p[2]}</td>
            <td>
                <button onclick="editarPessoa(${p[3]})">Editar</button>
                <button onclick="deletarPessoa(${p[3]})">Excluir</button>
            </td>
        </tr>`;
        tbody.innerHTML += row;
    });
}

async function cadastrarPessoa() {
    let nome = document.getElementById("nome").value;
    let funcao = document.getElementById("funcao").value;
    let hierarquia = document.getElementById("hierarquia").value;

    if (!nome || !funcao) {
        mostrarToast("Preencha nome e função");
        return;
    }

    let msg;

    if (pessoaEditandoId) {
        msg = await eel.atualizar_pessoa(
            pessoaEditandoId,
            nome,
            funcao,
            hierarquia
        )();

        pessoaEditandoId = null;
    } else {
        msg = await eel.cadastrar_pessoa(nome, funcao, hierarquia)();
    }

    mostrarToast(msg);

    document.getElementById("nome").value = "";
    document.getElementById("funcao").value = "";
    document.getElementById("hierarquia").value = "";

    listarPessoas();
}


function cancelarEdicaoPessoa() {
    pessoaEditandoId = null;

    document.getElementById("nome").value = "";
    document.getElementById("funcao").value = "";
    document.getElementById("hierarquia").value = "";

    mostrarToast("Edição cancelada");
}


async function editarPessoa(id) {
    let pessoas = await eel.listar_pessoas()();
    let p = pessoas.find(x => x[3] === id);

    document.getElementById("nome").value = p[0];
    document.getElementById("funcao").value = p[1];
    document.getElementById("hierarquia").value = p[2];

    pessoaEditandoId = id;
}

async function deletarPessoa(id) {
    if (confirm("Excluir pessoa?")) {
        let msg = await eel.deletar_pessoa(id)();
        //alert(msg);
        mostrarToast(msg);
        listarPessoas();
    }
}

// ---------------- ATIVIDADES ----------------
let atividadeEditandoId = null;

async function listarAtividades() {
    let atividades = await eel.listar_atividades()();
    let tbody = document.querySelector("#tabelaAtividades tbody");
    if (!tbody) return;

    tbody.innerHTML = "";

    atividades.forEach(a => {
        let row = `
        <tr>
            <td>${a[0]}</td>
            <td>
                <button onclick="editarAtividade(${a[1]})">Editar</button>
                <button onclick="deletarAtividade(${a[1]})">Excluir</button>
            </td>
        </tr>`;
        tbody.innerHTML += row;
    });
}

function cancelarEdicaoAtividade() {
    atividadeEditandoId = null;
    document.getElementById("descricao").value = "";
    mostrarToast("Edição cancelada");
}


async function salvarAtividade() {
    let descricao = document.getElementById("descricao").value;

    if (!descricao) {
        mostrarToast("Informe a descrição");
        return;
    }

    let msg;

    if (atividadeEditandoId) {
        msg = await eel.atualizar_atividade(atividadeEditandoId, descricao)();
        atividadeEditandoId = null;
    } else {
        msg = await eel.cadastrar_atividade(descricao)();
    }

    mostrarToast(msg);
    document.getElementById("descricao").value = "";
    listarAtividades();
}

async function editarAtividade(id) {
    let atividades = await eel.listar_atividades()();
    let atividade = atividades.find(a => a[1] === id);

    document.getElementById("descricao").value = atividade[0];
    atividadeEditandoId = id;
}

async function deletarAtividade(id) {
    if (confirm("Excluir atividade?")) {
        let msg = await eel.deletar_atividade(id)();
        mostrarToast(msg);
        //alert(msg);
        listarAtividades();
    }
}

// ---------------- ESCALAS ----------------
let escalaEditandoId = null;

async function listarEscalas() {
    let escalas = await eel.listar_escalas()();

    let tbody = document.querySelector("#tabelaEscalas tbody");
    if (!tbody) return;

    tbody.innerHTML = "";

    escalas.forEach(e => {
        let row = `
        <tr>
            <td>${e[0]}</td>
            <td>${e[1]}</td>
            <td>${e[2]}</td>
            <td>${e[3]}</td>
            <td>${e[4]}</td>
            <td>
                <button onclick="editarEscala(${e[5]})">Editar</button>
                <button onclick="deletarEscala(${e[5]})">Excluir</button>
            </td>
        </tr>`;
        tbody.innerHTML += row;
    });

    desenharKPIs(escalas); 
    desenharTimeline(escalas);
}

async function criarEscala() {
    let data = document.getElementById("data").value;
    let horaInicio = document.getElementById("horaInicio").value;
    let horaFim = document.getElementById("horaFim").value;
    let pessoaId = document.getElementById("pessoaSelect").value;
    let atividadeId = document.getElementById("atividadeSelect").value;

    let msg;

    if (escalaEditandoId) {
        msg = await eel.atualizar_escala(
            escalaEditandoId,
            data,
            horaInicio,
            horaFim,
            pessoaId,
            atividadeId
        )();
        escalaEditandoId = null;
    } else {
        msg = await eel.criar_escala(data, horaInicio, horaFim, pessoaId, atividadeId)();
    }

    //alert(msg);
    mostrarToast(msg);
    listarEscalas();
}

async function editarEscala(id) {
    let escalas = await eel.listar_escalas()();
    let escala = escalas.find(e => e[5] === id);

    document.getElementById("data").value = escala[0];
    document.getElementById("horaInicio").value = escala[1];
    document.getElementById("horaFim").value = escala[2];

    escalaEditandoId = id;

    // muda botão principal
    document.getElementById("botaoSalvar").innerText = "Salvar Alteração";

    // mostra botão cancelar
    document.getElementById("botaoCancelar").style.display = "inline-block";
}


function cancelarEdicao() {
    escalaEditandoId = null;

    limparFormulario();

    document.getElementById("botaoSalvar").innerText = "Criar Escala";

    // esconder botão cancelar
    document.getElementById("botaoCancelar").style.display = "none";
}


function limparFormulario() {
    document.getElementById("data").value = "";
    document.getElementById("horaInicio").value = "";
    document.getElementById("horaFim").value = "";
}



function escalaDuplicada(escalas, nova) {
    return escalas.some(e => 
        e[0] === nova.data &&          // data
        e[1] === nova.horaInicio &&    // início
        e[2] === nova.horaFim &&       // fim
        e[3].toLowerCase().trim() === nova.pessoa_limpo.toLowerCase().trim() // nome igual
    );
}

function temConflito(escalas, nova, idAtual = null) {
    let inicio = horaParaMinutos(nova.horaInicio);
    let fim = horaParaMinutos(nova.horaFim);

    return escalas.some(e => {
        // e[5] é o ID da escala. Se for a mesma que estamos a editar, ignora
        if (idAtual !== null && e[5] === idAtual) return false;

        // e[0] = data, e[3] = nome da pessoa vindo do banco (Ex: "Cainan")
        // nova.pessoa_limpo deve ser idêntico a e[3]
        if (e[0] !== nova.data || e[3].toLowerCase().trim() !== nova.pessoa_limpo.toLowerCase().trim()) {
            return false;
        }

        let i2 = horaParaMinutos(e[1]); // hora_inicio do banco
        let f2 = horaParaMinutos(e[2]); // hora_fim do banco

        // Regra matemática de sobreposição
        return !(fim <= i2 || inicio >= f2);
    });
}

async function salvarEscala() {
    try {
        let data = document.getElementById("data").value;
        let horaInicio = document.getElementById("horaInicio").value;
        let horaFim = document.getElementById("horaFim").value;
        let pessoaSelect = document.getElementById("pessoaSelect");
        let atividadeSelect = document.getElementById("atividadeSelect");

        if (!data || !horaInicio || !horaFim || !pessoaSelect.value || !atividadeSelect.value) {
            mostrarToast("⚠️ Preencha todos os campos");
            return;
        }

        if (horaFim <= horaInicio) {
            mostrarToast("⚠️ Hora fim deve ser maior que início");
            return;
        }

        let pessoaId = pessoaSelect.value;
        let atividadeId = atividadeSelect.value;

        // Pegamos o texto completo (Ex: "Cainan - Enfermeiro") e extraímos apenas o nome antes do hífen
        let pessoaTextoCompleto = pessoaSelect.selectedOptions[0].text;
        let pessoaNomeLimpo = pessoaTextoCompleto.split(" - ")[0].trim(); // Fica apenas "Cainan"

        let escalas = await eel.listar_escalas()();

        // Criamos o objeto estruturado com o nome correto para as validações do JS
        let nova = {
            data: data,
            horaInicio: horaInicio,
            horaFim: horaFim,
            pessoa_limpo: pessoaNomeLimpo
        };

        // 1️⃣ Validação de Escala Duplicada Exata
        if (escalaDuplicada(escalas, nova)) {
            mostrarToast("⚠️ Esta escala exata já existe!");
            return;
        }

        // 2️⃣ Validação de Conflito de Horário para a mesma pessoa
        if (temConflito(escalas, nova, escalaEditandoId)) {
            mostrarToast("⚠️ Conflito de horário para este colaborador!");
            return;
        }

        let msg;

        if (escalaEditandoId !== null) {
            msg = await eel.atualizar_escala(
                escalaEditandoId,
                data,
                horaInicio,
                horaFim,
                pessoaId,
                atividadeId
            )();
            escalaEditandoId = null;
        } else {
            msg = await eel.criar_escala(
                data,
                horaInicio,
                horaFim,
                pessoaId,
                atividadeId
            )();
        }

        mostrarToast(msg);
        limparFormulario();
        await listarEscalas();

    } catch (erro) {
        console.error("ERRO NO SALVAR ESCALA:", erro);
        mostrarToast("Erro ao salvar escala");
    }
}


async function deletarEscala(id) {
    if (confirm("Tem certeza que deseja excluir esta escala?")) {
        let msg = await eel.deletar_escala(id)();
        //alert(msg);
        mostrarToast(msg);
        listarEscalas();
    }
}

// Expandir
function toggleExpandirTudo() {
    tudoAberto = !tudoAberto;
    todosConteudos.forEach(item => {
        item.conteudo.style.display = tudoAberto ? "block" : "none";
        let texto = item.header.innerText.replace("▼ ", "").replace("▶ ", "");
        item.header.innerText = (tudoAberto ? "▼ " : "▶ ") + texto;
    });
    document.getElementById("btnToggleTimeline").innerText =
        tudoAberto ? "Recolher tudo" : "Expandir tudo";
}


// -------- DESENHAR TIMELINE--------

function desenharTimeline(escalas) {
    let container = document.getElementById("ganttContainer");
    if (!container) return;

    container.innerHTML = "";

    // ---------------- HEADER ----------------
    let header = document.createElement("div");
    header.style.display = "flex";

    // let colData = document.createElement("div");
    // colData.style.width = "100px";
    // colData.style.alignItems = "center";
    // colData.innerText = "Período";
    // colData.style.fontWeight = "Bold";
    // header.appendChild(colData);

    let colPessoa = document.createElement("div");
    colPessoa.style.width = "120px";
    colPessoa.style.fontSize = "14px";
    colPessoa.innerText = "Colaborador📅";
    colPessoa.style.fontWeight = "Bold";
    header.appendChild(colPessoa);

    let horas = document.createElement("div");
    horas.style.flex = "1";
    horas.style.display = "flex";

    for (let h = 0; h < 24; h++) {
        let hDiv = document.createElement("div");
        hDiv.style.flex = "1";
        hDiv.style.color = "#000000";
        hDiv.style.fontWeight = "Bold";
        hDiv.style.fontSize = "14px";
        hDiv.style.textAlign = "center";
        hDiv.innerText = String(h).padStart(2, "0") + "h";
        horas.appendChild(hDiv);
    }

    header.appendChild(horas);
    container.appendChild(header);

    




    // ---------------- FORMATAR DATA ----------------
    function formatarDataBR(dataStr) {
        let [ano, mes, dia] = dataStr.split("-");
        return `${dia}/${mes}/${ano}`;
    }

    // ---------------- AGRUPAR POR DATA ----------------
    let datas = {};
    escalas.forEach(e => {
        if (!datas[e[0]]) datas[e[0]] = [];
        datas[e[0]].push(e);
    });

    Object.keys(datas).forEach((data, dataIndex) => {
    let corFundo = dataIndex % 2 === 0 ? "#e4c6ed" : "#ffffff";

    
    // CONTAINER DO GRUPO
    
    // let headerData = document.createElement("div");
    // let conteudo = document.createElement("div");

    let grupo = document.createElement("div");
    grupo.style.marginBottom = "10px";
    //CRIAR HEADER CLICÁVEL
    let headerData = document.createElement("div");
    headerData.classList.add("header-data");
    headerData.style.cursor = "pointer";
    headerData.style.fontWeight = "bold";
    headerData.style.padding = "5px";   
    headerData.style.fontSize = "12px";
    headerData.style.borderLeft = "4px solid #e0e0e0";
    headerData.style.paddingLeft = "8px";
    headerData.style.background = "#e0e0e0";
    headerData.style.borderRadius = "4px";
    headerData.innerText = "▶ " + formatarDataBR(data);
    headerData.onmouseenter = () => {
    headerData.style.background = "#d0d0d0";
    };

    headerData.onmouseleave = () => {
        headerData.style.background = "#e0e0e0";
    };
    
    headerData.onmouseenter = () => {
    headerData.style.background = "#c5cae9";
};

 
    // CRIAR CONTAINER DAS LINHAS
    let conteudo = document.createElement("div");
    conteudo.style.marginTop = "5px";
 
    // EVENTO DE COLAPSAR / EXPANDIR
    let aberto = false;
    conteudo.style.display = "none";

    headerData.onclick = () => {
        aberto = !aberto;
        conteudo.style.display = aberto ? "block" : "none";

        headerData.innerText = (aberto ? "▼ " : "▶ ") + formatarDataBR(data);
    };


    // AQUI ENTRA O PUSH
    todosConteudos.push({
        conteudo: conteudo,
        header: headerData
    });
  
    // agrupar pessoas dessa data
    let pessoas = {};
    datas[data].forEach(e => {
        if (!pessoas[e[3]]) pessoas[e[3]] = [];
        pessoas[e[3]].push(e);
    });

    let pessoasKeys = Object.keys(pessoas);
    let meio = Math.floor(pessoasKeys.length / 2);

    pessoasKeys.forEach((pessoa, index) => {

        let row = document.createElement("div");
        row.style.display = "flex";
        row.style.marginBottom = "2px";
        row.style.background = corFundo;
        row.style.height = "16px";
        row.style.borderLeft = "4px solid #820ad1";

        // ---------------- DATA ----------------
        // let dataDiv = document.createElement("div");
        // dataDiv.style.width = "100px";
        // dataDiv.style.display = "flex";
        // dataDiv.style.alignItems = "center";
        // dataDiv.style.justifyContent = "center";

        // // só mostra no meio (centralizado verticalmente)
        // if (index === meio) {
        //     dataDiv.innerText = formatarDataBR(data);
        //     dataDiv.style.fontWeight = "bold";
        // }

        // row.appendChild(dataDiv);

        // ---------------- PESSOA ----------------
        let pessoaDiv = document.createElement("div");
        pessoaDiv.style.width = "150px";
        pessoaDiv.style.fontSize = "12px";
        pessoaDiv.innerText = pessoa;
        row.appendChild(pessoaDiv);

        // ---------------- LINHA ----------------
        let linha = document.createElement("div");
        linha.style.position = "relative";
        linha.style.flex = "1";
        linha.style.height = "12px";

        linha.style.backgroundImage = "linear-gradient(to right, #ddd 1px, transparent 1px)";
        linha.style.backgroundSize = (100 / 24) + "% 100%";

        pessoas[pessoa].forEach(e => {

            let inicio = horaParaMinutos(e[1]);
            let fim = horaParaMinutos(e[2]);

            let left = (inicio / 1440) * 100;
            let width = ((fim - inicio) / 1440) * 100;

            let bloco = document.createElement("div");
            bloco.style.position = "absolute";
            bloco.style.left = left + "%";
            bloco.style.width = width + "%";
            bloco.style.height = "100%";
            bloco.style.borderRadius = "10px";      // mais suave
            bloco.style.padding = "2px 6px";
            bloco.style.fontSize = "11px";
            bloco.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";

            let conflito = pessoas[pessoa].some(other => {
                if (other === e) return false;

                let oI = horaParaMinutos(other[1]);
                let oF = horaParaMinutos(other[2]);

                return !(fim <= oI || inicio >= oF);
            });

            bloco.style.background = conflito
                ? "#f44336"
                : corAutomatica(e[4]);

            bloco.style.color = "white";
            bloco.style.display = "flex";
            bloco.style.alignItems = "center";
            bloco.style.justifyContent = "center";
            bloco.style.borderRadius = "4px";
            
            bloco.innerText = e[4];

            linha.appendChild(bloco);



        });

        row.appendChild(linha);
        conteudo.appendChild(row);
        //container.appendChild(row);
        
        grupo.appendChild(headerData);
        grupo.appendChild(conteudo);

        container.appendChild(grupo);

    });
});

}

// ---------------- FILTRO ----------------
async function filtrarEscalas() {
    let inicio = document.getElementById("dataInicioFiltro").value;
    let fim = document.getElementById("dataFimFiltro").value;

    let escalas = await eel.listar_escalas()();

    let filtradas = escalas.filter(e => {
        return (!inicio || e[0] >= inicio) && (!fim || e[0] <= fim);
    });
    desenharKPIs(filtradas);
    desenharTimeline(filtradas);
}

// ---------------- DESENHAR KPI ----------------
function desenharKPIs(escalas) {
    let container = document.getElementById("dashboardKPIs");
    if (!container) return;

    container.innerHTML = "";
    
    // -------- DETECTAR CONFLITOS --------
    let conflitos = 0;

    escalas.forEach((e, i) => {
        let inicio = horaParaMinutos(e[1]);
        let fim = horaParaMinutos(e[2]);

        escalas.forEach((x, j) => {
            if (i === j) return;
            if (e[3] !== x[3]) return;

            let i2 = horaParaMinutos(x[1]);
            let f2 = horaParaMinutos(x[2]);

            if (!(fim <= i2 || inicio >= f2)) {
                conflitos++;
            }
        });
    });

conflitos = Math.floor(conflitos / 2);

    // -------- TOTAL ESCALAS --------
    let total = escalas.length;

    // -------- PESSOAS ÚNICAS --------
    let pessoas = [...new Set(escalas.map(e => e[3]))];

    // -------- HORAS TOTAIS --------
    let totalMin = 0;
    escalas.forEach(e => {
        let inicio = horaParaMinutos(e[1]);
        let fim = horaParaMinutos(e[2]);
        totalMin += (fim - inicio);
    });

    let totalHoras = (totalMin / 60).toFixed(1);

    // -------- CRIAR CARDS --------
    function criarCard(titulo, valor, cor) {
        let card = document.createElement("div");       
        card.className = "kpi-card";
        card.style.borderLeft = `5px solid ${cor}`;
        card.style.padding = "10px";
        card.style.background = "#f5f5f5";
        card.style.borderRadius = "8px";
        card.style.minWidth = "120px";

        card.innerHTML = `
            <div style="font-size:12px;color:#666;">${titulo}</div>
            <div style="font-size:20px;font-weight:bold;">${valor}</div>
        `;

        return card;
    }

    container.appendChild(criarCard("Escalas", total));
    container.appendChild(criarCard("Pessoas", pessoas.length));
    container.appendChild(criarCard("Horas", totalHoras + "h"));
    container.appendChild(criarCard("Conflitos", conflitos));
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


// ---------------- MEDICAMENTOS ----------------

let medicamentoEditandoId = null;

function verificarAlertasMedicamentos(meds) {
    let vencidos = meds.filter(m => diasParaVencer(m[9]) < 0);
    let vencendo = meds.filter(m => {
        let d = diasParaVencer(m[9]);
        return d >= 0 && d <= 30;
    });

    if (vencidos.length > 0) {
        alert("⚠️ Existem medicamentos vencidos!");
    } else if (vencendo.length > 0) {
        alert("⚠️ Medicamentos próximos ao vencimento");
    }
}

async function listarMedicamentos() {
    let meds = await eel.listar_medicamentos()();
    meds.sort((a, b) => diasParaVencer(a[9]) - diasParaVencer(b[9]));
    desenharTabelaMedicamentos(meds);
    desenharKPIsMedicamentos(meds);
}

async function salvarMedicamento() {
    try {

        let nome = document.getElementById("nomeMed").value;
        let quantidade = document.getElementById("quantidadeMed").value;
        let validade = document.getElementById("validadeMed").value;
        let composicao = document.getElementById("composicaoMed").value;
        let ean = document.getElementById("eanMed").value;
        let unidade = document.getElementById("unidadeMed").value;
        let lote = document.getElementById("loteMed").value;
        let classe = document.getElementById("classeMed").value;
        let fabricacao = document.getElementById("fabricacaoMed").value;
        let controle = document.getElementById("controleMed").value;

        if (!nome || !quantidade || !validade) {
            alert("Preencha Nome, Quantidade e Validade");
            return;
        }

        let msg;

        if (medicamentoEditandoId !== null) {
            msg = await eel.atualizar_medicamento(
                medicamentoEditandoId,
                nome, composicao, ean,
                unidade, quantidade,
                lote, classe,
                fabricacao, validade, controle
            )();
            medicamentoEditandoId = null;
        } else {
            msg = await eel.cadastrar_medicamento(
                nome, composicao, ean,
                unidade, quantidade,
                lote, classe,
                fabricacao, validade, controle
            )();
        }

        //alert(msg);
        mostrarToast(msg);

        limparFormularioMed();
        listarMedicamentos();
        atualizarBadgeMedicamentos();

    } catch (erro) {
        console.error("Erro ao salvar:", erro);
        alert("Erro ao salvar medicamento (ver console)");
    }
}

async function editarMedicamento(id) {
    let meds = await eel.listar_medicamentos()();
    let m = meds.find(x => x[0] === id);

    document.getElementById("nomeMed").value = m[1];
    document.getElementById("composicaoMed").value = m[2];
    document.getElementById("eanMed").value = m[3];
    document.getElementById("unidadeMed").value = m[4];
    document.getElementById("quantidadeMed").value = m[5];
    document.getElementById("loteMed").value = m[6];
    document.getElementById("classeMed").value = m[7];
    document.getElementById("fabricacaoMed").value = m[8];
    document.getElementById("validadeMed").value = m[9];
    document.getElementById("controleMed").value = m[10];

    medicamentoEditandoId = id;

    document.getElementById("botaoSalvarMed").innerText = "Salvar";
    document.getElementById("botaoCancelarMed").style.display = "inline-block";
}

async function deletarMedicamento(id) {
    if (confirm("Excluir medicamento?")) {
        let msg = await eel.deletar_medicamento(id)();
        //alert(msg);
        mostrarToast(msg);
        listarMedicamentos();
        atualizarBadgeMedicamentos();
    }
}

function cancelarEdicaoMed() {
    medicamentoEditandoId = null;
    limparFormularioMed();

    document.getElementById("botaoSalvarMed").innerText = "Cadastrar";
    document.getElementById("botaoCancelarMed").style.display = "none";
}

function desenharTabelaMedicamentos(meds) {
    let tbody = document.querySelector("#tabelaMedicamentos tbody");
    if (!tbody) return;

    tbody.innerHTML = "";

    meds.forEach(m => {

        let status = statusMedicamento(m[9]);

        let textoStatus = "";
        let corLinha = "";

        if (status === "vencido") {
            textoStatus = "❌ Vencido";
            corLinha = "#f8d7da";
        } else if (status === "vencendo") {
            textoStatus = "⚠️ Vencendo";
            corLinha = "#fff3cd";
        } else {
            textoStatus = "✅ OK";
            corLinha = "#e8f5e9";
        }

        let row = `
        <tr style="background:${corLinha};">
            <td>${m[1]}</td>
            <td>${m[2]}</td>
            <td>${m[3]}</td>
            <td>${m[4]}</td>
            <td>${m[5]}</td>
            <td>${m[6] || ""}</td>
            <td>${m[7] || ""}</td>
            <td>${formatarDataBR(m[8])}</td>
            <td>${formatarDataBR(m[9])}</td>
            <td>${m[10] || ""}</td>
            <td>${textoStatus}</td>
            <td>
                <button onclick="editarMedicamento(${m[0]})">Editar</button>
                <button onclick="deletarMedicamento(${m[0]})">Excluir</button>
            </td>
        </tr>
        `;

        tbody.innerHTML += row;
    });

    desenharKPIsMedicamentos(meds);
}



async function filtrarMedicamentos() {

    let nome = document.getElementById("nomeMed").value.toLowerCase();
    let composicao = document.getElementById("composicaoMed").value.toLowerCase();
    let ean = document.getElementById("eanMed").value;
    let unidade = document.getElementById("unidadeMed").value.toLowerCase();
    let quantidade = document.getElementById("quantidadeMed").value;
    let lote = document.getElementById("loteMed").value.toLowerCase();
    let classe = document.getElementById("classeMed").value.toLowerCase();
    let fabricacao = document.getElementById("fabricacaoMed").value;
    let validade = document.getElementById("validadeMed").value;
    let controle = document.getElementById("controleMed").value.toLowerCase();

    // NOVO (status)
    let statusFiltro = document.getElementById("statusFiltro").value;

    let meds = await eel.listar_medicamentos()();

    let filtrados = meds.filter(m => {
        
        let status = statusMedicamento(m[9]); // validação automática

        return (!nome || m[1].toLowerCase().includes(nome)) &&
               (!composicao || m[2].toLowerCase().includes(composicao)) &&
               (!ean || m[3].includes(ean)) &&
               (!unidade || m[4].toLowerCase().includes(unidade)) &&
               (!quantidade || m[5] == quantidade) &&
               (!lote || (m[6] || "").toLowerCase().includes(lote)) &&
               (!classe || (m[7] || "").toLowerCase().includes(classe)) &&
               (!fabricacao || m[8] === fabricacao) &&
               (!validade || m[9] === validade) &&
               (!controle || (m[10] || "").toLowerCase().includes(controle)) &&
               
               // NOVO FILTRO INTEGRADO
               (!statusFiltro || status === statusFiltro);

    });
filtrados.sort((a, b) => diasParaVencer(a[9]) - diasParaVencer(b[9]));

    desenharTabelaMedicamentos(filtrados);
    desenharKPIsMedicamentos(filtrados);
}



function limparFormularioMed() {
    document.getElementById("nomeMed").value = "";
    document.getElementById("composicaoMed").value = "";
    document.getElementById("eanMed").value = "";
    document.getElementById("unidadeMed").value = "";
    document.getElementById("quantidadeMed").value = "";
    document.getElementById("loteMed").value = "";
    document.getElementById("classeMed").value = "";
    document.getElementById("fabricacaoMed").value = "";
    document.getElementById("validadeMed").value = "";
    document.getElementById("controleMed").value = "";
}



function diasParaVencer(dataValidade) {
    let hoje = new Date();
    let validade = new Date(dataValidade + "T00:00:00");

    let diff = validade - hoje;

    return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function statusMedicamento(validade) {
    let dias = diasParaVencer(validade);

    if (dias < 0) return "vencido";
    if (dias <= 30) return "vencendo";
    return "ok";
}

async function atualizarBadgeMedicamentos() {
    try {
        let meds = await eel.listar_medicamentos()();

        let quantidade = meds.filter(m => {
            let dias = diasParaVencer(m[9]);
            return dias < 0 || dias <= 30; // vencido OU vencendo
        }).length;

        let badge = document.getElementById("badgeMedicamentos");
        if (!badge) return;

        if (quantidade > 0) {            
            let vencidos = meds.filter(m => diasParaVencer(m[9]) < 0).length;

            if (vencidos > 0) {
                badge.style.background = "#f44336"; // vermelho
            } else {
                badge.style.background = "#ff9800"; // laranja
            }

            badge.innerText = quantidade;
            badge.style.display = "inline-block";

        } else {
            badge.style.display = "none";
        }

    } catch (e) {
        console.error("Erro ao atualizar badge:", e);
    }
}
// ---------------- KPI Medicamentos ----------------
function desenharKPIsMedicamentos(meds) {

    let container = document.getElementById("dashboardKPIsMed");
    if (!container) return;

    container.innerHTML = "";

    let total = meds.length;

    let vencidos = meds.filter(m => diasParaVencer(m[9]) < 0).length;

    let vencendo = meds.filter(m => {
        let d = diasParaVencer(m[9]);
        return d >= 0 && d <= 30;
    }).length;

    let ok = meds.filter(m => diasParaVencer(m[9]) > 30).length;

    let estoqueBaixo = meds.filter(m => m[5] <= 10).length;

    let totalQuantidade = meds.reduce((acc, m) => acc + (m[5] || 0), 0);

    // 🔧 função card
    function criarCard(titulo, valor, cor) {
        let card = document.createElement("div");

        card.style.padding = "10px";
        card.style.borderRadius = "8px";
        card.style.minWidth = "120px";
        card.style.color = "white";
        card.style.background = cor;

        card.innerHTML = `
            <div style="font-size:12px;">${titulo}</div>
            <div style="font-size:20px;font-weight:bold;">${valor}</div>
        `;

        return card;
    }






    container.appendChild(criarCard("Total", total, "#607D8B"));
    container.appendChild(criarCard("Vencidos", vencidos, "#f44336"));
    container.appendChild(criarCard("Vencendo", vencendo, "#ff9800"));
    container.appendChild(criarCard("OK", ok, "#4CAF50"));
    container.appendChild(criarCard("Baixo Estoque", estoqueBaixo, "#9C27B0"));
    container.appendChild(criarCard("Quantidade Total", totalQuantidade, "#3F51B5"));
}


// ---------------- INIT ----------------
document.addEventListener("DOMContentLoaded", async () => {

    await carregarMenu();
    await atualizarBadgeMedicamentos();

    if (document.getElementById("tabelaPessoas")) {
        listarPessoas();
    }

    if (document.getElementById("tabelaAtividades")) {
        listarAtividades();
    }

    if (document.getElementById("tabelaEscalas")) {
        carregarSelects();
        listarEscalas();
    }

    if (document.getElementById("tabelaMedicamentos")) {
        listarMedicamentos();
    }

    // ✅ AQUI 👇 (campo descrição)

    // ✅ ENTER para salvar escala
["data", "horaInicio", "horaFim"].forEach(id => {
    let input = document.getElementById(id);

    if (input) {
        input.addEventListener("keypress", function(e) {
            if (e.key === "Enter") {
                salvarEscala();
            }
        });
    }
});

// ✅ ENTER também nos selects (boa UX)
// ✅ ENTER para salvar escala
["data", "horaInicio", "horaFim"].forEach(id => {
    let input = document.getElementById(id);

    if (input) {
        input.addEventListener("keypress", function(e) {
            if (e.key === "Enter") {
                salvarEscala();
            }
        });
    }
});

// ✅ ENTER também nos selects (boa UX)
    let salvandoEscala = false;
    ["data", "horaInicio", "horaFim", "pessoaSelect", "atividadeSelect"]
    .forEach(id => {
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

    let inputDescricao = document.getElementById("descricao");
    if (inputDescricao) {
        inputDescricao.addEventListener("keypress", function(e) {
            if (e.key === "Enter") {
                salvarAtividade();
            }
        });
    }

    ["nome", "funcao", "hierarquia"].forEach(id => {
        let input = document.getElementById(id);

        if (input) {
            input.addEventListener("keypress", function(e) {
                if (e.key === "Enter") {
                    cadastrarPessoa();
                }
            });
        }
    });

    [
    "nomeMed",
    "composicaoMed",
    "eanMed",
    "unidadeMed",
    "quantidadeMed",
    "loteMed",
    "classeMed",
    "fabricacaoMed",
    "validadeMed",
    "controleMed"
    ].forEach(id => {
        let input = document.getElementById(id);

        if (input) {
            input.addEventListener("keypress", function(e) {
                if (e.key === "Enter") {
                    salvarMedicamento();
                }
            });
        }
    });

});
