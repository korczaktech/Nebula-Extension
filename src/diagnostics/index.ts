import * as vscode from 'vscode';

type Issue = { start: number; end: number; message: string; code: string };

function scanDelimiters(source: string): Issue[] {
  const issues: Issue[] = [];
  const stack: Array<{ value: string; offset: number }> = [];
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  let state: 'code' | 'line' | 'block' | 'string' = 'code';
  let quote = '';

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    const next = source[i + 1];

    if (state === 'line') {
      if (char === '\n') state = 'code';
      continue;
    }
    if (state === 'block') {
      if (char === '*' && next === '/') { state = 'code'; i += 1; }
      continue;
    }
    if (state === 'string') {
      if (char === '\\\\') { i += 1; continue; }
      if (char === quote) state = 'code';
      continue;
    }
    if (char === '/' && next === '/') { state = 'line'; i += 1; continue; }
    if (char === '/' && next === '*') { state = 'block'; i += 1; continue; }
    if (char === '"' || char === "'") { state = 'string'; quote = char; continue; }

    if (char === '(' || char === '[' || char === '{') {
      stack.push({ value: char, offset: i });
    } else if (char in pairs) {
      const opening = stack.pop();
      if (!opening || opening.value !== pairs[char]) {
        issues.push({ start: i, end: i + 1, code: 'unmatched-delimiter', message: 'Delimitador de fechamento sem abertura correspondente.' });
      }
    }
  }

  for (const opening of stack) {
    issues.push({ start: opening.offset, end: opening.offset + 1, code: 'unclosed-delimiter', message: 'Delimitador não foi fechado.' });
  }
  return issues;
}

function scanDuplicateDeclarations(source: string): Issue[] {
  const masked = source.split('');
  let state: 'code' | 'line' | 'block' | 'string' = 'code';
  let quote = '';
  for (let i = 0; i < masked.length; i += 1) {
    const char = masked[i];
    const next = masked[i + 1];
    if (state === 'line') {
      if (char === '\n') state = 'code'; else masked[i] = ' ';
    } else if (state === 'block') {
      if (char === '*' && next === '/') { masked[i] = masked[i + 1] = ' '; i += 1; state = 'code'; }
      else if (char !== '\n') masked[i] = ' ';
    } else if (state === 'string') {
      if (char === '\\\\') { masked[i] = ' '; if (next !== undefined) { masked[i + 1] = ' '; i += 1; } }
      else if (char === quote) { masked[i] = ' '; state = 'code'; }
      else if (char !== '\n') masked[i] = ' ';
    } else if (char === '/' && next === '/') { masked[i] = masked[i + 1] = ' '; i += 1; state = 'line'; }
    else if (char === '/' && next === '*') { masked[i] = masked[i + 1] = ' '; i += 1; state = 'block'; }
    else if (char === '"' || char === "'") { quote = char; masked[i] = ' '; state = 'string'; }
  }

  const code = masked.join('');
  const declarations = /\\b(?:variavel|definir|mutavel|constante|funcao|estrutura|enumeracao)\\s+([\\p{XID_Start}_][\\p{XID_Continue}_]*)/gu;
  const seen = new Set<string>();
  const issues: Issue[] = [];
  for (const match of code.matchAll(declarations)) {
    const name = match[1].normalize('NFC');
    const start = (match.index ?? 0) + match[0].lastIndexOf(match[1]);
    if (seen.has(name)) {
      issues.push({ start, end: start + match[1].length, code: 'duplicate-declaration', message: 'Declaração duplicada de "' + match[1] + '".' });
    } else {
      seen.add(name);
    }
  }
  return issues;
}

function diagnosticsFor(document: vscode.TextDocument): vscode.Diagnostic[] {
  if (document.languageId !== 'nebula') return [];
  const source = document.getText();
  return [...scanDelimiters(source), ...scanDuplicateDeclarations(source)]
    .sort((a, b) => a.start - b.start)
    .map(issue => {
      const diagnostic = new vscode.Diagnostic(
        new vscode.Range(document.positionAt(issue.start), document.positionAt(issue.end)),
        issue.message,
        vscode.DiagnosticSeverity.Error
      );
      diagnostic.code = issue.code;
      diagnostic.source = 'Nebula';
      return diagnostic;
    });
}

export function registerNebulaDiagnostics(context: vscode.ExtensionContext): void {
  const collection = vscode.languages.createDiagnosticCollection('nebula');
  const update = (document: vscode.TextDocument) => collection.set(document.uri, diagnosticsFor(document));

  for (const document of vscode.workspace.textDocuments) update(document);
  context.subscriptions.push(
    collection,
    vscode.workspace.onDidOpenTextDocument(update),
    vscode.workspace.onDidChangeTextDocument(event => update(event.document)),
    vscode.workspace.onDidSaveTextDocument(update),
    vscode.workspace.onDidCloseTextDocument(document => collection.delete(document.uri))
  );
}
