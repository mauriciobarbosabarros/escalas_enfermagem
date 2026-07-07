import sqlite3

# Conexão única compartilhada
conn = sqlite3.connect("escala.db", check_same_thread=False)
cursor = conn.cursor()

def init_db():
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS pessoas (
        cpf TEXT PRIMARY KEY,               -- Apenas números (id único global)
        nome_completo TEXT NOT NULL,
        data_cadastro TEXT NOT NULL
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS pacientes (
        pessoa_cpf TEXT PRIMARY KEY,
        data_nascimento TEXT NOT NULL,
        nome_cuidador TEXT,
        parentesco TEXT,
        endereco TEXT,
        FOREIGN KEY(pessoa_cpf) REFERENCES pessoas(cpf) ON DELETE CASCADE
    )
    """)


    cursor.execute("""
    CREATE TABLE IF NOT EXISTS profissionais_saude (
        pessoa_cpf TEXT PRIMARY KEY,
        funcao TEXT NOT NULL,               -- Ex: Enfermeiro, Médico, Técnico
        hierarquia TEXT NOT NULL,           -- Ex: Sênior, Júnior, Plantonista
        FOREIGN KEY(pessoa_cpf) REFERENCES pessoas(cpf) ON DELETE CASCADE
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS atividades (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        descricao TEXT NOT NULL UNIQUE
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS escalas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        data TEXT NOT NULL,
        hora_inicio TEXT NOT NULL,
        hora_fim TEXT NOT NULL,
        profissional_cpf TEXT NOT NULL,     -- Agora vincula pelo CPF do profissional
        atividade_id INTEGER NOT NULL,
        FOREIGN KEY(profissional_cpf) REFERENCES profissionais_saude(pessoa_cpf),
        FOREIGN KEY(atividade_id) REFERENCES atividades(id),
        UNIQUE(data, hora_inicio, hora_fim, profissional_cpf, atividade_id)           
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS medicamentos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome_comercial TEXT NOT NULL,
        composicao TEXT,
        ean TEXT,
        unidade_medida TEXT,
        quantidade INTEGER NOT NULL,
        lote TEXT,
        classe_terapeutica TEXT,
        data_fabricacao TEXT,
        data_validade TEXT,
        controle TEXT
    );
    """)

cursor.execute("""
    CREATE TABLE IF NOT EXISTS fichas_verificacao (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cpf_paciente TEXT NOT NULL,  -- 👈 Campo para vincular ao paciente
        data_registro TEXT NOT NULL,
        nome_crianca TEXT NOT NULL,
        sobrenome_crianca TEXT,
        data_nascimento TEXT NOT NULL,  
        nome_cuidador TEXT,
        parentesco TEXT,
        endereco TEXT,
        obs_movimentos TEXT,
        obs_conforto TEXT,
        obs_correcao TEXT,
        perg_brincar TEXT,
        perg_conversar TEXT,
        perg_sorrir TEXT,
        perg_aprendizado TEXT,
        data_retorno TEXT              
    );
    """)
conn.commit()
