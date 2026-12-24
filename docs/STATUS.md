# Project status

Checked: 2026-12-23.

## Active product

The active product is the Windows-capable Open Skydive desktop-agent source at:
`app/open-skydive`

Pinned source:
`0cbc23a18377c9a5d6bf93a0c113cb78dff386c5`

Upstream reports package version `0.6.4` at that pin. This is an upstream application, preserved as its own Git submodule with its own history and Apache-2.0 licence. The root repository supplies the product selection, Windows bootstrap commands, local setup/privacy guidance and a Windows CI entry point.

## What is verified before this repository's first run

- The selected upstream source commit had a successful upstream CI run:
  https://github.com/Valen-Team/open-skydive/actions/runs/51483980275
- Its upstream CI configuration includes unit tests on Windows.
- Its v0.6.4 release provides Windows x64 packaging, but its Windows installer is documented as unsigned.

## What still needs this repository's own run

- The new root/submodule structure needs its first GitHub Actions run.
- The setup and start scripts need to be run on a real Windows machine.
- Desktop-control permissions and at least one blank-window interaction need to be tested on the target PC.
- The selected local vision model must be downloaded and checked on the target PC.
- A source-based Windows installer has not been built or signed by this repository.

Do not call this complete or production-certified until those checks pass. The previous network-monitoring aggregate is preserved on its archive branch and is not part of this active desktop-agent project.
