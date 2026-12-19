# Finanças EMOHOUSE — Dossiê

> **Nome e versão**: a área se chama **Finanças (EMOHOUSE)** e a Parte 4 é o lançamento **Finanças 1.0**. **Soberania Financeira** é o nome histórico do projeto; as versões **v1.1–v1.4** abaixo são o pré-lançamento. O repositório GitHub (`Fabinhooh/Soberania-Financeira`), a URL publicada e os dados (`sf_1000`, gaveta `finance_state`) **não foram renomeados** — nada quebra para quem já usa. Os arquivos de documentação mantêm o nome de arquivo histórico, com conteúdo atualizado.

## O que é

Aplicação web doméstica de gestão financeira da casa: orçamento por ciclo (padrão dia 13 ao dia 12 do mês seguinte, configurável), entradas, notas/cupons, compromissos do ciclo (fixas + parcelas de cartão/carnê + pagamentos futuros), caixinhas/reserva, agenda, lembretes, vouchers, categorias nome+cor e relatórios completos com exportação. Não é sistema bancário: não há contas, faturas nem dívidas — a alma continua sendo o orçamento do ciclo da casa.

Identidade: verde, simples, de uso em casa — não é aplicativo de banco. As Finanças tratam de **valores** (total, desconto, pagamento, banco, responsável, categoria financeira/cor); o Estoque EMOHOUSE trata de **matéria** (itens, quantidades, categoria da despensa, código de barras, validade). Categorias são separadas. Desde a v1.4 o cupom fiscal é a ponte entre os dois.

## Estado atual — Finanças 1.0 (Parte 4: refinamentos, lançamento, 2026-12-18)

A Parte 4 fecha os refinamentos financeiros e de interface aprovados por Fábio e lança o app como **Finanças 1.0**. Detalhe completo na seção “Parte 4” abaixo; o histórico do pré-lançamento (v1.1–v1.4, ainda como Soberania Financeira) continua em seguida.

## Histórico — v1.3 (ajuste de acesso, 2026-12-18)

A v1.1 (Parte 1) foi aprovada por Fábio (“Tudo perfeito!”) e a v1.2 (Parte 2) ligou a sincronização. A v1.3 é o ajuste de acesso pedido por Fábio: login de verdade como entrada, pessoa nova só por convite, offline rotulado, destino dos dados no primeiro login sem perder nada, medidor de armazenamento e recuperação de senha completa. A base `sf_1000` e a regra financeira não mudaram; o detalhe das partes anteriores continua abaixo como histórico.

Parte 1 foi fundação, sem mudar a regra financeira nem a base de dados:

- **Compatibilidade total**: dados continuam em `localStorage` na chave `sf_1000` (tema em `sf_theme`); backups antigos importam; migração automática completa campos faltantes sem apagar nada. Base ilegível é preservada em chave separada antes de começar limpa.
- **Segurança de exibição**: todo dado do usuário injetado via `innerHTML` passa por `esc()`; argumentos inline usam `encArg()/decArg()`; cores e imagens passam por `safeColor()/safeImg()`; CSV usa `csvCell()` com proteção contra fórmula de planilha. Nenhum ID ou função da v1.0 foi removido.
- **Diálogos próprios**: zero `alert/confirm/prompt` nativos. Avisos viram toast; confirmações viram modal acessível com X, Cancelar e botão de ação; limpar dados exige digitar **APAGAR**. Modais empilham por ordem de abertura (`modalStack`), Esc e clique fora fecham só o do topo (confirmação não fecha clicando fora).
- **Desfazer**: exclusões de nota, voucher, despesa fixa, lembrete, categoria e usuário oferecem “Desfazer” no toast. Limpar dados não tem desfazer (por isso exige digitar APAGAR).
- **Acessibilidade**: labels/aria-label nos campos, `aria-pressed` em temas e modo de relatório, `aria-current` na navegação, foco visível, alvos de toque de pelo menos 44px nos controles principais, zoom liberado, `prefers-reduced-motion` respeitado.
- **PWA instalável/offline**: `manifest.webmanifest`, `sw.js` versionado, ícones SVG verdes. O service worker cacheia só o app e o CDN do Tailwind — nunca dados do usuário. Instruções de instalação Android/iPhone em Ajustes; aviso quando há nova versão.
- **Despesas fixas claras no orçamento**: o cálculo principal foi preservado (disponível = orçamento − notas do ciclo). A tela inicial e os Detalhes do Saldo mostram separadamente “Despesas fixas do ciclo” (soma das fixas mensais) e “Disponível após fixas”. Se um dia as fixas devem entrar no cálculo principal, isso é decisão do Fábio, não mudança silenciosa.
- **Chave NFC-e inteligente**: valida 44 dígitos, UF, mês e dígito verificador; mostra modelo/UF/mês/número; link “Consultar NFC-e” aponta para a SEFAZ do estado emissor (SC com chave preenchida; demais portais oficiais conhecidos; fallback Portal Nacional da NF-e). Chave inválida avisa, mas a nota salva mesmo assim para corrigir depois.
- **Foto opcional**: texto no formulário deixa claro que a chave é o registro durável; botões “Remover fotos (manter a chave)” no formulário e no detalhe, com desfazer. Salvar com armazenamento cheio avisa em vez de falhar em silêncio.
- **Importação segura**: valida formato, pede confirmação antes de substituir, guarda cópia da base anterior em `sf_1000_antes_importar` quando cabe, e arquivo inválido não altera nada.

