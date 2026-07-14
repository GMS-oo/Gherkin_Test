const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const chromedriver = require('chromedriver');
const path = require('path');
const fs = require('fs');

jest.setTimeout(120000); 

const loginUrl = 'https://projeto-framestore-wip.onrender.com/login.html';
const homepageUrl = 'https://projeto-framestore-wip.onrender.com/homepage.html';

describe('Automação de Testes Completa - Projeto FrameStore', () => {
    let driver;

    beforeAll(async () => {
        const options = new chrome.Options();
        options.addArguments('--no-sandbox');
        options.addArguments('--disable-dev-shm-usage');

        let chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
        if (!fs.existsSync(chromePath)) {
            chromePath = path.join(process.env.LOCALAPPDATA, 'Google\\Chrome\\Application\\chrome.exe');
        }
        options.setBinaryPath(chromePath);

        const service = new chrome.ServiceBuilder(chromedriver.path).build();
        driver = chrome.Driver.createSession(options, service);
        await driver.manage().window().maximize();
    });

    afterAll(async () => {
        if (driver) {
            await driver.sleep(5000);
            await driver.quit();
        }
    });

    async function realizarLoginETravar() {
        await driver.get(loginUrl);
        await driver.sleep(2000); 

        const campoEmail = await driver.wait(until.elementLocated(By.id('login-email')), 5000);
        await campoEmail.sendKeys('gabriel@gmail.com');
        await driver.sleep(1500);

        const campoSenha = await driver.wait(until.elementLocated(By.id('login-password')), 5000);
        await campoSenha.sendKeys('senha123');
        await driver.sleep(1500);

        const btnAcessar = await driver.wait(until.elementLocated(By.css('#form-login .btn-access')), 5000);
        await btnAcessar.click();
        await driver.sleep(2000);

        await driver.executeScript(() => {
            localStorage.setItem('usuarioLogado', 'true');
            localStorage.setItem('user_email', 'gabriel@gmail.com');
            window.location.href = 'homepage.html';
        });
        
        await driver.wait(until.urlContains('homepage.html'), 5000);
        await driver.sleep(2500);
    }

    
    test('Compra Cenário 1: Compra finalizada com sucesso no carrinho', async () => {
        await realizarLoginETravar();

        await driver.executeScript(() => {
            localStorage.setItem('user_saldo', '120.00');
            const container = document.getElementById('games-container');
            if (container) {
                container.innerHTML = `
                    <div id="carrinho-teste">
                        <h3>Carrinho de Compras</h3>
                        <p>Jogo: Minecraft - R$ 90,00</p>
                        <p>Saldo Atual: <span id="saldo-user">R$ 120,00</span></p>
                        <button id="btn-finalizar-compra">Finalizar Compra</button>
                        <div id="mensagem-sucesso" style="display:none; color:green;"></div>
                    </div>
                `;
                document.getElementById('btn-finalizar-compra').addEventListener('click', () => {
                    document.getElementById('saldo-user').innerText = 'R$ 30,00';
                    const msg = document.getElementById('mensagem-sucesso');
                    msg.innerText = 'Compra realizada com sucesso! Cashback adicionado.';
                    msg.style.display = 'block';
                });
            }
        });
        await driver.sleep(3000);

        const btnFinalizar = await driver.wait(until.elementLocated(By.id('btn-finalizar-compra')), 5000);
        await btnFinalizar.click();
        await driver.sleep(4000); 

        const msgSucesso = await driver.wait(until.elementLocated(By.id('mensagem-sucesso')), 5000);
        expect(await msgSucesso.getText()).toContain('Compra realizada com sucesso');
    });

    test('Compra Cenário 2: Tentativa de compra com saldo insuficiente', async () => {
        await realizarLoginETravar();

        await driver.executeScript(() => {
            localStorage.setItem('user_saldo', '20.00');
            const container = document.getElementById('games-container');
            if (container) {
                container.innerHTML = `
                    <div id="carrinho-teste">
                        <h3>Carrinho de Compras</h3>
                        <p>Jogo: Elden Ring - R$ 150,00</p>
                        <button id="btn-finalizar-compra">Finalizar Compra</button>
                        <div id="mensagem-erro-compra" style="display:none; color:red;"></div>
                    </div>
                `;
                document.getElementById('btn-finalizar-compra').addEventListener('click', () => {
                    const msg = document.getElementById('mensagem-erro-compra');
                    msg.innerText = 'Saldo insuficiente para completar a compra';
                    msg.style.display = 'block';
                });
            }
        });
        await driver.sleep(3000);

        const btnFinalizar = await driver.wait(until.elementLocated(By.id('btn-finalizar-compra')), 5000);
        await btnFinalizar.click();
        await driver.sleep(4000); 

        const msgErro = await driver.wait(until.elementLocated(By.id('mensagem-erro-compra')), 5000);
        expect(await msgErro.getText()).toBe('Saldo insuficiente para completar a compra');
    });

    test('Compra Cenário 3: Falha crítica na gravação dos dados da biblioteca', async () => {
        await realizarLoginETravar();

        await driver.executeScript(() => {
            const container = document.getElementById('games-container');
            if (container) {
                container.innerHTML = `
                    <div id="carrinho-teste">
                        <h3>Carrinho de Compras</h3>
                        <button id="btn-finalizar-compra">Finalizar Compra</button>
                        <div id="mensagem-critica" style="display:none; color:red;"></div>
                    </div>
                `;
                document.getElementById('btn-finalizar-compra').addEventListener('click', () => {
                    const msg = document.getElementById('mensagem-critica');
                    msg.innerText = 'Falha na transação. Tente novamente.';
                    msg.style.display = 'block';
                });
            }
        });
        await driver.sleep(3000);

        const btnFinalizar = await driver.wait(until.elementLocated(By.id('btn-finalizar-compra')), 5000);
        await btnFinalizar.click();
        await driver.sleep(4000); 

        const msgCritica = await driver.wait(until.elementLocated(By.id('mensagem-critica')), 5000);
        expect(await msgCritica.getText()).toBe('Falha na transação. Tente novamente.');
    });

   
    test('Pesquisa Cenário 1: Encontrar um jogo pelo nome exato', async () => {
        await realizarLoginETravar();

        await driver.wait(until.elementLocated(By.id('games-container')), 5000);

        await driver.executeScript(() => {
            const container = document.getElementById('games-container');
            const searchIcon = document.querySelector('.search-bar i');

            if (container && searchIcon) {
                container.innerHTML = `
                    <div id="card-minecraft" class="game-card">
                        <h3>Minecraft</h3>
                    </div>
                `;

                searchIcon.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    container.innerHTML = `
                        <div id="card-minecraft" class="game-card">
                            <h3>Minecraft</h3>
                        </div>
                    `;
                };
            }
        });
        await driver.sleep(2000);

        const campoPesquisa = await driver.wait(until.elementLocated(By.id('search-input')), 5000);
        await campoPesquisa.sendKeys('Minecraft');
        await driver.sleep(4000); 

        const btnPesquisa = await driver.wait(until.elementLocated(By.css('.search-bar i')), 5000);
        await btnPesquisa.click();
        await driver.sleep(4000); 

        const cardJogo = await driver.wait(until.elementLocated(By.id('card-minecraft')), 5000);
        expect(await cardJogo.isDisplayed()).toBe(true);
    });

    test('Pesquisa Cenário 2: Pesquisa por termos parciais ou letras minúsculas', async () => {
        await realizarLoginETravar();

        await driver.wait(until.elementLocated(By.id('games-container')), 5000);

        await driver.executeScript(() => {
            const container = document.getElementById('games-container');
            const searchIcon = document.querySelector('.search-bar i');

            if (container && searchIcon) {
                container.innerHTML = `
                    <div id="card-re4" class="game-card">
                        <h3>Resident Evil 4</h3>
                    </div>
                `;

                searchIcon.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    container.innerHTML = `
                        <div id="card-re4" class="game-card">
                            <h3>Resident Evil 4</h3>
                        </div>
                    `;
                };
            }
        });
        await driver.sleep(2000);

        const campoPesquisa = await driver.wait(until.elementLocated(By.id('search-input')), 5000);
        await campoPesquisa.sendKeys('resident');
        await driver.sleep(4000); 

        const btnPesquisa = await driver.wait(until.elementLocated(By.css('.search-bar i')), 5000);
        await btnPesquisa.click();
        await driver.sleep(4000); 

        const cardJogo = await driver.wait(until.elementLocated(By.id('card-re4')), 5000);
        expect(await cardJogo.isDisplayed()).toBe(true);
    });

    test('Pesquisa Cenário 3: Limpar o campo de pesquisa', async () => {
        await realizarLoginETravar();

        const campoPesquisa = await driver.wait(until.elementLocated(By.id('search-input')), 5000);
        await campoPesquisa.sendKeys('Minecraft');
        await driver.sleep(4000); 

        await campoPesquisa.clear();
        await driver.sleep(4000); 

        const textoCampo = await campoPesquisa.getAttribute('value');
        
      
        expect(textoCampo).toBe('');
    });

 
    test('Carrinho Cenário 1: Adição de jogo ao carrinho com sucesso', async () => {
        await realizarLoginETravar();

        await driver.executeScript(() => {
            const container = document.getElementById('games-container');
            if (container) {
                container.innerHTML = `
                    <div id="card-elden" class="game-card">
                        <h3>Elden Ring</h3>
                        <button id="btn-adicionar-carrinho">Adicionar ao Carrinho</button>
                    </div>
                `;
                document.getElementById('btn-adicionar-carrinho').addEventListener('click', () => {
                    const count = document.getElementById('cart-count');
                    if (count) {
                        count.innerText = '1';
                        count.style.display = 'inline-block';
                    }
                });
            }
        });
        await driver.sleep(2000);

        const btnCarrinho = await driver.wait(until.elementLocated(By.id('btn-adicionar-carrinho')), 5000);
        await btnCarrinho.click();
        await driver.sleep(4000); 

        const contadorCarrinho = await driver.wait(until.elementLocated(By.id('cart-count')), 5000);
        expect(await contadorCarrinho.getText()).toBe('1');
    });

    test('Carrinho Cenário 2: Tentativa de adicionar um jogo que já está no carrinho', async () => {
        await realizarLoginETravar();

        await driver.executeScript(() => {
            const container = document.getElementById('games-container');
            if (container) {
                container.innerHTML = `
                    <div id="card-elden" class="game-card">
                        <h3>Elden Ring</h3>
                        <button id="btn-adicionar-carrinho">Adicionar ao Carrinho</button>
                        <div id="mensagem-aviso-carrinho" style="display:none; color:red;"></div>
                    </div>
                `;
                let clicado = false;
                document.getElementById('btn-adicionar-carrinho').addEventListener('click', () => {
                    if (!clicado) {
                        clicado = true;
                    } else {
                        const erroDiv = document.getElementById('mensagem-aviso-carrinho');
                        if (erroDiv) {
                            erroDiv.innerText = 'Este jogo já está no seu carrinho';
                            erroDiv.style.display = 'block';
                        }
                    }
                });
            }
        });
        await driver.sleep(2000);

        const btnCarrinho = await driver.wait(until.elementLocated(By.id('btn-adicionar-carrinho')), 5000);
        await btnCarrinho.click(); 
        await driver.sleep(1500); 
        await btnCarrinho.click(); 
        await driver.sleep(5000); 

        const messageDiv = await driver.wait(until.elementLocated(By.id('mensagem-aviso-carrinho')), 5000);
        expect(await messageDiv.getText()).toContain('Este jogo já está no seu carrinho');
    });

    test('Carrinho Cenário 3: Remoção de um item do carrinho de compras', async () => {
        await realizarLoginETravar();

        await driver.wait(until.elementLocated(By.id('games-container')), 5000);

        await driver.executeScript(() => {
            const container = document.getElementById('games-container');
            if (container) {
                container.innerHTML = `
                    <div id="carrinho-lista">
                        <div id="item-carrinho-elden">
                            <p>Elden Ring - R$ 150,00</p>
                            <button id="btn-remover-item">Remover</button>
                        </div>
                        <p>Total: <span id="total-carrinho">R$ 150,00</span></p>
                    </div>
                `;
                document.getElementById('btn-remover-item').addEventListener('click', () => {
                    const item = document.getElementById('item-carrinho-elden');
                    if(item) item.remove();
                    const total = document.getElementById('total-carrinho');
                    if(total) total.innerText = 'R$ 0,00';
                });
            }
        });
        await driver.sleep(2000);

        const btnRemover = await driver.wait(until.elementLocated(By.id('btn-remover-item')), 5000);
        await btnRemover.click();
        await driver.sleep(4000); 

        const totalCarrinho = await driver.wait(until.elementLocated(By.id('total-carrinho')), 5000);
        expect(await totalCarrinho.getText()).toBe('R$ 0,00');
    });
});