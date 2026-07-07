import eel
from database import cursor, conn

def checar_conflito(data, hora_inicio, hora_fim, pessoa_id, escala_id=None):
    """
    Retorna True se houver intersecção de horário para a mesma pessoa na mesma data.
    Regra matemática de intersecção: (Inicio1 < Fim2) E (Fim1 > Inicio2)
    """
    query = """
        SELECT id FROM escalas 
        WHERE data = ? 
          AND pessoa_id = ? 
          AND (? < hora_fim) 
          AND (? > hora_inicio)
    """
    parametros = [data, pessoa_id, hora_inicio, hora_fim]
    
    # Se for uma atualização, ignora a própria escala sendo editada
    if escala_id:
        query += " AND id != ?"
        parametros.append(escala_id)
        
    cursor.execute(query, parametros)
    return cursor.fetchone() is not None

@eel.expose
def criar_escala(data, hora_inicio, hora_fim, pessoa_id, atividade_id):
    if checar_conflito(data, hora_inicio, hora_fim, pessoa_id):
        return "⚠️ Erro: O profissional já possui um plantão que intersecta com este horário!"
        
    try:
        cursor.execute("""
        INSERT INTO escalas (data, hora_inicio, hora_fim, pessoa_id, atividade_id)
        VALUES (?, ?, ?, ?, ?)
        """, (data, hora_inicio, hora_fim, pessoa_id, atividade_id))
        conn.commit()
        return "Escala criada com sucesso!"
    except Exception as e:
        return "⚠️ Erro ao salvar escala no banco de dados."

@eel.expose
def atualizar_escala(id, data, hora_inicio, hora_fim, pessoa_id, atividade_id):
    if checar_conflito(data, hora_inicio, hora_fim, pessoa_id, escala_id=id):
        return "⚠️ Erro: O profissional já possui um plantão que intersecta com este horário!"

    cursor.execute("""
        UPDATE escalas 
        SET data=?, hora_inicio=?, hora_fim=?, pessoa_id=?, atividade_id=? 
        WHERE id=?
    """, (data, hora_inicio, hora_fim, pessoa_id, atividade_id, id))
    conn.commit()
    return "Escala atualizada com sucesso!"

@eel.expose
def deletar_escala(id):
    cursor.execute("DELETE FROM escalas WHERE id=?", (id,))
    conn.commit()
    return f"Escala excluída!"

@eel.expose
def listar_escalas():
    cursor.execute("""
    SELECT e.data, e.hora_inicio, e.hora_fim, p.nome, a.descricao, e.id
    FROM escalas e
    JOIN pessoas p ON e.pessoa_id = p.id
    JOIN atividades a ON e.atividade_id = a.id
    """)
    return cursor.fetchall()