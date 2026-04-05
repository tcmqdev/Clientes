// 1. Seleção de elementos do DOM
const clientList = document.querySelector('#listaClientes');
const addButton = document.querySelector('#add');
const nameInput = document.querySelector('#cliente');
const emailInput = document.querySelector('#email');

// ATENÇÃO: A URL do CrudCrud expira em 24h. Se der erro 404, gere uma nova no site deles.
const apiUrl = 'https://crudcrud.com/api/610c3662b6f841109188ca3b6b40757a/clients';

/**
 * Função para criar o botão de excluir e gerenciar o DELETE na API
 */
function addDeleteButton(li, clientId) {
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Excluir';
    deleteBtn.style.marginLeft = '15px';
    deleteBtn.style.backgroundColor = '#dc3545'; // Vermelho para excluir
    
    deleteBtn.addEventListener('click', () => {
        fetch(`${apiUrl}/${clientId}`, { method: 'DELETE' })
            .then(response => {
                if (response.ok) {
                    li.remove();
                } else {
                    console.error('Erro ao deletar no servidor');
                }
            })
            .catch(error => console.error('Erro de rede ao deletar:', error));
    });
    li.appendChild(deleteBtn);
}

/**
 * Função para colocar um cliente na lista visual (HTML)
 */
function renderClient(client) {
    const li = document.createElement('li');
    li.textContent = `${client.name} - ${client.email}`;
    addDeleteButton(li, client._id);
    clientList.appendChild(li);
}

/**
 * LISTAR (GET): Busca todos os clientes cadastrados ao carregar a página
 */
function carregarClientes() {
    clientList.innerHTML = ''; 
    fetch(apiUrl)
        .then(response => response.json())
        .then(data => {
            if (Array.isArray(data)) {
                data.forEach(client => renderClient(client));
            }
        })
        .catch(error => console.error('Erro ao carregar lista:', error));
}

/**
 * CADASTRAR (POST): Valida e salva um novo cliente
 */
addButton.addEventListener('click', () => {
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    
    if (!name || !email) {
        alert("Por favor, preencha nome e e-mail!");
        return;
    }

    // Passos: 1. Pega lista atual -> 2. Valida e-mail -> 3. Faz o POST
    fetch(apiUrl)
        .then(response => response.json())
        .then(data => {
            // Validação de e-mail duplicado no front-end
            const emailExiste = data.some(c => c.email.toLowerCase() === email.toLowerCase());
            
            if (emailExiste) {
                alert("Erro: Este e-mail já está cadastrado!");
                throw new Error("E-mail duplicado"); // Interrompe a cadeia do .then
            }

            // Se chegou aqui, o e-mail é novo. Fazemos o POST.
            return fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email })
            });
        })
        .then(response => {
            if (response && response.ok) return response.json();
        })
        .then(novoCliente => {
            if (novoCliente) {
                renderClient(novoCliente);
                // Limpa os campos após o sucesso
                nameInput.value = '';
                emailInput.value = '';
                nameInput.focus();
            }
        })
        .catch(error => {
            if (error.message !== "E-mail duplicado") {
                console.error('Erro na operação:', error);
            }
        });
});

// Inicialização: carrega os dados assim que o script é lido
carregarClientes();
