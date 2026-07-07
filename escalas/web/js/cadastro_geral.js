// web/js/cadastro_geral.js

// Força a execução do menu nativo do seu ecossistema
document.addEventListener("DOMContentLoaded", async () => {
    if (typeof carregarMenu === "function") {
        await carregarMenu();
    } else {
        // Fallback caso script.js não seja herdado automaticamente
        fetch("menu.html").then(r => r.text()).then(html => {
            const menuDiv = document.getElementById("menu");
            if (menuDiv) menuDiv.innerHTML = html;
        });
    }
});

function mascaraCPF(input) {
    let v = input.value.replace(/\D/g, "");
    v = v.replace(/(\d{3})(\d)/, "$1.$2");
    v = v.replace(/(\d{3})(\d)/, "$1.$2");
    v = v.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    input.value = v;
}

function alternarCamposCategoria() {
    const categoria = document.getElementById("categoriaSelecao").value;

    // Oculta ambos
    document.getElementById("campos_paciente").classList.remove("visivel");
    document.getElementById("campos_profissional").classList.remove("visivel");

    // Mostra o selecionado
    if (categoria) {
        document.getElementById(`campos_${categoria}`).classList.add("visivel");
    }
}

async function enviarCadastroGeral() {
    const cpf = document.getElementById("numCpf").value;
    const nome = document.getElementById("nomeCompleto").value.trim();
    const categoria = document.getElementById("categoriaSelecao").value;

    if (!cpf || !nome || !categoria) {
        alert("⚠️ Preencha os dados obrigatórios no topo e selecione a categoria.");
        return;
    }

    let pacoteDados = {
        cpf: cpf,
        nome_completo: nome,
        categoria: categoria,
        data_cadastro: new Date().toISOString().split('T')[0]
    };

    // Anexa os campos baseados na escolha dinâmica
    if (categoria === 'paciente') {
        pacoteDados['data_nascimento'] = document.getElementById("pacNascimento").value;
        pacoteDados['nome_cuidador'] = document.getElementById("pacCuidador").value.trim();
        pacoteDados['parentesco'] = document.getElementById("pacParentesco").value;
        pacoteDados['endereco'] = document.getElementById("pacEndereco").value.trim();

        if (!pacoteDados['data_nascimento']) {
            alert("⚠️ Data de nascimento é obrigatória para pacientes.");
            return;
        }
    } else if (categoria === 'profissional') {
        pacoteDados['funcao'] = document.getElementById("profFuncao").value.trim();
        pacoteDados['hierarquia'] = document.getElementById("profHierarquia").value.trim();

        if (!pacoteDados['funcao']) {
            alert("⚠️ A função profissional é obrigatória.");
            return;
        }
    }

    // Envia via Eel para o Python
    let resposta = await eel.cadastrar_registro_geral(pacoteDados)();

    if (typeof mostrarToast === "function") {
        mostrarToast(resposta);
    } else {
        alert(resposta);
    }

    if (resposta.includes("sucesso")) {
        document.getElementById("formGeral").reset();
        document.getElementById("campos_paciente").classList.remove("visivel");
        document.getElementById("campos_profissional").classList.remove("visivel");
    }
}