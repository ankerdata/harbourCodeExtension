# Cómo contribuir

¡Gracias por querer ayudar! Correcciones, funciones nuevas, traducciones y mejor documentación son
bienvenidas. Esta página explica el camino de una idea hasta un pull request aceptado.

## El camino de un cambio

1. **Abre una issue** en el [repositorio](https://github.com/ankerdata/harbourCodeExtension/issues)
   describiendo el problema o la idea, antes de escribir mucho código. Puede que alguien ya esté en
   ello, o tenga una pista.
2. Haz un **fork** del repositorio en GitHub y clona tu fork.
3. **Crea una rama** desde `master`, con el tipo de cambio y la issue en el nombre:
   `bugfix/80-descripcion-corta` o `feature/40-descripcion-corta`. Una rama por cambio.
4. **Escribe el cambio**, con pruebas ([Preparar el entorno](./development)).
5. **Actualiza la documentación**: la página de la función en `docs/` y sus traducciones
   ([Escribir la documentación](./docs)), y una entrada en `client/CHANGELOG.md` con el problema, la
   causa y la solución.
6. **Abre un pull request** desde tu rama hacia `master` del repositorio original, enlazando la issue
   (`Closes #80`).
7. El CI ejecuta la comprobación de tipos y las pruebas en Linux, Windows y macOS. Un mantenedor lo
   revisa.

[![El camino de un cambio: issue, fork, rama, cambio con pruebas, documentación, pull request, CI y revisión, aceptado](/images/contributing-path-es.svg)](/images/contributing-path-es.svg)

## Reglas del proyecto

- **Inglés** en el código, los comentarios, los mensajes de commit, los pull requests, el README y el
  CHANGELOG. Los textos que ve el usuario se traducen ([Traducir](./translating)).
- **Genérico**: nada específico de una empresa o proyecto en el código. Lo específico va en la
  configuración de ese proyecto.
- **Pruebas** para cada corrección y función: están en `client/test` y `server/test` (Jest).
- **Pull requests pequeños** se revisan antes: un tema cada uno.
- **Mensajes de commit** que empiezan con un verbo en imperativo y dicen qué cambia:
  *Skip unreadable workspace entries instead of crashing*.

## Ramas de un fork con muchos cambios

Cuando mantienes varios pull requests abiertos a la vez, una rama de integración ayuda a probarlos
juntos antes de que se acepten:

```
master ─┬─ bugfix/...  ─┐
        ├─ feature/... ─┼─► staging   (todas juntas, para probar la extensión completa)
        └─ docs/...    ─┘
```

- Cada pull request se abre desde su propia rama, nunca desde `staging`.
- `staging` solo recibe merges de esas ramas; `git config rerere.enabled true` hace que git recuerde
  cómo se resolvió cada conflicto, y el siguiente merge es rápido.
- Cuando un pull request se acepta en el original, actualiza tu `master` y rehaz `staging` encima.
