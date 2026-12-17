# Código não usado enquanto você digita

## Por quê

Uma variável declarada e nunca usada, ou uma `STATIC FUNCTION` que ninguém chama, é ruído: deixa o
código mais longo e esconde erros (um nome digitado errado deixa a variável certa sem uso). O compilador
avisa de alguns casos, mas só quando o arquivo é salvo e conferido. Estas conferências mostram tudo
**enquanto você digita**, sem compilar.

## Variáveis não usadas

Variáveis `LOCAL` e `STATIC` e parâmetros que não são usados aparecem apagados, com uma mensagem ao
passar o mouse:

| Mensagem | Quando |
| :------- | :----- |
| *Local variable 'x' is declared but never used.* | `x` só aparece na declaração |
| *Local variable 'x' is assigned but its value is never read.* | `x` só recebe valores (`x := ...`) |
| *Parameter 'x' is declared but never used.* | A rotina nunca menciona `x` |

[![Um LOCAL nunca usado fica esmaecido; o mouse sobre ele mostra a mensagem](/images/unused-variable.png)](/images/unused-variable.png)

O que **não** é avisado, para evitar alarme falso:

- Variáveis `PRIVATE`, `PUBLIC` e `MEMVAR`: outra rotina, ou uma macro, pode usá-las.
- Um parâmetro que só recebe valores: pode ser um parâmetro de saída passado por referência (`Foo( @x )`).
- `x += 1`, `x++`, `FOR x := ...` e `DEFAULT x := ...` contam como leitura de `x`.
- Parâmetros de um método declarado dentro de `CLASS ... ENDCLASS`: a implementação é conferida no lugar.

## Rotinas estáticas não usadas

Uma `STATIC FUNCTION` ou `STATIC PROCEDURE` só pode ser chamada do próprio arquivo, então a extensão
sabe quando ela nunca é chamada. O nome aparece apagado, com *Static function 'x' is never called.* O
compilador não avisa disso.

Qualquer menção ao nome fora de textos e comentários conta como uso: uma chamada (`Foo()`), `@Foo()`, um
bloco de código (`{|| Foo() }`) ou um comando (`SET KEY K_F2 TO Foo`). Uma chamada de método
(`oObj:Foo()`) não conta, nem uma chamada de dentro da própria rotina.

```harbour
FUNCTION Main()
   // ? Valida()
RETURN NIL

STATIC FUNCTION Valida()        // apagada: nunca chamada (a chamada está num comentário)
RETURN .T.

STATIC PROCEDURE Recalcula( n ) // apagada: só chama a si mesma
   IF n > 0
      Recalcula( n - 1 )
   ENDIF
RETURN
```

[![Uma STATIC FUNCTION nunca chamada fica esmaecida, com a mensagem Static function is never called](/images/unused-static-function.png)](/images/unused-static-function.png)

## Configure

As duas conferências vêm ligadas, como dicas.

1. Abra as configurações (<kbd>Ctrl</kbd>+<kbd>,</kbd>), **Usuário** ou **Workspace**.
2. Pesquise `harbour.diagnostics`.
3. Em **Unused Variables** e **Unused Functions** escolha:
   - `hint`: o nome fica apagado e uma dica aparece ao passar o mouse (fora do painel Problemas);
   - `warning`: também aparece no painel Problemas, útil para revisar um arquivo inteiro;
   - `off`: não avisa.

```json
{
  "harbour.diagnostics.unusedVariables": "warning",
  "harbour.diagnostics.unusedFunctions": "warning"
}
```

As conferências leem o fonte como está escrito, então não enxergam usos que só existem depois do
pré-processador. Com a [validação](./validation) ligada, o compilador confere de novo ao salvar; um aviso
do compilador sobre uma variável já marcada aqui não se repete.

## Perguntas

| Pergunta | Resposta |
| :------- | :------- |
| Uma rotina está apagada mas é usada | Confira se a chamada não está num comentário ou num texto. Uma chamada montada em tempo de execução (`&( "Foo()" )`) não é vista, mas o Harbour também não consegue chamar uma rotina `STATIC` assim. |
| Nada fica apagado | O arquivo tem de estar na pasta aberta e ser um `.prg`; confira se as configurações não estão em `off`. |
