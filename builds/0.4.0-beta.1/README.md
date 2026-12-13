# Local Table 0.4.0-beta.1

The beta focuses on System Gateway. Elevation and Vantage Point remain experimental. Expect gaps in rules interactions, interface support and AI play in those pools.

A portable local Netrunner game with an AI opponent. No Node.js, Docker, account, or installation is needed. A modern browser is required. Gameplay and the built-in guide work offline; optional AI chat needs a separately configured provider.

1. Download the ZIP for your computer and extract the **entire** folder.
2. Windows x64: double-click **LocalTable.exe**. macOS: double-click **Local Table.app**. Linux x64: run **./LocalTable** (or open it from your file manager).
3. The game opens in your default browser. Choose a card pool, Runner or Corporation, and a deck, then **Jack in**.
4. Use **Quit game** in the top bar to stop the local server, then close the tab. Closing the tab alone leaves the server running. Launching again opens the same running game.

These beta apps are unsigned by a verified publisher and are not notarized. Windows may show SmartScreen. macOS may require **System Settings → Privacy & Security → Open Anyway** after the first launch attempt. macOS packages have local ad hoc signatures for execution on their intended architecture. Keep the app with its bundled files. On Linux, if your extractor drops the executable permission, run `chmod +x LocalTable`.

Choose **macOS Apple Silicon** for M-series Macs, or **macOS Intel** for Intel Macs. The macOS build requires macOS 13.5 or newer. Windows requires Windows 10 or newer (64-bit). Linux requires a modern x64 distribution with glibc 2.28+ and a desktop browser. Alpine/musl is not supported. ARM Windows and ARM Linux are not included in this build.

Games save in this browser at `http://127.0.0.1:24680`. Use the same browser and address to resume. Different browsers and private windows have separate saves. **Menu → Export game replay** keeps a portable copy. Export before switching browsers or clearing browser data. Developer-server saves at port 5173 are separate; export/import a replay to transfer one.

If your browser does not open, visit **http://127.0.0.1:24680/launch**. Command-line options: `--no-browser`, `--port NUMBER`, `--json`, `--version`. Changing the port uses separate browser storage. Only this computer can connect to the game server.

This is an independent fan project, not an official NSG release. See the included LICENSE, NOTICE.md, and NODE-LICENSE.txt for code and asset notices. Report problems with the build name, operating system, and an exported replay at https://github.com/nicanadian/nzg-netrunner/issues.

## Upgrading from an alpha

Quit the previous launcher first. Export your current game replay and back up your deck library before trying the beta. Keep the previous app in its own folder. A new match replaces the current save. Earlier versions may be unable to import new games.

## Suggested first session

Start with **Guided challenges → Breaking in**. Try the follow-up position, then choose **Browse net-decks** for a deck with a strategy guide. After a match, use **Practice club** to revisit a move or switch sides. Club comments are scripted locally from the game log.

If a decision looks wrong, export the replay before starting another game. Include the turn, the card or server, what you expected and what happened. Review the export before sharing because it can include deck lists, the game seed and your visible board.
