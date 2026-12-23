// Videos of the features (record.mjs). Each scene has a title (written on its image) and
// run({ page, start, say, poster, end }): prepare the screen, call start() to begin recording,
// say(en, pt) for each caption, poster() on the frame that best shows the feature, end() before
// a cleanup that must not be seen.
// Scenes never save a change in the project, or put the file back before they end.
import fs from 'fs';
import path from 'path';
import { cfg, toLocal } from '../config.mjs';
import { openFile, sleep, keys, command, rect, textRect, clickText, hoverText, waitRect, escape, hidePanel } from '../vscode.mjs';
import { openDesigner, paletteAdd, setProp } from '../designer.mjs';

const project = (...p) => path.join(toLocal(cfg.workDir), 'project', ...p);
const type = async (page, text) => { await page.keyboard.type(text, { delay: 70 }); await sleep(400); };
const press = async (page, key, times = 1) => { for (let i = 0; i < times; i++) { await page.keyboard.press(key); await sleep(350); } };
const save = async (page) => { await keys(page, 'Control+S'); await sleep(3500); };
const suggest = async (page) => { await keys(page, 'Control+Space'); await waitRect(page, '.suggest-widget.visible'); await sleep(1200); };
const problems = async (page) => { await keys(page, 'Control+Shift+M'); await sleep(1200); };
const away = async (page) => { await page.mouse.move(1000, 760); await sleep(300); };

/** Opens a file at its top and waits for the language server. */
async function open(page, name) {
  await openFile(page, name);
  await keys(page, 'Control+Home');
  await sleep(2000);
}

/** Puts the cursor on a new line after the line that holds the text. */
async function newLineAfter(page, text) {
  await clickText(page, text, 0, 1);
  await press(page, 'End');
  await press(page, 'Enter');
}

/** Fails the recording when the feature did not show: a video that "ran" proves nothing by itself. */
const must = (condition, what) => { if (!condition) throw new Error(`the video would not show ${what}`); };
const visible = (page, selector) => waitRect(page, selector, 6000);

/** Runs a change of a file and puts the original content back afterwards. */
async function keeping(relative, run) {
  const original = fs.readFileSync(project(relative));
  try { await run(); } finally { fs.writeFileSync(project(relative), original); }
}