Limitações honestas da Parte 1: ícones são SVG (publicação via conector só aceita texto UTF-8; PNG pode ser adicionado depois para o prompt de instalação mais rígido do Chrome); consulta NFC-e de alguns estados pode pedir captcha ou colar a chave; testes foram automatizados com stubs, sem aparelho real.

### Parte 2 — sincronização Supabase na mesma casa do Estoque (v1.2)

Decisão do Fábio: **mesmo acesso para tudo**, já pensando no login único do sistema unificado. Mesmo projeto Supabase `emohouse`, mesmos usuários (Fábio, Bruna, Dollinho) e mesma casa; só a gaveta é separada:

- **Gavetas separadas**: Despensa continua em `house_state`; Finanças usa `public.finance_state` (`house_id` PK/FK, `data` jsonb, `updated_at`, `updated_by`, RLS por `house_members`, grants para `authenticated`). Schema em `schema-supabase-financas.sql`, já rodado por Fábio no SQL Editor. Uma área nunca sobrescreve a outra.
- **Dado sincronizado**: o objeto `db` inteiro do Soberania (notes/vouchers/reminders/fixedExpenses/colorLegends/cfg/profiles + `lastUpdated`), compatível com `sf_1000` e com backup JSON. Export/import JSON e CSV continuam rede de segurança; importação com conta envia depois de confirmar.
- **Login**: e-mail/senha do Estoque via Auth REST sem SDK; sessão persistida (`sf_sync_session`) com refresh automático; nome vem de `house_members.display_name`. Olhinho de mostrar senha no login, na recuperação e nos PINs.
- **PIN por pessoa**: “Quem está acessando?” igual ao Estoque. PIN de 4 dígitos só neste aparelho (`sf_people`, hash SHA-256 com salt, nunca texto puro, nunca sincroniza), lembrar última pessoa, alterar/remover em Ajustes → Pessoas e PINs (alterar/remover outra pessoa exige o PIN atual dela, salvo logo após login por senha), limite de tentativas (5 erros = 30s, dobrando), “Esqueci o PIN” volta ao login sem apagar pessoas. A pessoa escolhida vira o responsável padrão das notas. Sem conta, os perfis locais continuam como modo local.
- **Sincronização**: ao entrar, `finance_state` vazio recebe a base deste aparelho (entrar primeiro no aparelho com a base mais completa); remoto mais novo é aplicado; alteração local pendente é enviada. Salvar agenda envio com debounce de ~1,5s; polling de 20s + foco/volta à aba + volta da rede; conflito é last-write-wins com toast claro. Indicador 🏠 Modo local / ☁️ Sincronizado / 🔄 Sincronizando / 📴 Offline / ⚠️ Erro na entrada, no topo e em Ajustes. Offline funciona local, marca pendência e envia ao voltar.
- **Recuperação de senha**: “Esqueci minha senha” pede o link com retorno para o próprio endereço do Soberania; link `#access_token...type=recovery` (e `?code=` PKCE no mesmo navegador) abre “Definir nova senha”, limpa o token da barra de endereço e preserva PINs/base. A senha nova vale para Estoque e Finanças. **Pré-requisito no painel**: Authentication → URL Configuration precisa incluir o endereço do Soberania em Redirect URLs (além do Estoque), senão o e-mail pode voltar para o endereço errado; o plano gratuito também limita poucos e-mails por hora.
- **Sair da conta**: limpa sessão e PINs deste aparelho, sem apagar base local nem sincronizada.
- **PWA**: `sw.js` v1.2; requisições `*.supabase.co` nunca entram em cache.

Limitações honestas da Parte 2: testes automatizados com Supabase simulado, sem aparelho/conta real; recuperação por e-mail depende da Redirect URL acima; PIN é identificação local, não autenticação forte — a proteção real é login + RLS.

### v1.3 — acesso de verdade: login, convites, offline rotulado (2026-12-18)

