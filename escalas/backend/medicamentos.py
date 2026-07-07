import eel
from database import cursor, conn

@eel.expose
def listar_medicamentos():
    cursor.execute("""
        SELECT id, nome_comercial, composicao, ean,
               unidade_medida, quantidade,
               lote, classe_terapeutica,
               data_fabricacao, data_validade, controle
        FROM medicamentos
    """)
    return cursor.fetchall()

@eel.expose
def cadastrar_medicamento(nome, composicao, ean, unidade, quantidade,
                          lote, classe, fabricacao, validade, controle):
    cursor.execute("""
        INSERT INTO medicamentos 
        (nome_comercial, composicao, ean, unidade_medida, quantidade,
         lote, classe_terapeutica, data_fabricacao, data_validade, controle)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (nome, composicao, ean, unidade, quantidade,
          lote, classe, fabricacao, validade, controle))
    conn.commit()
    return "Medicamento cadastrado!"

@eel.expose
def atualizar_medicamento(id, nome, composicao, ean, unidade, quantidade,
                          lote, classe, fabricacao, validade, controle):
    cursor.execute("""
        UPDATE medicamentos SET
            nome_comercial=?,
            composicao=?,
            ean=?,
            unidade_medida=?,
            quantidade=?,
            lote=?,
            classe_terapeutica=?,
            data_fabricacao=?,
            data_validade=?,
            controle=?
        WHERE id=?
    """, (nome, composicao, ean, unidade, quantidade,
          lote, classe, fabricacao, validade, controle, id))
    conn.commit()
    return "Medicamento atualizado!"

@eel.expose
def deletar_medicamento(id):
    cursor.execute("DELETE FROM medicamentos WHERE id=?", (id,))
    conn.commit()
    return "Medicamento excluído!"