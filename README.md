# Scripts para Adobe InDesign

Automações e utilitários para diagramação no InDesign.

## Instalação
1. Baixe os arquivos `.jsx`.
2. Abra o painel de scripts no InDesign (`Window > Utilities > Scripts`).
3. Clique com o botão direito na pasta "User" e escolha "Reveal in Explorer/Finder".
4. Cole os scripts dentro dessa pasta.

## Lista de Scripts
* **LinkLayerManager.jsx:** Automatiza o controle de visibilidade de camadas em arquivos importados (PSD, AI, PDF). Permite selecionar quais layers do arquivo original devem aparecer no layout do InDesign sem precisar abrir o arquivo nativo ou acessar o menu "Object Layer Options" individualmente.
* **ResetLinkScale.jsx:** Redefine a escala horizontal e vertical dos links selecionados para exatos 100%. Corrige distorções acidentais e padroniza o tamanho das imagens importadas com um único clique.
* **_RemoverSangria.js:** Reduz a caixa delimitadora dos objetos ou links selecionados sem alterar a escala do conteúdo interno, ideal para remover sangrias de arquivos importados. Exibe uma janela de seleção com opções de 3 mm, 5 mm (padrão) ou valor manual (aceitando vírgula ou ponto) e, ao final, mostra uma confirmação listando as extensões dos arquivos alterados (.psd, .ai, .pdf, etc.).
* **_AddSangria.js:** Expande a caixa delimitadora dos objetos ou links selecionados para fora sem alterar a escala do conteúdo interno, ideal para adicionar sangrias. Conta com uma janela de seleção com opções de 2,5 mm, 3 mm (padrão) ou valor manual (aceitando vírgula ou ponto) e exibe um resumo final confirmando a alteração e as extensões dos links afetados.
