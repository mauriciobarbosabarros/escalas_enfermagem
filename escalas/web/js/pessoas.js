let pessoaEditandoId = null;

async function listarPessoas() {
    let pessoas = await eel.listar_pessoas()();
    let tbody = document.querySelector("#tabelaPessoas tbody");
    if (!tbody) return;
    tbody.innerHTML = "";
    pessoas.forEach(p => {
        tbody.innerHTML += `
        <tr>
            <td>${p[0]}</td><td>${p[1]}</td><td>${p[2]}</td>
            <td>
                <button onclick="editarPessoa(${p[3]})">Editar</button>
                <button onclick="deletarPessoa(${p[3]})">Excluir</button>
            </td>
        </tr>`;
    });
}

async function cadastrarPessoa() {
    let nome = document.getElementById("nome").value;
    let funcao = document.getElementById("funcao").value;
    let hierarquia = document.getElementById("hierarquia").value;

    if (!nome || !funcao) { mostrarToast("Preencha nome e função"); return; }
    let msg = pessoaEditandoId 
        ? await eel.atualizar_pessoa(pessoaEditandoId, nome, funcao, hierarquia)()
        : await eel.cadastrar_pessoa(nome, funcao, hierarquia)();

    pessoaEditandoId = null;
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
        mostrarToast(msg);
        listarPessoas();
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    await carregarMenu();
    if (document.getElementById("tabelaPessoas")) {
        listarPessoas();
        ["nome", "funcao", "hierarquia"].forEach(id => {
            document.getElementById(id)?.addEventListener("keypress", (e) => {
                if (e.key === "Enter") cadastrarPessoa();
            });
        });
    }
});