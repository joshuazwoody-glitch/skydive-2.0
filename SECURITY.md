# Security and privacy

This application can observe a shared part of the screen and control mouse/keyboard input. Treat it as a powerful desktop automation tool.

- Start in the offline demo, then test only in a blank, non-sensitive window.
- Keep approval for each consequential action enabled; use Esc to interrupt.
- Never run it elevated as Administrator.
- Do not use it unattended for payments, purchases, messages, posting, account settings, deleting files or other irreversible tasks.
- Use a local image-capable model, Single mode, and turn off hosted verification/voice options when you need screen data to stay on the machine.
- Keep MCP off unless you explicitly need it. Some upstream visual MCP calls can forward images to a hosted decision endpoint.
- Do not put API keys in the repository or in command-line arguments. Local providers do not require a hosted API key.
- Check the upstream security policy and release checksums before updating the application.

Report bugs and security issues to the upstream maintainers using their private reporting instructions:
https://github.com/Valen-Team/open-skydive/security
