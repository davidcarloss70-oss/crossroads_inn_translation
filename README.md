# Crossroads Inn Anniversary Edition - Ferramentas de Tradução PT-BR

Este repositório contém o conjunto de ferramentas, scripts e cache de tradução desenvolvidos em **Node.js** para realizar a engenharia reversa, extração, tradução automática e injeção do pacote de idiomas **Português do Brasil (PT-BR)** no jogo **Crossroads Inn Anniversary Edition** (motor gráfico **Esenthel Engine**).

O objetivo deste projeto é fornecer uma infraestrutura que permita traduzir o jogo diretamente em seu arquivo binário de recursos principal (`Project.pak` de 14.2 GB), mantendo a integridade de offsets físicos e compatibilidade lógica.

---

## 1. O Que Foi Desenvolvido

1. **Engenharia Reversa da Codificação Esenthel (VLQ)**:
   * Mapeamos a estrutura matemática de compressão de comprimento de strings usada pela engine. Strings são prefixadas por um valor VLQ cujo **bit 6 (valor 64)** sinaliza se a string é codificada em Unicode (UTF-16 LE) ou ASCII (Windows-1252/UTF-8).
   * Desenvolvemos e validamos a codificação exata de tamanhos que eliminou os congelamentos (stuttering) de 5 em 5 segundos na tela título e introduções.

2. **Injeção de Menus, Interface e Lore (Blocos Textuais 1 e 2)**:
   * Desenvolvemos o script `extract_and_translate.js` para processar arquivos de configuração e textos de interface in-game (offsets de Bloco 1 e 2) contendo menus, nomes de conquistas, sandbox e lore de trabalhadores, aplicando um limitador de tamanho físico com preenchimento de bytes (padding de espaços) para preservar offsets.

3. **Injeção de Diálogos com Tratamento de Scripts Lua**:
   * Implementamos o `translate_dialogues.js` para decodificar diálogos, traduzi-los de forma acentuada em Windows-1252 e re-injetá-los no arquivo do jogo.
   * Criamos filtros inteligentes para detectar e ignorar códigos e scripts Lua embutidos nos blocos de diálogos, evitando corromper as lógicas e o comportamento in-game do motor.

4. **Tradução Automática de Pendências no Cache**:
   * Desenvolvemos um script que localizou e traduziu mais de 1700 falas que antes estavam presas em inglês devido a falsos positivos antigos na classificação de scripts, preenchendo falas que faltavam (como as introduções de Martyn).

---

## 2. Erros e Limitações Conhecidas

* **Avanço de Quests (Instabilidade)**:
  * Embora tenhamos limpado e restaurado mais de 500 chaves de variáveis de quest (como `Var("debtI",0)` e `Var("SideKnight")`) de volta para o inglês original no cache de tradução para que a engine Lua execute sem erros de sintaxe, o progresso das missões da campanha (especialmente a quest de pegar empréstimo) ainda apresenta travamento sob certas condições após diálogos iniciais.
  * O diário de missões não atualiza ou congela, possivelmente devido a outros arquivos de script ou dados de eventos não mapeados ou cuja injeção de strings gerou desalinhamento lógico.
  * **O modo Sandbox está operacional e traduzido**, mas a Campanha requer investigação adicional por parte da comunidade de modding.

---

## 3. Estrutura de Arquivos

* `config.json.template`: Modelo de configuração local para os caminhos do jogo.
* `extract_and_translate.js`: Script de extração e injeção do Bloco 1 e Bloco 2 (menus, sandbox, UI, workers).
* `translate_dialogues.js`: Script de injeção dos diálogos do jogo.
* `verify_dialogues_after_injection.js`: Validador físico que lê os blocos modificados do PAK e atesta se a decodificação de VLQ e acentos está 100% saudável.
* `pt_translation_cache.json`: Cache central contendo todas as strings traduzidas para o Português do Brasil.
* `dialogue_offsets.json`: Offsets e ponteiros dos 43 diálogos ativos conhecidos no arquivo `Project.pak`.
* `scratch_scripts/`: Pasta contendo dezenas de scripts experimentais, ferramentas de engenharia reversa de cabeçalho, decodificadores de hexadecimais e utilitários de limpeza de cache gerados durante o desenvolvimento.

---

## 4. Como Configurar e Executar

### Pré-requisitos
* **Node.js** (versão 18 ou superior instalada).

### Passo a Passo

1. **Configurar Caminhos**:
   * Renomeie o arquivo `config.json.template` na raiz do projeto para `config.json`.
   * Abra o `config.json` e insira o caminho correto da pasta `Bin` da instalação de seu jogo:
     ```json
     {
       "gameBinDir": "C:\\Program Files (x86)\\GOG Galaxy\\Games\\Crossroads Inn Anniversary Edition\\Bin"
     }
     ```

2. **Preparar Backup**:
   * Na pasta `Bin` do seu jogo, faça uma cópia do arquivo `Project.pak` original e renomeie-a para `Project - Copia.pak`.
   * **Importante**: Os scripts leem o backup limpo `Project - Copia.pak` e aplicam a injeção diretamente no `Project.pak` ativo do jogo.

3. **Executar Scripts**:
   * Para injetar menus, UI e lore de workers:
     ```bash
     npm run inject-menus
     ```
   * Para injetar diálogos:
     ```bash
     npm run inject-dialogues
     ```
   * Para validar a integridade física da injeção:
     ```bash
     npm run verify
     ```


