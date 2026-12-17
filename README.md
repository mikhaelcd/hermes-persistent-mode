# ∞ Persistent Mode for Hermes

A composer switch for more thorough follow-through. Works without DEX. Part of [DEX for Hermes](https://github.com/mikhaelcd/dex-hermes) since 1.1. If you already have the bundled plugin, enable it rather than installing twice.

## Install

```sh
hermes plugins install mikhaelcd/hermes-persistent-mode --enable
```

For a named agent use `hermes -p NAME plugins install mikhaelcd/hermes-persistent-mode --enable`. In Desktop open **Hermes Market → Plugins → Installed** and enable **Persistent Mode**. Reopen Desktop if needed. Tested against Hermes 1.0.4. Placement follows the host composer action slot.

Click ∞ before sending. The active label reads Persistent. Click again to turn it off for subsequent sends. The control is app-wide; choices are local to the device and keyed by connection, profile and conversation. A fresh draft has no durable ID until submission. The plugin stores no chat content itself.

## What it does

Composer middleware adds a follow-through request to the model copy, keeping the user bubble unchanged. It asks the assistant to verify deliverables, pursue meaningful improvements within scope, and respect explicit limits. Slash commands pass through. The optional Python hooks recognize the request and ask for at most one extra review when Hermes reports edited paths and allows a verification nudge. This is a heuristic, not a permission or security boundary. The model can use more tokens. A disabled backend means composer guidance only.

It does not change reasoning effort or models, guarantee results, renew deadlines, run scheduled jobs or keep Hermes alive. Stop a running task with the native Stop control. Disable the plugin in Desktop and run `hermes plugins disable persistent-mode` to disable the backend.

## Checks

Run `node test.mjs`, `python test_hooks.py`, and `hermes plugins validate .` from the repository. The JavaScript harness mocks SDK state; test the actual renderer separately.
