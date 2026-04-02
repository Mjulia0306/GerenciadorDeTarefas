//define o endereço do servidor backend onde as requisições enviadas
const API_URL = "http://localhost:3000";

//** 
//Função para alterar entre as seções (telas) do sistema.
//O uso do async permite que a função espere por respostas no banco de dados
async function showSection(id) {
//Esconde todas as seções antes mostrar a desejada
    document.querySelectorAll('main section').forEach(s => s.style.display = 'none');
//torna visível a seção correspondente ao ID passado
    document.getElementById(id).style.display='block';
//Dependendo da tela aberta dispara a função para carregar os dados atualizados
    if(id === 'gerenciar') 
    renderKanban(); //se for a tela principal, carrega os cartões
    if(id === 'cadastro-tarefa')
     updateUserSelect(); //Se for cadastro, carrega a lista de usuários
}

//Evento de submissão di formulário de Cadastro de Usuário
//Usa "e.preventDefault()" para evitar que a página recarregue
document.getElementById('form-usuario').onsubmit = async (e) => {e.preventDefault();
    const nome = document.getElementById
    ('user-nome').value;
    const email = document.getElementById
    ('user-email').value;

    //Validação simples de email(Exigência comum em lógica de programação)
    if(!email.includes('@')) return alert ("Email inválido");

    //Faz uma requisição POST para enviar o novo usuário ao backend
    const response = await fetch(`${API_URL}/usuarios`, {
        method: 'POST',
        headers: { 'Content-Type':'application/json' }, //Informa que o corpo que é um JSON
        body: JSON.stringify({ nome, email })//Converte o objeto Javascript em texto JSON
    });

    if (response.ok) {
        alert("Cadastro concluído com sucesso");
        e.target.reset(); //Limpa os campos após o sucesso
    }
};

//Evento de submissão do formulário de Cadastro de Tarefas
document.getElementById('form-tarefa').onsubmit = async (e) => {e.preventDefault();

    //captura os valores dos inputs do formulário
    const taskData = {
        id_usuario: document.getElementById('task-usuario').value, 
        descricao: document.getElementById('task-desc').value,
        setor:  document.getElementById('task-setor').value,
        prioridade:  document.getElementById('task-prioridade').value
    };

    //Envia os dados da tarefa para o backend
    const response = await fetch(`${API_URL}/tarefas`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(taskData)
});

if (response.ok) {
    alert("Cadastro concluído com sucesso");
    e.target.reset(); 
    showSection("gerenciar"); //Redireciona o usuário para a tela do Kanban
}
};

//Função que busca a tarefas no MySQL e cria os elementos visuais(Cards)
async function renderKanban() {
//busca a lista de tarefas através de uma requisição
    const response = await fetch(`${API_URL}/tarefas`);
    const tarefas = await response.json(); //Transforma a resposta em um array de objetos
//Mapeia os IDs das colunas HTML de acordo com os status da tarefa 
    const cols = {'a fazer': 'col-a-fazer', 'fazendo': 'col-fazendo', 'pronto': 'col-pronto'};
//Limpa o conteúdo de todas as colunas antes de renderizar para não duplicar
 Object.values(cols).forEach(id => document.querySelector(`#${id} .cards`).innerHTML = '');
//Percorre cada tarefa vindo do banco e criar o HTML do cartão
tarefas.forEach(t => {
    const card = document.createElement('div');
card.className = 'card';
card.innerHTML = `<p><strong>Descrição:</strong> ${t.descricao}</p>
<p><strong>Setor:</strong> ${t.setor}</p>
<p><strong>Prioridade:</strong> ${t.prioridade}</p>
<p><strong>Vinculado a:</strong> ${t.usuario_nome}</p>
<div class="card-btns">
<button onclick="deleteTask(${t.id_tarefa})">Excluir</button>

<select onchange ="updateStatus(${t.id_tarefa}, this.value)">
<option value="a fazer" ${t.status_tarefa === 'a fazer' ? 'selected' : ''}>A Fazer</option>
<option value="fazendo" ${t.status_tarefa === 'fazendo' ? 'selected' : ''}>Fazendo</option>
<option value="pronto" ${t.status_tarefa === 'pronto' ? 'selected' : ''}>Pronto</option>
</select> 
</div>
`;
//Adiciona o card criado dentro da coluna correta
document.querySelector(`#${cols[t.status_tarefa]} .cards`).appendChild(card);
});
}

//Atualiza o status de uma tarefa no banco de dados(Ex: Mover para "fazendo")
//Usa o método PUT para edição
async function updateStatus(id, newStatus) {
    await fetch(`${API_URL}/tarefas/${id}`, {
        method: 'PUT', 
        headers: { 'Content-Type': 'application/json'}, body: JSON.stringify({ status: newStatus })
    });
    
    renderKanban();
}
//Atualiza a visualização do Kanban

//Remove uma tarefa do banco de dados após a confirmação do usuário
//Exibir janela de confirmação antes de apagar.
async function deleteTask(id) {
    if(confirm ("Confirma a exclusão")){
         await fetch(`${API_URL}/tarefas/${id}`, {
    //Método para remoção de dados
    method: "DELETE"
        });
        renderKanban();
    }
}

//Busca a lista de usuários do banco para preencher o campo <select> do formulario </select>
//Garante atribuição a tarefas de usuários existentes
async function updateUserSelect() {
    const response = await fetch(`${API_URL}/usuarios`);
    const usuarios = await response.json();
    const select = document.getElementById('task-usuario');
//Mapeia o array de usuário para criar elementos <option> no HTML

    select.innerHTML = usuarios.map(u => `<option value="${u.id}">${u.nome}</option>`).join('');
    
}

//Configuração inicial:O sistema sempre começa exibindo a tela de Gerenciamento(Kanban)
showSection("gerenciar");