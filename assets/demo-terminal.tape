# vybz-langlauf: real terminal recording of the quick start and one headless run.
#
# Recorded with VHS 0.12 (https://github.com/charmbracelet/vhs) from the repository root:
#   vhs assets/demo-terminal.tape
# Before recording, VYBZ_DEMO_DIR points to an empty git repository; the plugin is not installed yet.
# The hidden lines start Git Bash from PowerShell (on Windows "bash" would start WSL) and move into that folder.
# On macOS or Linux, use Set Shell "bash" and drop the first two hidden lines.
# Waiting times are cut out with Hide and Show. Everything else is shown as it ran.
# The output of the claude -p runs goes to start.log and next.log; the recording shows their results instead.

Output assets/demo-terminal.gif

Require claude
Require git
Require node

Set Shell "powershell"
Set FontFamily "Cascadia Mono"
Set FontSize 20
Set Width 1280
Set Height 720
Set Padding 28
Set Margin 44
Set MarginFill "assets/demo-terminal-bg.png"
Set WindowBar Colorful
Set BorderRadius 14
Set Framerate 20
Set TypingSpeed 28ms
Set WaitTimeout 25m
Set Theme { "name": "DailyVYBZ", "background": "#0A0A0A", "foreground": "#F4F4F4", "cursor": "#DD428C", "selection": "#333333", "black": "#0A0A0A", "red": "#F2696C", "green": "#F4F4F4", "yellow": "#F2696C", "blue": "#9C54A1", "magenta": "#DD428C", "cyan": "#DD428C", "white": "#F4F4F4", "brightBlack": "#8A8A8A", "brightRed": "#F2696C", "brightGreen": "#FFFFFF", "brightYellow": "#F2696C", "brightBlue": "#9C54A1", "brightMagenta": "#DD428C", "brightCyan": "#DD428C", "brightWhite": "#FFFFFF" }

Hide
Type "& 'C:/Program Files/Git/bin/bash.exe' --noprofile --norc"
Enter
Sleep 3s
Type `export PS1='\[\e[38;2;221;66;140m\]$\[\e[0m\] ' PS2='' && cd "$VYBZ_DEMO_DIR" && clear`
Enter
Sleep 2s
Show

# 1 and 2: add the marketplace and install the plugin.
Type "claude plugin marketplace add DailyVYBZ/vybz-langlauf"
Sleep 400ms
Enter
Hide
Wait /\$\s*$/
Show
Sleep 1500ms
Type "claude plugin install vybz-langlauf@dailyvybz"
Sleep 400ms
Enter
Hide
Wait /\$\s*$/
Show
Sleep 2s

# 3: set up the project, headless with --yes.
Type `claude -p "/vybz-langlauf:vybz-start A small Node.js CLI that counts \`
Enter
Type `  lines, words and characters --yes" --max-turns 40 --max-budget-usd 3 \`
Enter
Type `  --permission-mode dontAsk \`
Enter
Type `  --allowedTools "Read,Write,Edit,Glob,Grep,Agent,Bash(git *),Bash(node *)" > start.log`
Sleep 400ms
Enter
Hide
Wait /\$\s*$/
Show
Sleep 800ms
Type "ls"
Enter
Sleep 3s
Hide
Type "clear"
Enter
Sleep 1s
Show

# One headless run of vybz-next: build, test, verifier, local commit, stop.
Type `claude -p "/vybz-langlauf:vybz-next" --max-turns 40 --max-budget-usd 3 \`
Enter
Type `  --permission-mode dontAsk \`
Enter
Type `  --allowedTools "Read,Write,Edit,Glob,Grep,Agent,Bash(git *),Bash(node *)" > next.log`
Sleep 400ms
Enter
Hide
Wait /\$\s*$/
Show
Sleep 800ms
Type "git log --oneline"
Enter
Sleep 2500ms
Type `grep -c '"passes": true' FEATURES.json`
Enter
Sleep 2s
Type "node --test 2>&1 | tail -n 8"
Enter
Sleep 6s
