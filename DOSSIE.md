# Soberania Financeira — Dossiê

## O que é

Aplicação web doméstica de gestão financeira da casa: orçamento por ciclo (dia 13 ao dia 12 do mês seguinte), notas/cupons, agenda, despesas fixas, lembretes, vouchers, categorias por cor e relatórios com filtros, CSV e impressão/PDF.

Identidade: verde, simples, de uso em casa — não é aplicativo de banco. O Soberania trata de **valores**; o Estoque EMOHOUSE trata de **itens/despensa**. O cupom fiscal é a ponte futura entre os dois.

## Estado atual — v1.1 (Parte 1 do refinamento, 2026-12-18)

Parte 1 foi fundação, sem mudar a regra financeira nem a base de dados:

- **Compatibilidade total**: dados continuam em `localStorage` na chave `sf_1000` (tema em `sf_theme`); backups antigos importam; migração automática completa campos faltantes sem apagar nada. Base ilegível é preservada em chave separada antes de começar limpa.
- **Segurança de exibição**: todo dado do usuário injetado via `innerHTML` passa por `esc()`; argumentos inline usam `encArg()/decArg()`; cores e imagens passam por `safeColor()/safeImg()`; CSV usa `csvCell()` com proteção contra fórmula de planilha. Nenhum ID ou função da v1.0 foi removido.
- **Diálogos próprios**: zero `alert/confirm/prompt` nativos. Avisos viram toast; confirmações viram modal acessível com X, Cancelar e botão de ação; limpar dados exige digitar **APAGAR**. Modais empilham por ordem de abertura (`modalStack`), Esc e clique fora fecham só o do topo (confirmação não fecha clicando fora).
- **Desfazer**: exclusões de nota, voucher, despesa fixa, lembrete, categoria e usuário oferecem “Desfazer” no toast. Limpar dados não tem desfazer (por isso exige digitar APAGAR).
- **Acessibilidade**: labels/aria-label nos campos, `aria-pressed` em temas e modo de relatório, `aria-current` na navegação, foco visível, alvos de toque de pelo menos 44px nos controles principais, zoom liberado, `prefers-reduced-motion` respeitado.
- **PWA instalável/offline**: `manifest.webmanifest`, `sw.js` versionado (v1.1), ícones SVG verdes. O service worker cacheia só o app e o CDN do Tailwind — nunca dados do usuário. Instruções de instalação Android/iPhone em Ajustes; aviso quando há nova versão.
- **Despesas fixas claras no orçamento**: o cálculo principal foi preservado (disponível = orçamento − notas do ciclo). A tela inicial e os Detalhes do Saldo mostram separadamente “Despesas fixas do ciclo” (soma das fixas mensais) e “Disponível após fixas”. Se um dia as fixas devem entrar no cálculo principal, isso é decisão do Fábio, não mudança silenciosa.
- **Chave NFC-e inteligente**: valida 44 dígitos, UF, mês e dígito verificador; mostra modelo/UF/mês/número; link “Consultar NFC-e” aponta para a SEFAZ do estado emissor (SC com chave preenchida; demais portais oficiais conhecidos; fallback Portal Nacional da NF-e). Chave inválida avisa, mas a nota salva mesmo assim para corrigir depois.
- **Foto opcional**: texto no formulário deixa claro que a chave é o registro durável; botões “Remover fotos (manter a chave)” no formulário e no detalhe, com desfazer. Salvar com armazenamento cheio avisa em vez de falhar em silêncio.
- **Importação segura**: valida formato, pede confirmação antes de substituir, guarda cópia da base anterior em `sf_1000_antes_importar` quando cabe, e arquivo inválido não altera nada.

Limitações honestas da Parte 1: ícones são SVG (publicação via conector só aceita texto UTF-8; PNG pode ser adicionado depois para o prompt de instalação mais rígido do Chrome); consulta NFC-e de alguns estados pode pedir captcha ou colar a chave; testes foram automatizados com stubs, sem aparelho real.

## Regras de continuidade

1. Não remover IDs/funções nem quebrar `sf_1000`/backups sem migração documentada.
2. App em `index.html` único + apenas `sw.js`, `manifest.webmanifest` e ícones como auxiliares (mesma exceção do EMOHOUSE).
3. Tailwind via CDN; visual doméstico/minimalista, compacto, português brasileiro, temas verde/azul/preto-e-branco funcionando.
4. Modais com X + Fechar/Cancelar; empilhamento por `modalStack`; nada de diálogo nativo.
5. Foto de cupom opcional/temporária; chave de acesso + consulta é o registro durável.
6. Subir a versão em `sw.js` a cada publicação para o PWA atualizar.
7. Não mudar regra financeira silenciosamente: mostrar separado e documentar.

## Roteiro das próximas partes (combinado com Fábio, parte por parte)

- **Parte 2 — Sincronização**: Supabase na mesma casa do EMOHOUSE, login por pessoa (Fábio, Bruna, Dollinho e quem mais conectar), PIN por pessoa no aparelho, offline preservado, exportação JSON/CSV como rede de segurança.
- **Parte 3 — Cupons completos**: colar cupom inteiro e script Tampermonkey na consulta NFC-e; destino Só Soberania / Só EMOHOUSE / Ambos com prévia; itens do cupom como registro recolhível no Soberania (sem virar cadastro de produtos); categorias financeiras separadas das da despensa; chave de 44 dígitos contra duplicidade.
- **Parte 4 — Refinamentos financeiros**: o que Fábio listar usando de verdade (ciclo configurável, fixas no cálculo se ele decidir, relatórios, vouchers, agenda), sempre um item por vez.
- **Futuro — Sistema único EMOHOUSE**: depois do Soberania refinado e da ponte de cupons, unir Finanças + Despensa + Casa + Automações + Mais num sistema só, com login único. Não começar antes das partes anteriores.
