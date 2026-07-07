import eel
from database import init_db

# Inicializa o banco de dados e cria as tabelas
init_db()

# Inicializa o Eel apontando para a pasta frontend
eel.init('web')

# Importa os submódulos para registrar as funções expostas no Eel
import backend.pessoas
import backend.atividades
import backend.escalas
import backend.medicamentos
import backend.fichas
import backend.cadastro_geral

# Inicia a interface
eel.start('escalas.html', size=(900, 600))