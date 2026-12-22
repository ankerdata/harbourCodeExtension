---
layout: home

hero:
  name: Harbour for VS Code
  text: Write, check, find and debug Harbour code
  tagline: Support for the Harbour and xHarbour languages in Visual Studio Code. This site teaches you to use it, configure it and help build it.
  image:
    src: /harbourIcon.png
    alt: Harbour
  actions:
    - theme: brand
      text: Getting started
      link: /guide/getting-started
    - theme: alt
      text: Download (.vsix)
      link: /guide/getting-started#install
    - theme: alt
      text: Settings
      link: /reference/settings
    - theme: alt
      text: Contribute
      link: /contributing/

features:
  - title: Screen designer
    details: Draw the dialogs of .rc files with the mouse, with guides and measurements; the designer writes the .rc and the code that opens the screen.
    link: /guide/screen-designer/
  - title: Completion of class members
    details: "After object: only the members of its class and of its parents, and the clauses of the commands of your includes."
    link: /guide/completion
  - title: Colors and snippets
    details: Syntax highlighting for .prg and .ch files, and snippets for the usual blocks (IF, FOR, DO CASE, TRY...).
    link: /guide/editing
  - title: Errors while you work
    details: Every time a file is opened or saved, the Harbour compiler checks it and the problems show in the editor.
    link: /guide/validation
  - title: Find your way
    details: Go to the definition of a function, find where it is used, rename it everywhere, list the symbols of a file or of the project.
    link: /guide/navigation
  - title: Tidy code
    details: Format a document with the indentation and the style of your team.
    link: /guide/formatting
  - title: Debugger
    details: Run your program step by step, with breakpoints and the values of the variables.
    link: /guide/debugger
  - title: Compile from VS Code
    details: Tasks that call harbour or hbmk2, with the errors in the Problems panel.
    link: /guide/tasks
---

<div style="max-width: 1100px; margin: 3rem auto 0; text-align: center;">
<video controls muted playsinline preload="metadata" poster="/harbour-xharbour-community/motion/presentation.en.poster.jpg" style="width: 100%; border-radius: 10px; box-shadow: 0 10px 40px rgba(0,0,0,0.3);">
  <source src="/harbour-xharbour-community/motion/presentation.en.mp4" type="video/mp4">
</video>
<p style="margin-top: 0.75rem; font-size: 0.9rem; opacity: 0.75;">
A one-minute tour of the extension in a test VS Code.
</p>
</div>

