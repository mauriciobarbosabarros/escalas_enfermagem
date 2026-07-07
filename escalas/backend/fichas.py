import eel
from database import cursor, conn

@eel.expose
def salvar_ficha(dados):
    try:
        cursor.execute("""
            INSERT INTO fichas_verificacao (
                data_registro, nome_crianca, sobrenome_crianca, data_nascimento,
                nome_cuidador, parentesco, endereco,
                obs_movimentos, obs_conforto, obs_correcao,
                perg_brincar, perg_conversar, perg_sorrir, perg_aprendizado,
                data_retorno
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            dados['data'],                 # Mapeia para data_registro
            dados['nome_crianca'], 
            dados['sobrenome_crianca'], 
            dados['data_nascimento'],      # 🔥 Corrigido: usando a data real do calendário
            dados['nome_cuidador'], 
            dados['parentesco'], 
            dados['endereco'],
            dados['obs_movimentos'], 
            dados['obs_conforto'], 
            dados['obs_correcao'],
            dados['perg_brincar'], 
            dados['perg_conversar'], 
            dados['perg_sorrir'], 
            dados['perg_aprendizado'],
            dados['data_retorno']          # 🔥 Corrigido: usando a data real do calendário
        ))
        conn.commit()
        return "Ficha de Verificação salva com sucesso!"
    except Exception as e:
        return f"⚠️ Erro ao salvar ficha: {str(e)}"

@eel.expose
def listar_fichas():
    try:
        cursor.execute("""
            SELECT id, data_registro, nome_crianca, sobrenome_crianca, data_nascimento, 
                   nome_cuidador, parentesco, endereco, obs_movimentos, obs_conforto, 
                   obs_correcao, perg_brincar, perg_conversar, perg_sorrir, perg_aprendizado, 
                   data_retorno 
            FROM fichas_verificacao
            ORDER BY id DESC
        """)
        return cursor.fetchall()
    except Exception as e:
        print(f"Erro ao listar fichas: {str(e)}")
        return []