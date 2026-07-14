#Funcionalidade : Sistema de Compras

#Cenário 1: Compra finalizada com sucesso no carrinho

Dado que: o usuário está logado, possui R$ 120,00 de saldo  e um jogo de R$ 90,00 no carrinho
Quando: acessar a página do carrinho e clicar no botão "Finalizar Compra"
Então: o sistema deve deduzir R$ 90,00 do saldo, mover o jogo para a biblioteca e adicionar cashback na conta

#Cenário 2: Tentativa de compra com saldo insuficiente

Dado que: o usuário está logado, possui R$ 20,00 de saldo e um jogo de R$ 150,00 no carrinho
Quando: clicar no botão "Finalizar Compra"
Então: o sistema deve impedir a transação e exibir a mensagem "Saldo insuficiente para completar a compra"

#Cenário 3: Falha crítica na gravação dos dados da biblioteca

Dado que: o usuário possui saldo suficiente e clica no botão "Finalizar Compra"
Quando: o banco de dados MySQL perder a conexão exatamente durante o processamento da inserção na biblioteca
Então: o sistema backend deve cancelar a operação, reverter o saldo e exibir a mensagem "Falha na transação. Tente novamente."


Funcionalidade : Barra de Pesquisa de Jogos

#Cenário 1: Encontrar um jogo pelo nome exato

Dado que: o usuário está na página inicial e quer encontrar o jogo "Minecraft"
Quando: ele digitar "Minecraft" na barra de pesquisa e clicar na lupa
Então: o sistema deve atualizar a tela exibindo apenas o card do jogo correspondente

#Cenário 2: Pesquisa por termos parciais ou letras minúsculas

Dado que: o catálogo possui o jogo "Resident Evil 4" cadastrado
Quando: o usuário digitar apenas "resident" em letras minúsculas na busca
Então: o sistema deve ser tolerante e listar o jogo na tela da mesma forma

#Cenário 3: Limpar o campo de pesquisa

Dado que: o usuário fez uma busca e a barra de pesquisa contém o texto digitado
Quando: ele clicar no botão "X" (limpar) dentro da barra de busca
Então: o sistema deve apagar o texto e voltar a exibir todos os jogos do catálogo normalmente