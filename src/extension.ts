import * as vscode from 'vscode';
import { registerNebulaCompletions } from './providers/completion/provider';
import { registerNebulaDiagnostics } from './diagnostics';
import { registerNebulaExecution } from './commands/execution';

export function activate(context: vscode.ExtensionContext): void {
  registerNebulaCompletions(context);
  registerNebulaDiagnostics(context);
  registerNebulaExecution(context);
}

export function deactivate(): void {
}
