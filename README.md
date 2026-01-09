# Presync

## 📝 Sobre o Projeto

O Presync é um sistema de gerenciamento de presença que utiliza geolocalização para registrar a presença dos alunos em eventos acadêmicos. O sistema verifica a localização do aluno no momento do check-in para garantir que ele esteja realmente presente no local do evento.

### 🚀 Funcionalidades Principais

- Registro de presença por geolocalização
- Painel administrativo para professores
- Portal do aluno para visualização de eventos
- Sistema de autenticação e autorização por perfis
- Verificação de distância do local do evento

### 🛠️ Tecnologias Utilizadas

#### Backend
- Python 3.x
- Django REST Framework
- PostgreDB (banco de dados)
- JWT para autenticação

#### Frontend
- React + TypeScript
- Vite
- React Router DOM
- Lucide React (ícones)
- React Toastify (notificações)
- Tailwind CSS (estilização)

## 💻 Instalação e Configuração

### Requisitos
- Python 3.x
- Node.js (versão LTS recomendada)
- npm ou yarn
- Git

### Backend (Django)

#### Windows
```bash
# Clone o repositório
git clone https://github.com/FelpsSantosx/Presync.git
cd Presync/Backend

# Crie e ative o ambiente virtual
python -m venv venv
.\venv\Scripts\activate

# Instale as dependências
pip install -r requirements.txt

# Execute as migrações
python manage.py migrate

# Inicie o servidor
python manage.py runserver
```

#### Linux/MacOS
```bash
# Clone o repositório
git clone https://github.com/FelpsSantosx/Presync.git
cd Presync/Backend

# Crie e ative o ambiente virtual
python3 -m venv venv
source venv/bin/activate

# Instale as dependências
pip install -r requirements.txt

# Execute as migrações
python manage.py migrate

# Inicie o servidor
python manage.py runserver
```

### Frontend (React + Vite)

#### Windows/Linux/MacOS
```bash
# Acesse a pasta do frontend
cd Presync/Frontend

# Instale as dependências
npm install

# Configure as variáveis de ambiente
# Crie um arquivo .env na raiz do projeto Frontend com:
VITE_API_BASE=http://127.0.0.1:8000

# Inicie o servidor de desenvolvimento
npm run dev
```

## 🚨 Configuração do Ambiente de Desenvolvimento

### Variáveis de Ambiente

#### Backend (Django)
Por padrão, o Django está configurado para ambiente de desenvolvimento. Para produção, ajuste as variáveis no arquivo `settings.py`.

#### Frontend (React)
Crie um arquivo `.env` na pasta Frontend com as seguintes variáveis:
```env
VITE_API_BASE=http://127.0.0.1:8000
```

## 👥 Perfis de Usuário

O sistema possui três tipos de perfis:
- **Administrador**: Acesso completo ao sistema
- **Professor**: Gerenciamento de turmas e eventos
- **Aluno**: Visualização de eventos e registro de presença

## 📱 Uso do Sistema

1. Faça login com suas credenciais
2. Dependendo do seu perfil, você terá acesso a diferentes funcionalidades
3. Para registrar presença (aluno):
   - Acesse o portal do aluno
   - Localize o evento desejado
   - Clique em "Fazer Check-in"
   - Permita o acesso à sua localização quando solicitado

