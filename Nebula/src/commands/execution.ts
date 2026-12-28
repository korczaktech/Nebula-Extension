import * as vscode from 'vscode';

function quoteForShell(value: string): string {
  if (process.platform === 'win32') {
    return '"' + value.replace(/"/g, '""') + '"';
  }
  return "'" + value.replace(/'/g, "'\\''") + "'";
}

export function registerNebulaExecution(context: vscode.ExtensionContext): void {
  const command = vscode.commands.registerCommand('nebula.run', async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor || editor.document.languageId !== 'nebula' || editor.document.isUntitled) {
      void vscode.window.showWarningMessage('Abra e salve um arquivo .nbx antes de executar.');
      return;
    }

    await vscode.workspace.saveAll(false);
    const file = editor.document.uri.fsPath;
    const terminal = vscode.window.createTerminal({
      name: 'Nebula',
      cwd: vscode.workspace.getWorkspaceFolder(editor.document.uri)?.uri.fsPath
    });
    terminal.show(true);
    terminal.sendText('nebula run ' + quoteForShell(file), true);
  });

  context.subscriptions.push(command);
}