export const scenes = {
  syntax: {
    title: 'Syntax highlighting and snippets',
    async run({ page, start, say, poster }) {
      await open(page, 'main.prg');
      await start();
      say('Syntax highlighting for Harbour and xHarbour', 'Realce de sintaxe para Harbour e xHarbour');
      await sleep(2000);
      say('Matching IF, ELSE and ENDIF are highlighted', 'IF, ELSE e ENDIF do mesmo bloco ficam realçados');
      await clickText(page, 'IF nTotal', 0, 0.08);
      await sleep(2500);
      await newLineAfter(page, 'nTotal := oInvoice:Total()');
      say('Snippets write the whole block for you', 'Os snippets escrevem o bloco inteiro');
      await type(page, 'for');
      await suggest(page);
      await press(page, 'ArrowDown');
      await sleep(1000);
      await poster();
      await press(page, 'Enter');
      await sleep(3500);
    },
  },

  completion: {
    title: 'Code completion',
    async run({ page, start, say, poster }) {
      await open(page, 'main.prg');
      await start();
      await newLineAfter(page, 'nTotal := oInvoice:Total()');
      say('After object: the members of its class', 'Depois de objeto: os membros da classe');
      await type(page, 'oInvoice:');
      await suggest(page);
      await poster();
      say('Choose one and press Enter', 'Escolha um e tecle Enter');
      await press(page, 'ArrowDown', 3);
      await sleep(1200);
      await press(page, 'Enter');
      await sleep(800);
      await press(page, 'Enter');
      say('And the clauses of your own #xcommand', 'E as cláusulas dos seus #xcommand');
      await keys(page, 'Control+Shift+K');
      await newLineAfter(page, 'LOCAL nTotal');
      await type(page, 'DEFINE INVOICE oCopy ');
      await suggest(page);
      say('The list shows the clauses of that command', 'A lista mostra as cláusulas desse comando');
      await sleep(1500);
      await press(page, 'Enter');
      await sleep(1000);
      await escape(page);
      await clickText(page, 'oInvoice:Total', 1, 1);
      await press(page, 'End');
      await press(page, 'Enter');
      say('Parameters and documentation of each function', 'Parâmetros e documentação de cada função');
      await type(page, 'PrintLine( ');
      await waitRect(page, '.parameter-hints-widget', 4000);
      await sleep(3500);
    },
  },

  validation: {
    title: 'Errors from the compiler',
    async run({ page, start, say, poster }) {
      await keeping('src/main.prg', async () => {
        await open(page, 'main.prg');
        await start();
        say('Save the file: the compiler checks it', 'Salve o arquivo: o compilador verifica');
        await newLineAfter(page, 'LOCAL nTotal');
        await type(page, 'x := ');
        await save(page);
        say('The error is underlined and listed in Problems', 'O erro aparece sublinhado e na aba Problemas');
        await problems(page);
        await sleep(2000);
        say('Hover the underline to read the message', 'Passe o mouse no sublinhado para ler a mensagem');
        await hoverText(page, 'x :=');
        await sleep(1500);
        await poster();
        await sleep(2000);
        await away(page);
        await escape(page);
        say('Fix it, save, and it is gone', 'Corrija, salve e o erro some');
        await clickText(page, 'x :=');
        await keys(page, 'Control+Shift+K');
        await save(page);
        await sleep(1000);
      });
    },
  },

  'compiler-messages': {
    title: 'Explanations and quick fixes',
    async run({ page, start, say, poster }) {
      await keeping('src/report.prg', async () => {
        await open(page, 'report.prg');
        await save(page);
        await start();
        say('Hover a warning: what it means and how to fix it', 'Passe o mouse no aviso: o que significa e como resolver');
        await hoverText(page, 'cHeader');
        await sleep(1500);
        await poster();
        await sleep(3000);
        await away(page);
        await escape(page);
        say('Ctrl+. applies the quick fix', 'Ctrl+. aplica a correção rápida');
        await clickText(page, 'cHeader');
        await keys(page, 'Control+.');
        await sleep(2500);
        await press(page, 'Enter');
        await sleep(1000);
        await save(page);
        await sleep(1000);
      });
    },
  },

  'ignore-warnings': {
    title: 'Hide the warnings you choose',
    async run({ page, start, say, poster }) {
      await keeping('.vscode/settings.json', async () => {
        await open(page, 'report.prg');
        await save(page);
        await problems(page);
        await start();
        say('Legacy code can bury you in W0001 warnings', 'Código legado pode encher a tela de avisos W0001');
        await sleep(3000);
        await open(page, 'settings.json');
        await clickText(page, ']', 0, 1);
        await press(page, 'End');
        say('harbour.validation.ignoreWarnings hides chosen codes', 'harbour.validation.ignoreWarnings esconde os códigos escolhidos');
        await type(page, ',');
        await press(page, 'Enter');
        await type(page, '"harbour.validation.ignoreWarnings": ["W0001"]');
        await poster();
        say('Save: the W0001 warnings leave the list', 'Salve: os avisos W0001 saem da lista');
        await save(page);
        await open(page, 'report.prg');
        await save(page);
        say('Only warnings can be hidden, never errors', 'Só avisos podem ser ocultados, nunca erros');
        await sleep(3500);
      });
    },
  },

  'unused-variables': {
    title: 'Unused variables while you type',
    async run({ page, start, say, poster }) {
      await open(page, 'report.prg');
      await start();
      say('Declare a variable and do not use it', 'Declare uma variável e não use');
      await newLineAfter(page, 'LOCAL nPage');
      await type(page, 'LOCAL cDraft');
      await escape(page, 1);
      await sleep(1200);
      say('It fades at once, no compile needed', 'Ela fica esmaecida na hora, sem compilar');
      await hoverText(page, 'cDraft');
      await poster();
      await sleep(2500);
      await away(page);
      await escape(page);
      say('Use it and it comes back', 'Use a variável e ela volta ao normal');
      await newLineAfter(page, 'cHeader := cTitle');
      await type(page, '? cDraft');
      await escape(page, 1);
      await sleep(3000);
    },
  },

  'unused-statics': {
    title: 'Unused STATIC routines',
    async run({ page, start, say, poster }) {
      await open(page, 'report.prg');
      await start();
      say('A STATIC routine nobody calls is faded', 'Rotina STATIC que ninguém chama fica esmaecida');
      await hoverText(page, 'FormatPage');
      await sleep(800);
      await poster();
      await sleep(2500);
      await away(page);
      await escape(page);
      say('Call it and the mark goes away', 'Chame a rotina e a marca desaparece');
      await newLineAfter(page, 'cHeader := cTitle');
      await type(page, '? FormatPage( 1 )');
      await escape(page, 1);
      await sleep(3000);
    },
  },

  navigation: {
    title: 'Go to definition, references, rename',
    async run({ page, start, say, poster }) {
      // the rename writes the files: put both back afterwards
      await keeping('src/main.prg', () => keeping('src/invoice.prg', async () => {
        await open(page, 'main.prg');
        await start();
        say('F12 goes to the definition, in any file', 'F12 vai para a definição, em qualquer arquivo');
        await clickText(page, 'PrintLine');
        await sleep(1200);
        await press(page, 'F12');
        await sleep(2500);
        say('Shift+F12 lists every reference', 'Shift+F12 lista todas as referências');
        await clickText(page, 'PrintLine');
        await keys(page, 'Shift+F12');
        must(await visible(page, '.peekview-widget'), 'the references');
        await sleep(1500);
        await poster();
        await sleep(1500);
        await escape(page);
        say('F2 renames it everywhere', 'F2 renomeia em todos os lugares');
        await clickText(page, 'PrintLine');
        await press(page, 'F2');
        must(await visible(page, '.rename-box'), 'the rename box');
        await sleep(800);
        say('Type the new name and press Enter', 'Digite o novo nome e tecle Enter');
        await keys(page, 'Control+A');
        await type(page, 'PrintAmount');
        await press(page, 'Enter');
        await sleep(2000);
        say('The calls in main.prg changed too', 'As chamadas em main.prg mudaram junto');
        await open(page, 'main.prg');
        await sleep(1500);
      }));
    },
  },

  formatter: {
    title: 'Formatter',
    async run({ page, start, say, poster }) {
      await open(page, 'messy.prg');
      await start();
      say('Code without indentation or spacing', 'Código sem indentação nem espaçamento');
      await sleep(2500);
      say('Format Document applies your team style', 'Formatar Documento aplica o estilo do time');
      await keys(page, 'Shift+Alt+F');
      await sleep(2500);
      const line = await textRect(page, 'LOCAL cMessage');
      const head = await textRect(page, 'FUNCTION Greet');
      must(line && head && line.x > head.x + 10, 'indented code');
      await poster();
      await sleep(2500);
    },
  },

  designer: {
    title: 'Visual screen designer',
    async run({ page, start, say, poster }) {
      const F = await openDesigner(page, 'CLIENTS.rc');
      await sleep(800);
      await start();
      say('Draw .rc dialogs with the mouse', 'Desenhe diálogos .rc com o mouse');
      await sleep(2000);
      say('Add your own components from the palette', 'Adicione seus componentes pela paleta');
      await paletteAdd(page, F, 'Field with label (EXGET)');
      await setProp(page, F, 'Left', '20');
      await setProp(page, F, 'Top', '110');
      say('Set the properties and clauses of each one', 'Defina as propriedades e cláusulas de cada um');
      await setProp(page, F, 'LABEL', 'Name:');
      await sleep(1500);
      await poster();
      await sleep(2000);
    },
  },

  tasks: {
    title: 'Compile with tasks',
    async run({ page, start, say, poster }) {
      const pick = async (label) => {
        const row = await page.evaluate((text) => {
          const found = [...document.querySelectorAll('.quick-input-list .monaco-list-row')].find((r) => r.textContent.includes(text));
          if (!found) return null;
          const box = found.getBoundingClientRect();
          return { x: box.x + 30, y: box.y + box.height / 2 };
        }, label);
        must(row, `the row ${label}`);
        await page.mouse.click(row.x, row.y);
        await sleep(2000);
      };
      const tasks = project('.vscode', 'tasks.json');
      try {
        await open(page, 'invoice.prg');
        await start();
        say('Harbour and hbmk2 tasks, ready to use', 'Tarefas do Harbour e do hbmk2 prontas');
        await command(page, 'Tasks: Run Task');
        await sleep(2000);
        say('Choose the group, then the task', 'Escolha o grupo e depois a tarefa');
        await pick('Harbour');
        await poster();
        await sleep(1500);
        await pick('Generate C');
        say('The compiler runs in the terminal', 'O compilador roda no terminal');
        must(await visible(page, '.terminal-wrapper, .xterm'), 'the terminal');
        await sleep(5000);
      } finally {
        fs.rmSync(tasks, { force: true });
        fs.rmSync(project('src', 'invoice.c'), { force: true });
      }
    },
  },

  debugger: {
    title: 'Debugger',
    async run({ page, start, say, poster, end }) {
      if (!fs.existsSync(project('build', 'main.exe'))) throw new Error('build/main.exe missing: compile the sample project with debug information and dbg_lib.prg first');
      fs.writeFileSync(project('.vscode', 'launch.json'), JSON.stringify({ version: '0.2.0', configurations: [{
        type: 'harbour-dbg', request: 'launch', name: 'Launch', program: '${workspaceFolder}/build/main.exe',
        workingDir: '${workspaceFolder}/build', sourcePaths: ['${workspaceFolder}/src'],
      }] }, null, 2));
      /** Writes where the debugger stopped, so a recording also checks the stepping. */
      const where = async (after) => {
        await sleep(1800);
        const at = await page.evaluate(() => ({
          file: document.querySelector('.tabs-container .tab.active')?.textContent.trim(),
          line: document.querySelector('.line-numbers.active-line-number')?.textContent,
          frames: [...document.querySelectorAll('.debug-call-stack .stack-frame')].slice(0, 3).map((e) => e.textContent.trim()),
        }));
        console.log(`  debug ${after}: ${JSON.stringify(at)}`);
      };
      try {
        await open(page, 'main.prg');
        await start();
        say('F9 sets a breakpoint, F5 starts', 'F9 cria um breakpoint, F5 inicia');
        await clickText(page, 'oInvoice:AddItem', 0, 0.1);
        await press(page, 'F9');
        await sleep(800);
        await press(page, 'F5');
        await waitRect(page, '.debug-toolbar', 15000);
        await keys(page, 'Control+Shift+D');
        await where('F5');
        say('Stopped on the line: variables and call stack', 'Parado na linha: variáveis e pilha de chamadas');
        await sleep(2000);
        say('F10 runs one line at a time', 'F10 executa uma linha de cada vez');
        await press(page, 'F10');
        await where('F10');
        await press(page, 'F10');
        await where('F10 again');
        say('F11 steps into the method', 'F11 entra no método');
        await press(page, 'F11');
        await where('F11');
        await poster();
        await sleep(1500);
        say('Shift+F11 returns to the caller', 'Shift+F11 volta para quem chamou');
        await keys(page, 'Shift+F11');
        await where('Shift+F11');
        say('Each value is in the Variables view', 'O valor de cada variável está na visão Variáveis');
        await sleep(1000);
        const values = await page.evaluate(() => document.querySelector('.debug-viewlet, [id="workbench.view.debug"]')?.textContent ?? '');
        must(/NTOTAL.*\d/i.test(values), 'the value of the variable');
        await sleep(2000);
        end();
      } finally {
        await command(page, 'Debug: Stop');
        await sleep(1500);
        fs.rmSync(project('.vscode', 'launch.json'), { force: true });
      }
    },
  },
};