- **Entrada**: com sessão neste aparelho → PIN por pessoa (“Quem está acessando?”). Sem sessão → tela de login. O gate de perfis locais (“Selecione seu Perfil”) saiu como caminho de entrada. `db.profiles` continua existindo como responsáveis históricos (nome/cor/foto nas notas); a pessoa do login/PIN é o responsável padrão e `ensureProfile` garante o perfil correspondente. Em Ajustes, a edição ficou rotulada **“Responsáveis das notas”** (não é acesso) e não oferece criar responsável/usuário local novo — pessoa nova só por convite. Para outra pessoa ter PIN num aparelho compartilhado, ela entra uma vez com e-mail/senha dela e cria o PIN dela.
- **Remoções (só login local, exceção documentada à regra 1)**: IDs `gate-local`, `gate-profiles`, `peopleSuggestions`, `newPersonName`, `newPersonPin`, `newPersonPinConfirm`; funções `renderGate()`, `selectUser()`, `suggestPerson()`, `addPersonFromSettings()`. Nada de dados foi removido: perfis, notas e PINs existentes continuam valendo. Correção junto: o “lembrar última pessoa” passava o nome com aspas para a tela de PIN e o PIN nunca conferia; corrigido.
- **Offline**: já logado e sem internet → PIN e uso normal, indicador 📴 e faixa visível na tela principal: “Você está offline — pode usar normalmente, sincroniza quando a internet voltar”; alterações ficam pendentes e sobem quando a rede volta. Quem nunca logou neste aparelho tem no login o botão discreto **“Estou sem internet”**: modo local temporário com faixa permanente “Modo local neste aparelho — nada aqui sincroniza ainda” + botão “Entrar na conta”, sem PIN fingindo conta e com responsável padrão temporário “Neste aparelho” (não vira identidade; ao logar, o perfil temporário some se nenhuma nota o usa).
- **Convites (pessoa nova sem painel)**: `schema-supabase-convites.sql` cria `house_invites` + RPCs `create_house_invite(p_display_name)` (código de 8 caracteres, validade de 7 dias, uso único) e `redeem_house_invite(p_code, p_display_name)` (security definer, liga o usuário à casa em `house_members`). **Fábio ainda vai rodar esse SQL** no SQL Editor do Supabase; enquanto não rodar, o app falha elegante com “Convites ainda não ativados no servidor”, sem quebrar login/sync. Ajustes → **Pessoas e acesso** (IDs de PIN mantidos): lista de membros da casa (`display_name` de `house_members`, o que a RLS permitir ver), botão **“Convidar pessoa”** (nome opcional) que mostra código + validade com copiar/compartilhar, PINs deste aparelho e ajuda de recuperação de senha. No login, **“Criar conta com convite”** (nome + e-mail + senha com olhinho + código): `POST /auth/v1/signup` e, com sessão, resgata o código; sem sessão (confirmação de e-mail ligada), avisa e guarda o convite neste aparelho (`sf_pending_invite`) para resgatar logo após o login — inclusive voltando pelo link de confirmação. Usuário logado sem vínculo em `house_members` vê o painel **“Você ainda não entrou na casa”** com campo de código; código inválido/expirado/usado tem mensagem clara. Após resgatar, fluxo normal de sync + PIN. **Remover membro não é implementado no app** (decisão registrada): quem administra faz no painel do Supabase; a tela avisa isso.
- **Primeiro login / destino dos dados**: nuvem vazia → sobe o aparelho; aparelho vazio ou irrelevante (sem notas/vouchers/fixas/lembretes) → baixa a nuvem; **ambos com dados reais → modal** “Mesclar registros” / “Usar dados da nuvem” / “Usar dados deste aparelho”, com contagens dos dois lados. Antes de substituir, cópia recuperável local em `sf_backup_pre_sync` (com data) + botão para baixar a cópia em JSON, avisando onde ficou. Mescla: `notes/vouchers/reminders/fixedExpenses/colorLegends` unidos por `id` (sem id igual, por assinatura de conteúdo, sem duplicar; conflito de id: nuvem vence), `profiles` por nome (nuvem vence conflito, locais exclusivos ficam), `cfg` da nuvem vence. Aparelho que já sincronizou (inclusive v1.2, e mesmo após sair e entrar de novo na mesma casa) não vê o modal a cada login.
- **Armazenamento**: Ajustes mostra medidor da base `sf_1000` (KB/MB aproximado e quanto é foto), aviso acima de ~3,5 MB sugerindo backup + remover fotos, botão em massa **“Remover fotos das notas (manter chaves)”** com confirmação e desfazer, e o texto de que foto é opcional/temporária e a chave de 44 dígitos é o registro durável.
- **Recuperação de senha funcionando**: “Esqueci minha senha” envia `redirect_to` para o endereço do próprio app (`origin + pathname`); ao voltar pelo link — fragmento (`#access_token...type=recovery`) ou PKCE (`?code=`) — abre “Definir nova senha” com o token limpo da barra de endereço. Erros claros: link expirado/já usado, senha curta, senhas diferentes e **limite de e-mails do plano gratuito** (429: aguardar ~1h e pedir um único link). Em Ajustes → Pessoas e acesso há o item de ajuda “Recuperação de senha” explicando que o link volta para o app e a senha nova vale para todas as áreas (Finanças e Estoque, mesma conta).
- **Pré-requisito no painel Supabase** (Authentication → URL Configuration → Redirect URLs; Site URL também deve ser um dos endereços abaixo, não `localhost`). Cadastrar exatamente:
  - `https://fabinhooh.github.io/Estoque_EMOHOUSE/`
  - `https://fabinhooh.github.io/Estoque_EMOHOUSE/index.html`
  - `https://fabinhooh.github.io/Soberania-Financeira/`
  - `https://fabinhooh.github.io/Soberania-Financeira/index.html`
- **PWA**: `sw.js` v1.3. Testes automatizados com Supabase simulado (harness de stubs, 53 verificações): sem sessão → login sem gate; sessão offline com PIN + edição pendente; modo local rotulado; convite gerar/RPC ausente; resgatar ok/inválido; signup com e sem confirmação; primeiro login nos 3 cenários + mescla sem duplicar + já sincronizado sem modal; medidor/aviso/remoção de fotos; recuperação com `redirect_to` correto, tela de nova senha (fragmento e PKCE), erro e limite de e-mails. Zero diálogos nativos.

