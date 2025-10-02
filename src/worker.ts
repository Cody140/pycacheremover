// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed

export  async function findAndDeletePyCache(): Promise<void> {
    
    const pycacheFolders = await findFoldersExactly('__pycache__');
    
    if (pycacheFolders.length === 0) {
        vscode.window.showInformationMessage('No __pycache__ folders found');
        return;
    }
    
    const answer = await vscode.window.showWarningMessage(
        `Found ${pycacheFolders.length} __pycache__ folders. Delete them all?`,
        { modal: true },
        'Delete All'
    );
    
    if (answer === 'Delete All') {
        await deleteFolders(pycacheFolders);
    }
}

async function findFoldersExactly(folderName: string): Promise<vscode.Uri[]> {
    const items = await vscode.workspace.findFiles(
        `**/${folderName}/**`,
        '**/node_modules/**,**/.git/**,**/venv/**,**/.venv/**'
    );
    
    const folderUris = new Set<string>();
    
    for (const uri of items) {
        const pathParts = uri.path.split('/');
        const targetIndex = pathParts.indexOf(folderName);
        
        if (targetIndex !== -1) {
            const folderPath = pathParts.slice(0, targetIndex + 1).join('/');
            const folderUri = vscode.Uri.parse(uri.scheme + ':' + folderPath);
            folderUris.add(folderUri.toString());
        }
    }
    
    return Array.from(folderUris).map(uriStr => vscode.Uri.parse(uriStr));
}

async function deleteFolders(folders: vscode.Uri[]): Promise<void> {
    let successCount = 0;
    let errorCount = 0;
    
    for (const folderUri of folders) {
        try {
            await vscode.workspace.fs.delete(folderUri, { 
                recursive: true 
            });
            console.log(`✅ Deleted: ${folderUri.fsPath}`);
            successCount++;
        } catch (error) {
            console.error(`❌ Error deleting ${folderUri.fsPath}:`, error);
            errorCount++;
        }
    }
    
    vscode.window.showInformationMessage(
        `Deleted ${successCount} __pycache__ folders${errorCount > 0 ? `, ${errorCount} errors` : ''}`
    );
}
