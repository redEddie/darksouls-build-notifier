import * as vscode from 'vscode';
import * as path from 'path';
import * as cp from 'child_process';

export function activate(context: vscode.ExtensionContext) {
    console.log('Dark Souls Extension is active!');

    // Manual trigger command for testing
    const manualTrigger = vscode.commands.registerCommand('darksouls-build-notifier.notify', () => {
        // 1. Play sound
        playSound(context, 'you-died-dark-souls.wav');

        // 2. Show visual notification based on settings
        const config = vscode.workspace.getConfiguration('darksouls-build-notifier');
        const notificationStyle = config.get<string>('notificationStyle');

        if (notificationStyle === 'terminal') {
            showInTerminal();
        } else if (notificationStyle === 'webview') {
            showVisualOnly();
        } else { // Default to 'message'
            showMessageNotification();
        }
    });
    context.subscriptions.push(manualTrigger);

    // Listen for debug sessions starting
    context.subscriptions.push(vscode.debug.onDidStartDebugSession((session: vscode.DebugSession) => {
        if (session.type === 'debugpy') {
            playSound(context, 'DS_Mail.mp3'); // Sound for starting
        }
    }));

    // Listen for debug sessions ending
    context.subscriptions.push(vscode.debug.onDidTerminateDebugSession((session: vscode.DebugSession) => {
        if (session.type === 'debugpy') {
            playSound(context, 'DS_Mama.mp3'); // Sound for ending

            const config = vscode.workspace.getConfiguration('darksouls-build-notifier');
            const notificationStyle = config.get<string>('notificationStyle');
    
            if (notificationStyle === 'terminal') {
                showInTerminal();
            } else if (notificationStyle === 'webview') {
                showVisualOnly();
            } else { // Default to 'message'
                showMessageNotification();
            }
        }
    }));
}

function playSound(context: vscode.ExtensionContext, soundFileName: string) {
    const soundFile = path.join(context.extensionPath, 'media', soundFileName);

    // Use mplayer to play the sound.
    cp.exec(`mplayer "${soundFile}"`, (err, stdout, stderr) => {
        if (err) {
            // Log the error but don't bother the user with a popup.
            console.error(`mplayer command failed for ${soundFileName}:`, stderr);
        }
    });
}

function showInTerminal() {
    const terminal = vscode.window.createTerminal('Dark Souls Notifier');
    terminal.sendText(`echo -e "\\e[31m"`); // Set text color to red
    terminal.sendText(`cat << "EOF"

██╗   ██╗ ██████╗ ██╗   ██╗     ██████╗ ██╗ ██████╗ 
╚██╗ ██╔╝██╔═══██╗██║   ██║    ██╔════╝ ██║██╔════╝ 
 ╚████╔╝ ██║   ██║██║   ██║    ██║  ███╗██║██║  ███╗
  ╚██╔╝  ██║   ██║██║   ██║    ██║   ██║██║██║   ██║
   ██║   ╚██████╔╝╚██████╔╝    ╚██████╔╝██║╚██████╔╝
   ╚═╝    ╚═════╝  ╚═════╝      ╚═════╝ ╚═╝ ╚═════╝ 
                                                    
                  YOU DIED                              
EOF`);
    terminal.show();

    // Close the terminal after a few seconds
    setTimeout(() => {
        terminal.dispose();
    }, 4000);
}

function showMessageNotification() {
    vscode.window.showErrorMessage('YOU DIED');
}

function showVisualOnly() {
    // This webview only shows a visual element, so it is not affected by autoplay policies.
    const panel = vscode.window.createWebviewPanel(
        'darkSoulsVisual', 
        'YOU DIED', 
        vscode.ViewColumn.Active, 
        {}
    );

    panel.webview.html = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>YOU DIED</title>
            <style>
                @import url('https://fonts.googleapis.com/css2?family=IM+Fell+English&display=swap');
                body, html {
                    margin: 0;
                    padding: 0;
                    width: 100%;
                    height: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background-color: black;
                    overflow: hidden;
                }
                h1 {
                    color: #a32a2a; /* A classic dark red */
                    font-family: 'IM Fell English', serif; /* A more thematic, old-style font */
                    font-size: 10rem;
                    font-weight: 400;
                    text-align: center;
                    animation: fadeIn 2s ease-in, flicker 4s infinite alternate;
                    text-shadow: 0 0 10px #ff0000, 0 0 20px #c13535;
                }
                @keyframes fadeIn {
                    0% { opacity: 0; }
                    100% { opacity: 1; }
                }
                @keyframes flicker {
                    0%, 18%, 22%, 25%, 53%, 57%, 100% {
                        text-shadow:
                        0 0 4px #a32a2a,
                        0 0 11px #a32a2a,
                        0 0 19px #a32a2a,
                        0 0 40px #c13535,
                        0 0 80px #c13535;
                    }
                    20%, 24%, 55% {        
                        text-shadow: none;
                    }
                }
            </style>
        </head>
        <body>
            <h1>YOU DIED</h1>
        </body>
        </html>
    `;

    // Close the panel after a few seconds
    setTimeout(() => {
        panel.dispose();
    }, 4000);
}

export function deactivate() {}
