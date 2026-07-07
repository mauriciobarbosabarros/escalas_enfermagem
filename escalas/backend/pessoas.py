import eel
from database import cursor, conn

@eel.expose
def cadastrar_pessoa(nome, funcao, hierarquia):
    cursor.execute("SELECT * FROM pessoas WHERE nome=? AND funcao=?", (nome, funcao))
    if cursor.fetchone():
        return f"Pessoa {nome} já cadastrada com função {funcao}!"
    cursor.execute("INSERT INTO pessoas (nome, funcao, hierarquia) VALUES (?, ?, ?)",
                   (nome, funcao, hierarquia))
    conn.commit()
    return f"Pessoa {nome} cadastrada!"

@eel.expose
def listar_pessoas():
    try:
        # 🔥 CORREÇÃO: Une a tabela 'pessoas' com 'profissionais_saude' usando o CPF
        cursor.execute("""
            SELECT 
                p.nome_completo, 
                ps.funcao, 
                ps.hierarquia, 
                p.cpf 
            FROM profissionais_saude ps
            INNER JOIN pessoas p ON ps.pessoa_cpf = p.cpf
        """)
        return cursor.fetchall()
    except Exception as e:
        print(f"Erro ao listar profissionais: {str(e)}")
        return []

@eel.expose
def atualizar_pessoa(id, nome, funcao, hierarquia):
    cursor.execute("UPDATE pessoas SET nome=?, funcao=?, hierarquia=? WHERE id=?",
                   (nome, funcao, hierarquia, id))
    conn.commit()
    return f"Pessoa {nome} atualizada!"

@eel.expose
def deletar_pessoa(id):
    cursor.execute("DELETE FROM pessoas WHERE id=?", (id,))
    conn.commit()
    return f"Pessoa com ID {id} deletada!"