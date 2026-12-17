# Como contribuir

Obrigado por querer ajudar! Correções, recursos novos, traduções e documentação melhor são todos
bem-vindos. Esta página explica o caminho de uma ideia até um pull request aceito.

## O caminho de uma mudança

1. **Abra uma issue** no [repositório](https://github.com/ankerdata/harbourCodeExtension/issues)
   descrevendo o problema ou a ideia, antes de escrever muito código. Alguém pode já estar
   trabalhando nisso, ou ter uma dica.
2. Faça um **fork** do repositório no GitHub e clone o seu fork.
3. **Crie uma branch** a partir do `master`, com o tipo da mudança e a issue no nome:
   `bugfix/80-descricao-curta` ou `feature/40-descricao-curta`. Uma branch por mudança.
4. **Escreva a mudança**, com testes ([Preparando o ambiente](./development)).
5. **Atualize a documentação**: a página do recurso em `docs/` e as traduções dela
   ([Escrevendo a documentação](./docs)), e uma entrada no `client/CHANGELOG.md` dizendo o problema,
   a causa e a solução.
6. **Abra um pull request** da sua branch para o `master` do repositório original, ligando a issue
   (`Closes #80`).
7. O CI roda a checagem de tipos e os testes no Linux, Windows e macOS. Um mantenedor revisa.

[![O caminho de uma mudança: issue, fork, branch, mudança com testes, documentação, pull request, CI e revisão, aceito](/images/contributing-path-pt-br.svg)](/images/contributing-path-pt-br.svg)

## Regras do projeto

- **Inglês** no código, nos comentários, nas mensagens de commit, nos pull requests, no README e no
  CHANGELOG. Os textos mostrados ao usuário são traduzidos ([Traduzindo](./translating)).
- **Genérico**: nada específico de uma empresa ou projeto no código. O que é específico vai nas
  configurações daquele projeto.
- **Testes** para toda correção e recurso: ficam em `client/test` e `server/test` (Jest).
- **Pull requests pequenos** são revisados mais rápido: um assunto em cada.
- **Mensagens de commit** começam com um verbo no imperativo e dizem o que muda:
  *Skip unreadable workspace entries instead of crashing*.

## Branches de um fork com muitas mudanças

Quando você mantém vários pull requests abertos ao mesmo tempo, uma branch de integração ajuda a
testá-los juntos antes de serem aceitos:

```
master ─┬─ bugfix/...  ─┐
        ├─ feature/... ─┼─► staging   (todas juntas, para testar a extensão inteira)
        └─ docs/...    ─┘
```

- Cada pull request é aberto da sua própria branch, nunca da `staging`.
- A `staging` só recebe merges dessas branches; `git config rerere.enabled true` faz o git lembrar
  como cada conflito foi resolvido, e o próximo merge fica rápido.
- Quando um pull request é aceito no original, atualize o seu `master` e refaça a `staging` sobre ele.
