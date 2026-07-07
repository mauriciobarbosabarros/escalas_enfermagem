import eel
from database import cursor, conn

@eel.expose
def cadastrar_atividade(descricao):
    cursor.execute("INSERT INTO atividades (descricao) VALUES (?)", (descricao,))
    conn.commit()
    return f"Atividade '{descricao}' cadastrada!"

@eel.expose
def listar_atividades():
    cursor.execute("SELECT descricao, id FROM atividades")
    return cursor.fetchall()

@eel.expose
def atualizar_atividade(id, descricao):
    cursor.execute("UPDATE atividades SET descricao=? WHERE id=?", (descricao, id))
    conn.commit()
    return "Atividade atualizada!"

@eel.expose
def deletar_atividade(id):
    cursor.execute("DELETE FROM atividades WHERE id=?", (id,))
    conn.commit()
    return "Atividade deletada!"