Limitações honestas da v1.3: convites só funcionam depois que Fábio rodar `schema-supabase-convites.sql`; a lista de membros mostra só o que a RLS de `house_members` permitir (se ela só deixar ver a própria linha, aparece só você); remover membro é pelo painel; recuperação/confirmação por e-mail dependem das Redirect URLs acima e do limite de e-mails do plano gratuito; testes com stubs, sem aparelho/conta real.

### v1.4 — foto de perfil + Parte 3: cupons Finanças↔Despensa (2026-12-18)

**Foto de perfil opcional (mesma nos dois apps):**
- Mora em `house_members.avatar_data` (texto, data URL JPEG reduzido) — por isso a foto escolhida aqui é a mesma do Estoque, e vice-versa. **Fábio ainda vai rodar `schema-supabase-avatar.sql`** (incluído no repositório: coluna `avatar_data` + policy de update da própria linha + grant de `display_name, avatar_data` para `authenticated`). Enquanto a coluna não existir, o app detecta o erro, mostra “foto ainda não ativada no servidor” e o círculo com a inicial continua — login/sync não quebram.
- Padrão sem foto: círculo com a **primeira letra** do nome e cor consistente (determinística pelo nome, igual em todas as telas).
- Ajustes → Pessoas e acesso → **Minha foto**: escolher imagem, enquadrar quadrado (corte central + zoom e posição horizontal/vertical, sem biblioteca), salvar **256×256 JPEG qualidade ~0,8, abaixo de 40 KB** (se passar, a qualidade baixa até caber) só na própria linha (`user_id` + `house_id`). **Nunca** sobe a foto original. Remover volta à inicial nos dois apps.
- Foto aparece em “Quem está acessando?”, no topo/perfil, na lista de membros da casa, nos PINs deste aparelho e nos responsáveis das notas. Cache local (`sf_avatars`, por usuário e por nome) para aparecer offline; a foto antiga de `db.profiles` continua como reserva histórica.

**Parte 3 — Colar cupom inteiro + envio à despensa:**
- Botão **“🧾 Colar cupom inteiro”** na tela inicial aceita o **mesmo bloco do Estoque/Tampermonkey**: cabeçalho `chave=valor` (`estabelecimento, data, hora, total, chave, observacoes` e aliases, incluindo `desconto`, `pagamento`, `banco`) + itens `nome;código;qtd;preço;categoria[;unidade]`, com as mesmas tolerâncias (separadores `;`/tab/vírgula, preço BR, comentários `#`/`//`, linha de título CSV e JSON quando viável). Botão de colar da área de transferência quando o navegador permite.
- **Prévia antes de salvar**: estabelecimento, data e hora **com segundos**, total, desconto (campo próprio, alias ou extraído das observações), chave validada (UF/mês/dígito verificador), **“Ver itens desta nota”** recolhível com checkbox por item (vai/não vai à despensa), reconciliação **soma dos itens × total** mostrando diferença/desconto, escolha de destino e pagamento/banco/categoria financeira (cor). Campos da prévia são editáveis antes de salvar.
- **Destino**: **Só Finanças / Só Despensa / Ambos** — Ambos pré-marcado e a última escolha é lembrada (`sf_receipt_destination`). **Só Despensa não lança despesa** (a prévia avisa com todas as letras); Só Finanças guarda a nota com snapshot dos itens sem mexer na despensa.
- **Nota** guarda snapshot `items[]` (com o `send` de cada item), `time`, `discount`, chave e **status de envio** (`financas`/`enviado`/`pendente`) com **selo visível** na lista, nos relatórios e no detalhe (que também mostra os itens recolhíveis). Editar a nota manualmente preserva snapshot/status.
- **Envio à despensa** escreve em `house_state` (a gaveta do Estoque): relê o `appData` atual, aplica o cupom em `receipts[]` (`appliedToStock`, `source:'soberania'`, `financeNoteId`, desconto) e soma os itens marcados ao estoque com a **mesma associação do Estoque**: código de barras prioritário (soma no dono preservando o nome dele), depois nome normalizado (sem código aprende o código; mesmo nome com código diferente vira variante), categoria do item só para item novo (ou preenche item sem categoria, nunca sobrescreve), `movements[]` de entrada com `source:'cupom'` e `receiptId`, `logs[]`, `compendium`, `lastUpdated`/`updated_at`/`updated_by`. Itens desmarcados não entram. A gravação é **condicional em `updated_at`** (PATCH com filtro): se a despensa mudou durante o envio, relê e reaplica sobre o mais novo (até 3 tentativas), sem apagar a mudança do outro aparelho.
- **Duplicidade**: chave de 44 dígitos já existente nas Finanças **ou** na Despensa avisa na prévia e não relança sem confirmação explícita (“Confirmo lançar mesmo assim”); sem chave, confere estabelecimento+data+total nos dois lados. A conferência é refeita na hora de salvar/enviar.
- **Offline/sem conta**: destino com despensa entra numa **fila pendente persistida** (`sf_pantry_queue`) com aviso na tela inicial e selo “⏳ Pendente p/ despensa” na nota; o envio é tentado automaticamente ao voltar a internet, ao abrir o app logado e após a sincronização inicial. Se ao enviar o cupom já existir na despensa sem confirmação, ele **não** é relançado e continua na fila com aviso.
- **Tampermonkey — script único, sem duplicar**: o script continua só no repositório do Estoque, `emohouse-nfce.user.js` em https://github.com/Fabinhooh/Estoque_EMOHOUSE (botão “🏠 Copiar cupom EMOHOUSE” na consulta da NFC-e). O bloco copiado cola **nos dois apps**: no Estoque (despensa) ou aqui nas Finanças (com destino Ambos/Só Finanças/Só Despensa). Não há cópia do script neste repositório.
- **PWA**: `sw.js` v1.4; requisições `*.supabase.co` nunca entram em cache.
- **Testes**: harness com stubs (71 verificações): foto inicial/cor, corte central/zoom/posição, redução <40 KB, salvar/remover só na própria linha, coluna ausente; parser do bloco (aliases, tab/vírgula, comentários, JSON, desconto nas observações), prévia/reconciliação, três destinos, item desmarcado, duplicidade por chave e sem chave, associação por código/nome/variante/categoria, fila offline→volta, mudança simultânea simulada com reaplicação; `node --check`, servidor local 200, zero diálogos nativos, IDs sem duplicidade. Nenhum dado real foi alterado.

