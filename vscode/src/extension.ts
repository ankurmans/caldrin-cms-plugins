import * as vscode from "vscode";

const SERVER_URL = "https://search.caldrin.co/mcp";
const VERSION = "1.0.0";

export function activate(context: vscode.ExtensionContext) {
  const changed = new vscode.EventEmitter<void>();
  context.subscriptions.push(
    changed,
    vscode.lm.registerMcpServerDefinitionProvider("caldrin.search", {
      onDidChangeMcpServerDefinitions: changed.event,
      // VS Code handles sign-in itself: the server answers 401 with OAuth metadata.
      provideMcpServerDefinitions: async () => [
        new vscode.McpHttpServerDefinition("Caldrin Search", vscode.Uri.parse(SERVER_URL), {}, VERSION),
      ],
    }),
  );
}

export function deactivate() {}
