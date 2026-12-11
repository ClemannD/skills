---
name: zsh-setup
description: Sets up Dylan's zsh environment on a Mac - a two-line Starship prompt (time, full path from ~ or /, repo, git status), up-arrow history search by prefix, Shift and Option+Shift text selection on the command line, autosuggestions, syntax highlighting, fzf, and zoxide. Use when asked to "set up my shell", "set up zsh", "install my prompt", or to bring a new machine's terminal in line with the others.
---

# zsh setup

Installs the shell setup and writes two files: `~/.config/starship.toml` and a marked block at the
end of `~/.zshrc`. Rerunning the skill replaces the block, so it is safe to run on a machine that
already has it.

Assumes macOS with Homebrew and zsh as the login shell. It is not tested on Linux.

## Rules

- `~/.zshrc` often holds API tokens and passwords. Never print it, `cat` it, or read it into
  context. Work with `grep -n` on the marker lines only.
- Don't change anything in `~/.zshrc` outside the marked block.
- Back up every file before you change it.

## Steps

1. Check the prerequisites. Stop and tell the user if one fails.

   ```bash
   [ "$(uname)" = Darwin ] && command -v brew && command -v git
   ```

2. Install the tools and the selection plugin.

   ```bash
   brew install starship fzf zoxide zsh-autosuggestions zsh-syntax-highlighting
   if [ -d ~/.zsh/zsh-shift-select ]; then
     git -C ~/.zsh/zsh-shift-select pull --ff-only
   else
     git clone --depth 1 https://github.com/jirutka/zsh-shift-select ~/.zsh/zsh-shift-select
   fi
   ```

3. Write the prompt config from [files/starship.toml](./files/starship.toml). If
   `~/.config/starship.toml` exists and differs, show the user the diff and ask before you
   replace it. Copy the old file to `~/.config/starship.toml.bak-<date>` first.

4. Back up `~/.zshrc` to `~/.zshrc.bak-<date>`. Then remove any old block and append the new one
   from [files/zshrc-block.zsh](./files/zshrc-block.zsh), where `$SKILL_DIR` is this skill's folder:

   ```bash
   touch ~/.zshrc
   cp ~/.zshrc ~/.zshrc.bak-$(date +%F)
   sed -i '' '/^# >>> zsh-setup >>>$/,/^# <<< zsh-setup <<<$/d' ~/.zshrc
   printf '\n' >> ~/.zshrc
   cat "$SKILL_DIR/files/zshrc-block.zsh" >> ~/.zshrc
   ```

   The block must stay at the end of the file, because zsh-syntax-highlighting has to load after
   every other widget. If the user's own config calls `bindkey -v` (vi mode), tell them: the block
   switches to the emacs keymap, which shift-select needs.

5. Verify in a fresh shell. The output must show the bindings and no errors.

   ```bash
   zsh -i -c 'bindkey | grep -E "1;4D|beginning-search"; starship --version' 2>&1 | tail -8
   ```

6. Tell the user to open a new terminal tab, then check the key codes their terminal sends.

## Terminal key codes

The bindings expect the standard macOS codes: Option+Shift+Left sends `^[[1;4D`, Option+Left sends
`^[[1;3D` or `^[b`. To see what a terminal sends, run `cat -v`, press the keys, then Ctrl-C. Add a
`bindkey` line to the block for any code that differs.

If Up doesn't filter history either, the terminal is editing the input line itself (Warp works
this way). zsh plugins can't change that terminal's input; the Starship prompt may still render.

## Rolling back

```bash
cp ~/.zshrc.bak-<date> ~/.zshrc
```