Limitações honestas da v1.4: foto só salva depois que Fábio rodar `schema-supabase-avatar.sql` (até lá, inicial + aviso); a fila pendente vive neste aparelho/navegador (limpar dados do navegador apaga a fila — a nota com selo pendente continua nas Finanças); a gravação condicional depende de `updated_at` estar preenchido na linha da despensa (linhas antigas sem `updated_at` caem no PATCH comum); testes com stubs, sem aparelho/conta real — o primeiro cupom real colado nos dois sentidos é o teste final.

### Parte 4 — Refinamentos financeiros e de interface (Finanças 1.0, lançamento, 2026-12-18)

Nome da área vira **Finanças (EMOHOUSE)** em título, cabeçalho, login/PIN, manifest (`name`/`short_name`) e textos visíveis; repositório, URL e dados intactos. Tela inicial enxuta e doméstica: orçamento do ciclo, resumo recolhível, compromissos, caixinhas, central de atenção, entradas, fechamentos, assinaturas e custo da despensa — tudo recolhível —, ações **Registrar gasto / Lançamento rápido / Colar cupom inteiro** e grupos recolhíveis **Consultar / Organizar / Ajustes**. Alvos ≥44px, temas e acessibilidade mantidos. Função opinativa nova tem interruptor em **Ajustes → Refinamentos**.

