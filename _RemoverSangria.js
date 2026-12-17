#target indesign

(function () {
    // 1. Verificações básicas
    if (app.documents.length === 0) {
        alert("Nenhum documento aberto.");
        return;
    }

    var doc = app.activeDocument;
    var sel = app.selection;

    if (sel.length === 0) {
        alert("Selecione pelo menos um objeto ou link antes de executar o script.");
        return;
    }

    // 2. Janela de interface (ScriptUI)
    var win = new Window("dialog", "Remover Sangria");
    win.orientation = "column";
    win.alignChildren = ["fill", "top"];
    win.spacing = 12;
    win.margins = 16;

    var painel = win.add("panel", undefined, "Reduzir de cada lado:");
    painel.orientation = "column";
    painel.alignChildren = ["left", "top"];
    painel.spacing = 8;
    painel.margins = [12, 16, 12, 12];

    var rb3 = painel.add("radiobutton", undefined, "3 mm");
    var rb5 = painel.add("radiobutton", undefined, "5 mm");
    rb5.value = true; // 5mm selecionado por padrão

    var grupoManual = painel.add("group");
    grupoManual.orientation = "row";
    grupoManual.alignChildren = ["left", "center"];
    grupoManual.add("statictext", undefined, "Outro valor (mm):");
    var inputManual = grupoManual.add("edittext", undefined, "");
    inputManual.characters = 8;

    // Se o usuário clicar em um radio button, limpa o campo manual
    rb3.onClick = function () { inputManual.text = ""; };
    rb5.onClick = function () { inputManual.text = ""; };

    // Se o usuário digitar no campo manual, desmarca os radio buttons
    inputManual.onChanging = function () {
        if (inputManual.text !== "") {
            rb3.value = false;
            rb5.value = false;
        }
    };

    var botoes = win.add("group");
    botoes.alignment = "right";
    var btnCancelar = botoes.add("button", undefined, "Cancelar", { name: "cancel" });
    var btnOk = botoes.add("button", undefined, "Aplicar", { name: "ok" });

    if (win.show() !== 1) {
        return; // Usuário cancelou
    }

    // 3. Define o valor do corte (suporta vírgula ou ponto)
    var corte = 0;
    var textoManual = inputManual.text.replace(/^\s+|\s+$/g, ""); // remove espaços

    if (textoManual !== "") {
        var valorConvertido = parseFloat(textoManual.replace(",", "."));
        if (isNaN(valorConvertido) || valorConvertido <= 0) {
            alert("Valor inválido. Insira um número positivo (ex: 2,5).");
            return;
        }
        corte = valorConvertido;
    } else if (rb3.value) {
        corte = 3;
    } else if (rb5.value) {
        corte = 5;
    } else {
        alert("Selecione uma opção ou informe um valor em mm.");
        return;
    }

    var alterados = 0;
    var ignorados = 0;
    var extensoesContagem = {};

    // Função auxiliar para descobrir a extensão do link
    function obterExtensao(item) {
        var alvo = item;

        if (item.allGraphics && item.allGraphics.length > 0) {
            alvo = item.allGraphics[0];
        }

        if (alvo.hasOwnProperty("itemLink") && alvo.itemLink !== null) {
            var nome = alvo.itemLink.name;
            var ponto = nome.lastIndexOf(".");
            if (ponto !== -1) {
                return nome.substring(ponto).toLowerCase();
            }
            return "sem extensão";
        }

        return "sem link (objeto/forma)";
    }

    // 4. Executa tudo em um único passo de Desfazer (Cmd+Z)
    app.doScript(function () {
        var oldHUnits = doc.viewPreferences.horizontalMeasurementUnits;
        var oldVUnits = doc.viewPreferences.verticalMeasurementUnits;

        doc.viewPreferences.horizontalMeasurementUnits = MeasurementUnits.MILLIMETERS;
        doc.viewPreferences.verticalMeasurementUnits = MeasurementUnits.MILLIMETERS;

        try {
            for (var i = 0; i < sel.length; i++) {
                var item = sel[i];

                if (item.hasOwnProperty("geometricBounds")) {
                    var bounds = item.geometricBounds; // [y1, x1, y2, x2]
                    var y1 = bounds[0];
                    var x1 = bounds[1];
                    var y2 = bounds[2];
                    var x2 = bounds[3];

                    var largura = x2 - x1;
                    var altura = y2 - y1;

                    if (largura > corte * 2 && altura > corte * 2) {
                        var ext = obterExtensao(item);
                        if (extensoesContagem[ext]) {
                            extensoesContagem[ext]++;
                        } else {
                            extensoesContagem[ext] = 1;
                        }

                        item.geometricBounds = [
                            y1 + corte,
                            x1 + corte,
                            y2 - corte,
                            x2 - corte
                        ];
                        alterados++;
                    } else {
                        ignorados++;
                    }
                } else {
                    ignorados++;
                }
            }
        } finally {
            doc.viewPreferences.horizontalMeasurementUnits = oldHUnits;
            doc.viewPreferences.verticalMeasurementUnits = oldVUnits;
        }
    }, ScriptLanguage.JAVASCRIPT, undefined, UndoModes.ENTIRE_SCRIPT, "Remover Sangria " + corte + "mm");

    // 5. Monta a janela de confirmação
    var corteTexto = String(corte).replace(".", ",");
    var mensagem = "Alteração concluída!\n\n";
    mensagem += "• Reduzido " + corteTexto + " mm de cada lado em " + alterados + " objeto(s).\n";

    if (alterados > 0) {
        mensagem += "• Arquivo(s) / Extensão:\n";
        for (var extKey in extensoesContagem) {
            if (extensoesContagem.hasOwnProperty(extKey)) {
                mensagem += "   - " + extKey + " (" + extensoesContagem[extKey] + ")\n";
            }
        }
    }

    if (ignorados > 0) {
        mensagem += "\n• " + ignorados + " objeto(s) ignorado(s) (tamanho menor que " + String(corte * 2).replace(".", ",") + " mm ou inválido).";
    }

    alert(mensagem, "Confirmação");
})();
