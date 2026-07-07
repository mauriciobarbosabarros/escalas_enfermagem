# 🏛️ Arquitetura da Aplicação - Gestão de Escalas e Medicamentos

Este documento descreve a estrutura arquitetural, o modelo de dados e o fluxo de comunicação do sistema. A aplicação utiliza uma arquitetura híbrida Desktop/Web habilitada pelo framework **Eel**, combinando a flexibilidade do frontend em HTML/CSS/JS com a robustez e persistência do backend em Python e SQLite.

---

## 📂 1. Estrutura de Pastas e Componentes

A aplicação segue o princípio de separação de conceitos (*Separation of Concerns*), isolando as regras de negócio em submódulos específicos para evitar arquivos inflados e acoplamento rígido.

```text
├── main.py                # Ponto de entrada (Inicializa o Eel e o Banco de Dados)
├── database.py            # Camada de persistência (Configuração e conexão do SQLite)
├── app_backend/           # Regras de Negócio e Endpoints Python (Módulos isolados)
│   ├── __init__.py        # Inicializador do pacote Python
│   ├── pessoas.py         # CRUD e lógica de Profissionais
│   ├── atividades.py      # CRUD e lógica de Atividades/Procedimentos
│   ├── escalas.py         # Lógica de alocação de plantões e validações
│   └── medicamentos.py    # Gestão de estoque e cálculo de alertas de validade
└── web/                   # Interface do Usuário (Frontend)
    ├── escalas.html         # Painel de controle / Home
    ├── pessoas.html       # Tela de gerenciamento de profissionais
    ├── atividades.html    # Tela de cadastro de atividades
    ├── medicamentos.html  # Painel de estoque de medicamentos com KPIs
    ├── menu.html          # Fragmento reutilizável do menu de navegação
    ├── style.css          # Estilização global e variáveis (Light/Dark Mode)
    └── js/                # Controladores JavaScript (Desacoplados por Contexto)
        ├── main.js        # Funções globais utilitárias (Toasts, Menu Dinâmico, Data)
        ├── pessoas.js     # Integração frontend da tela de Pessoas
        ├── atividades.js  # Integração frontend da tela de Atividades
        ├── escalas.js     # Algoritmo do gráfico de Gantt e filtros de plantão
        └── medicamentos.js# Lógica de exibição de alertas e badges de estoque
```