import eel
from database import cursor, conn
import json

@eel.expose
def cadastrar_registro_geral(dados):
    try:
        cpf_limpo = ''.join(filter(str.isdigit, dados['cpf']))
        if len(cpf_limpo) != 11:
            return "⚠️ CPF deve conter 11 dígitos."

        # 1. Insere ou atualiza na tabela base 'pessoas'
        cursor.execute("SELECT nome_completo FROM pessoas WHERE cpf = ?", (cpf_limpo,))
        existe_pessoa = cursor.fetchone()
        
        if not existe_pessoa:
            cursor.execute("INSERT INTO pessoas (cpf, nome_completo, data_cadastro) VALUES (?, ?, ?)",
                           (cpf_limpo, dados['nome_completo'], dados['data_cadastro']))
        
        # 2. Insere dados específicos na tabela satélite correspondente
        if dados['categoria'] == 'paciente':
            cursor.execute("SELECT pessoa_cpf FROM pacientes WHERE pessoa_cpf = ?", (cpf_limpo,))
            if cursor.fetchone():
                return f"⚠️ Este CPF já está cadastrado como Paciente."
                
            cursor.execute("""
                INSERT INTO pacientes (pessoa_cpf, data_nascimento, nome_cuidador, parentesco, endereco)
                VALUES (?, ?, ?, ?, ?)
            """, (cpf_limpo, dados['data_nascimento'], dados['nome_cuidador'], dados['parentesco'], dados['endereco']))
            
        elif dados['categoria'] == 'profissional':
            cursor.execute("SELECT pessoa_cpf FROM profissionais_saude WHERE pessoa_cpf = ?", (cpf_limpo,))
            if cursor.fetchone():
                return f"⚠️ Este CPF já está cadastrado como Profissional de Saúde."
                
            cursor.execute("""
                INSERT INTO profissionais_saude (pessoa_cpf, funcao, hierarquia)
                VALUES (?, ?, ?)
            """, (cpf_limpo, dados['funcao'], dados['hierarquia']))
            
        conn.commit()
        return f"✅ Cadastro de {dados['categoria'].capitalize()} realizado com sucesso!"
        
    except Exception as e:
        conn.rollback()
        return f"❌ Erro ao salvar dados: {str(e)}"