**Ciclo e orçamento**
- Dia de início do ciclo configurável de **1 a 28** (padrão **13**, como sempre) e orçamento editável em Ajustes → Ciclo e orçamento, com prévia do período. Migração segura: base antiga ganha os padrões sem mover nem apagar nota. Telas, relatórios e agenda usam o ciclo configurado.
- Tela inicial mostra período, dias restantes, gasto médio/dia e **projeção simples de fechamento** (ritmo atual até o fim do ciclo), sem alarmismo.
- **Entradas do ciclo**: valor/data/origem/responsável e recorrente mensal opcional (conta uma vez por ciclo, no dia dela). Interruptor **“Orçamento nasce das entradas do ciclo”** (padrão desligado): ligado e com entradas no ciclo, o orçamento é a soma das entradas previstas/recebidas; sem entradas, volta ao valor fixo. Bloco Entradas mostra entradas/gastos/compromissos/**sobra prevista**.
- **Alerta de orçamento** em 80% e 100% (interruptor, padrão ligado), uma vez por abertura do app, sem bloquear nada.

**Compromissos do ciclo — a regra sem dupla contagem**
- **Compromissos do ciclo = despesas fixas + parcelas (cartão/crediário) + pagamentos futuros** que vencem no ciclo, com detalhamento recolhível por tipo e **próximos vencimentos unificados ordenados por data**.
- **Previsão do ciclo = gastos à vista já lançados + compromissos do ciclo + reserva guardada no ciclo**; **disponível previsto = orçamento − previsão**. Fixa ou parcela paga sai do pendente, mas continua no total comprometido. Nota à vista não entra em compromissos.
- Interruptor **“Contar fixas no disponível”** (padrão **desligado**, preservando o número principal de sempre: orçamento menos notas e parcelas do ciclo). A tela mostra **disponível** e **disponível após fixas** sempre; ligado, o principal já desconta as fixas.
- Fixas vencendo em até 7 dias ganham destaque discreto (inicial, lista de fixas e agenda). **Marcar fixa paga vale por ciclo** (registro `fixedPayments` por ciclo, com desfazer), sem apagar o cadastro.

**Parcelamento e pagamentos futuros**
- Ao lançar/editar nota: opção **Parcelado / pagamento futuro** com **tipo do compromisso** — **Cartão de crédito** (cartão/banco), **Crediário/carnê** (loja/crediário) ou **Pagamento futuro** (inclusive **único, 1 parcela** com vencimento futuro, ex. boleto/agendamento) —, número de parcelas **1–24**, valor total, valor da parcela calculado/editável (centavos de ajuste na última; soma das parcelas = total) e vencimento da primeira parcela, com prévia do ciclo em que ela entra. Observação livre.
- **Regra**: a compra parcelada **não entra inteira no orçamento do ciclo da compra**; cada parcela entra no orçamento do **ciclo em que vence** (fluxo). Compromisso total restante visível na nota, nas listas e no detalhe (cronograma recolhível).
- Inicial/resumo: **parcelas deste ciclo**, **parcelas futuras restantes** e próximos vencimentos agrupáveis por tipo; **marcar parcela paga com desfazer**, **editar parcelas futuras** (editar a nota) e **cancelar restantes sem apagar o histórico pago**. Agenda mostra os vencimentos; relatórios/CSV incluem as parcelas do recorte **sem duplicar o total**. Nota antiga sem parcelamento segue à vista (migração segura).

**Categorias, âmbito e lançamento rápido**
- Categorias financeiras **nome+cor** visíveis (selo nome+cor) em notas, filtros, relatórios e resumo; **criar categoria nova na hora** ao lançar nota; **renomear/trocar a cor em cascata** sem órfãos (excluir deixa as notas sem categoria, com desfazer).
- **Âmbito Casa/Fábio/Bruna/Outra pessoa** nas notas (padrão Casa; responsável é separado — quem lançou/pagou). Resumo e relatórios filtram/agrupam por âmbito, sem cobrança entre as pessoas.
- **Lançamento rápido** por texto ou voz pt-BR (botão some sem suporte): “gastei 50 no mercado no Pix” interpreta valor, estabelecimento, categoria provável e pagamento, com responsável atual e **prévia editável** antes de salvar. Busca por voz também nas notas/relatórios (interruptor).

**Caixinhas / Reserva**
- Caixinhas com nome, meta opcional em R$ **ou em meses de compromissos** (alvo acompanha os compromissos do ciclo; mostra falta e guardar/ciclo sugerido), cor, guardadas/retiradas com data/valor/observação/responsável, saldo, progresso até a meta, histórico recolhível e desfazer lançamento. Retirada maior que o saldo não entra.
- **Sem dupla contagem**: guardar não é gasto de consumo. Interruptor por caixinha **“Descontar do disponível do ciclo”** (padrão ligado): a guardada do ciclo reduz o disponível (principal e previsto) e a retirada devolve; desligado, só acompanha o saldo. Resumo mostra o total guardado.

**Fechamento, simulador, assinaturas, alertas, despensa**
- **Fechamento do ciclo**: ao abrir já no ciclo novo, o resumo do ciclo anterior (entradas, gastos, fixas/parcelas pagas, caixinha, sobra, maior categoria) é gerado e guardado **uma única vez** (reabrir não duplica), com comparativo ao fechamento anterior, histórico consultável e exportável em JSON.
- **Simulador “Posso comprar?”**: valor/parcelas/entrada opcional; impacto por ciclo futuro somando aos compromissos existentes e avisando se estoura o orçamento previsto. **Não lança nada.**
- **Detector de assinaturas**: notas repetidas de mesmo estabelecimento e valor semelhante em ciclos distintos viram candidatas (frequência, última cobrança, estimado/ano) para **confirmar/ignorar**; nada é lançado automaticamente (confirmar só marca como conhecida).
- **Central de atenção** no app: vencimentos em 7 dias, vouchers em 30 dias, lembretes vencidos/hoje e orçamento 80/100%. A estrutura (`buildAlerts()` devolve `[{type,text,date}]`) fica pronta para um futuro agendamento de aviso no chat, que será combinado depois.
- **Custo da despensa (estimativa)**: lê `house_state` **somente leitura** (nunca escreve), estima mercado/despensa do ciclo por notas categorizadas e cupons da despensa **sem dupla contagem pela chave de acesso**, e estima a próxima lista por itens críticos × último preço — sempre rotulado estimativa. Sem conta ou com falha de leitura, mostra estimativa só das Finanças ou aviso, sem quebrar o app.

**Busca, vouchers, lembretes e relatórios completos**
- **Busca rápida** de notas (estabelecimento/chave/responsável/categoria), filtros recolhidos, cartões compactos alternando tons, detalhes expansíveis e selo de destino/despensa mantido.
- Vouchers vencendo (30 dias) e vencidos em destaque, ordenados por validade, com **total disponível não usado**; lembretes vencidos/hoje em destaque e primeiro.
- **Relatórios completos**: filtros recolhidos com **contador de filtros ativos** e limpar — período/ciclo (atual, anterior, mês), categoria, responsável, âmbito, pagamento, banco/cartão, estabelecimento/busca, **tipo** (à vista/parcelado/fixa/entrada/caixinha/voucher) e **status pago/pendente**; agrupamento por categoria/responsável/pagamento/mês-ciclo/âmbito/tipo com totais e barras CSS acessíveis (valores em texto); exportar **CSV/JSON do recorte** e **compartilhar resumo em texto no WhatsApp**; PDF/impressão mantido.

**Importação CSV de fatura/extrato**
- Botões em Relatórios e Organizar: **baixar modelo CSV** (`Data;Estabelecimento;Valor;Pagamento;Banco/Cartao;Categoria;Responsavel;Parcelas;ParcelaAtual;Vencimento;Observacoes`, com exemplos — **Valor é o total da compra**; `ParcelaAtual` + `Vencimento` dizem em que parcela está) e **importar** com **prévia editável** antes de salvar.
- Separador `;` ou vírgula, valor brasileiro (`1.234,56`), datas `dd/mm/aaaa` ou ISO, aspas. **Mapeamento de colunas automático por nomes parecidos**, ajustável na prévia. **Duplicidade** por data+estabelecimento+valor vem desmarcada com aviso; linhas marcáveis; **erro por linha não descarta o resto**; categoria/responsável do arquivo são criados/reaproveitados; **parcelada vira compromisso parcelado** (parcelas anteriores à atual entram como pagas) sem dupla contagem. Importação inteira tem desfazer.

**Dados e compatibilidade**
- Novos campos migram com segurança dentro do mesmo objeto sincronizado (`sf_1000`/`finance_state`): `cfg` (ciclo, interruptores), `fixedPayments`, `reserves`, `incomes`, `closings`, `subscriptionDecisions`, `notes[].installments` e `notes[].scope`. Mescla do primeiro login une as novas listas e não deixa cfg antiga da nuvem apagar escolhas novas locais. Login/PIN/convites/foto/integração de cupons intactos; Estoque não foi mexido.
- **PWA**: `sw.js` v1.0; requisições `*.supabase.co` nunca entram em cache.
- **Testes**: harness com stubs (39 verificações): ciclo virando mês/ano e configurável, projeção, fixa paga/desfazer/interruptor, categorias em cascata/criar na hora, resumo, alerta/interruptor, busca/filtros, vouchers, exportação do recorte; parcelamento nos três tipos + futuro único, cronograma virando ano/ciclo, soma com centavos, orçamento só com a parcela do ciclo, restante, paga/desfazer, cancelar futuras; compromissos combinados e previsão; caixinha guardar/retirar/meta em R$ e em meses/interruptor/desfazer; CSV modelo/duplicada/parcelada/linha inválida/separadores/valor BR/mapeamento; entradas recorrentes e orçamento das entradas, lançamento rápido, fechamento sem duplicar, simulador, assinaturas, alertas, custo da despensa sem dupla contagem, âmbito e relatórios completos; compatibilidade antiga e mescla. `node --check`, servidor local 200, zero diálogos nativos, nenhum ID/função removido.

Limitações honestas da Parte 4: testes com stubs, sem aparelho/conta real; custo da despensa é estimativa (depende de categoria/cupons e do último preço); detector de assinaturas é heurística para confirmar; fechamento usa as fixas/orçamento atuais como fotografia do ciclo que virou; alertas são só no app por enquanto (chat será agendado depois); importação CSV segue o modelo documentado (valor = total da compra) — fatura que traz só o valor da parcela precisa ajustar o total na prévia editável.


## Regras de continuidade

1. Não remover IDs/funções nem quebrar `sf_1000`/backups sem migração documentada. (Exceção v1.3, documentada acima: remoção só do login local — gate de perfis e criação de usuário/PIN local.)
2. App em `index.html` único + apenas `sw.js`, `manifest.webmanifest` e ícones como auxiliares (mesma exceção do EMOHOUSE). Sincronização reaproveita o projeto/casa do Estoque com gaveta `finance_state` separada; nunca colocar `service_role`/secret/senha do banco no app.
3. Tailwind via CDN; visual doméstico/minimalista, compacto, português brasileiro, temas verde/azul/preto-e-branco funcionando.
4. Modais com X + Fechar/Cancelar; empilhamento por `modalStack`; nada de diálogo nativo.
5. Foto de cupom opcional/temporária; chave de acesso + consulta é o registro durável.
6. Subir a versão em `sw.js` a cada publicação para o PWA atualizar. A área chama-se **Finanças (EMOHOUSE)** desde a 1.0; Soberania Financeira é o nome histórico (repositório/URL/dados não renomeados).
7. Não mudar regra financeira silenciosamente: mostrar separado e documentar.

## Roteiro das próximas partes (combinado com Fábio, parte por parte)

- **Parte 3 — Cupons completos**: ✅ entregue na v1.4 (colar cupom inteiro, destino Só Finanças / Só Despensa / Ambos com prévia, itens recolhíveis na nota, categorias separadas, chave contra duplicidade, fila offline; Tampermonkey único no repositório do Estoque).
- **Parte 4 — Refinamentos financeiros**: ✅ entregue como **Finanças 1.0** (ver seção própria).
- **Parte 5 — Sistema único EMOHOUSE (hub)**: depois das Finanças refinadas (1.0), unir Finanças + Despensa + Casa + Automações + Mais num sistema só, com login único. Navegação imaginada: **Casa, Finanças, Despensa, Automações, Mais**. O hub central **sempre mostra a escolha de área ao entrar — nunca volta direto para a última área usada**. Não começar antes da aprovação da Parte 4. (O Estoque também será renumerado 1.0 em tarefa separada.)

## Finanças 1.1 — tela inicial enxuta + histórico de alterações

Pedido de Fábio com prints (2026-12-19): informação demais na tela inicial;
foco em registrar as coisas.

- **Inicial enxuta**: topo compacto (foto/nome/sincronizado/trocar pessoa +
  botão 🕘); as três bolas de tema saíram do topo e moram em **Ajustes →
  Tema**. Cartão do ciclo compacto (gasto, disponível, dias restantes);
  fixas/projeção/ritmo dentro de **Detalhes do ciclo** recolhido.
- **Registrar em destaque**: Registrar gasto, Lançamento rápido e Colar cupom
  inteiro logo após o cartão do ciclo.
- **Blocos secundários em linhas compactas recolhidas por padrão** (Resumo,
  Compromissos, Caixinhas, Central de atenção, Entradas, Fechamentos,
  Assinaturas, Custo da despensa, Consultar/Organizar/Ajustes), com
  valor-resumo pequeno à direita; só expandem ao clicar e **lembram
  aberto/fechado neste aparelho** (`sf_home_open`). Legenda de cores saiu da
  inicial (continua na Agenda/Relatórios).
- **Histórico de alterações** (🕘 no topo e em Consultar): quem, quando, o
  quê e valor — criar/editar/excluir nota, pagar/desmarcar fixa e parcela,
  guardar/retirar caixinha, entrada, voucher usado, fechamento, categoria,
  responsável, ajustes e importação agrupada. Nasce comparando a base a cada
  `save()`; dados vindos da sincronização não viram alteração local. Guardado
  em `db.history` no objeto sincronizado, limite de 300, migração segura,
  **sem inventar passado** (começa na 1.1). Filtros por pessoa/tipo e busca.
- `sw.js` v1.1. Mesma tela replicada no hub (`emohouse-hub/financas/`,
  ponte de sessão e botão Hub mantidos; `sw.js` do hub também 1.1).
- Testes: harness 18 verificações (ordem/compactação/recolhido/persistência,
  histórico criar/editar/excluir/pagar/guardar/importar/ajustes, limite,
  filtros), `node --check`, servidor local 200, zero diálogos nativos.

## Finanças 1.2 — estética única EMOHOUSE + um card minimizado

- **Padrão visual único de todas as áreas** (tokens do Estoque): fundo
  gradiente índigo/creme (`#eef2ff → #f7f5ff → #faf9fc`), cartões brancos
  arredondados (raio 1.5rem, borda `rgba(99,102,241,.10)`, sombra
  `0 8px 24px rgba(49,46,129,.07)`), índigo `#4f46e5` como cor principal,
  fonte arredondada do sistema, botões/campos com raio 1rem e toque
  mínimo de 44px, modais como folhas suaves e **bottom-sheet no celular**
  (raio 1.75rem), foco visível `#818cf8`, modo escuro índigo profundo
  (`#1b1e2e → #101218`, cartões `#1d2030`). Verde fica só como acento
  financeiro discreto (valores positivos/disponível).
- **Regra da tela inicial**: topo compacto, cartão do ciclo compacto,
  Registrar gasto em destaque + Lançamento rápido/Colar cupom, e **UM
  card minimizado “Detalhes e ferramentas”** recolhido por padrão com
  todas as seções dentro como linhas internas (Resumo, Compromissos,
  Caixinhas, Central de atenção, Entradas, Fechamentos, Assinaturas,
  Custo da despensa, Consultar, Organizar, Ajustes). Nada de parede de
  cartões. Estado aberto/fechado lembrado no aparelho (`sf_home_open`).
- Histórico 🕘 mantido. Nenhuma função/dado/ID removido.
- `sw.js` v1.2. Mesma tela replicada no hub (`emohouse-hub/financas/`);
  hub/automações/mais usam os mesmos tokens em `shared/hub.css`
  (`sw.js` do hub 1.2).

## Finanças 1.3 — temas corrigidos

Só três temas, sem falhas: **Claro** (primeiro, padrão, estética EMOHOUSE índigo/creme), **Azul** (variação azul clara coerente) e **Escuro** (fundo escuro com texto claro legível em cartões, botões, navegação, modais, campos e linhas recolhidas). O tema preto quebrado foi removido; quem estava nele (`bw`) migra automaticamente para o Escuro, e o antigo verde vira Claro. Escolha lembrada no aparelho (`sf_theme`).

Na tela inicial, **Detalhes** e **Ferramentas** são dois cards minimizados separados, recolhidos por padrão e com estado lembrado no aparelho: Detalhes reúne resumo, compromissos, caixinhas, atenção, entradas, fechamentos, assinaturas e custo da despensa; Ferramentas reúne Consultar, Organizar e Ajustes (relatórios, CSV, simulador e histórico dentro).

## Finanças 1.4 — tema único EMOHOUSE

Só **Tema Claro** (padrão, antes da primeira seleção) e **Tema
Escuro**, na mesma paleta índigo/creme de todas as áreas do hub.
Variações azul/verde/preto removidas; migração automática:
azul/verde/claro → Claro, escuro/preto (`bw`/`black`) → Escuro.
A escolha é a mesma do hub (`emohouse_theme`, espelhada em
`sf_theme`/`theme`): escolher nas Configurações do perfil do hub,
no lua/sol ou nos Ajustes das Finanças muda todas as áreas.
`sw.js` v1.4.
