# >>> zsh-setup >>>
# Managed by the zsh-setup skill. Rerunning the skill replaces this block.

HISTFILE=~/.zsh_history
HISTSIZE=100000
SAVEHIST=100000
setopt HIST_IGNORE_ALL_DUPS HIST_REDUCE_BLANKS SHARE_HISTORY

# zsh-shift-select binds into the emacs keymap.
bindkey -e

# Up/Down search history for commands that start with the typed text.
autoload -U up-line-or-beginning-search down-line-or-beginning-search
zle -N up-line-or-beginning-search
zle -N down-line-or-beginning-search
bindkey '^[[A' up-line-or-beginning-search
bindkey '^[OA' up-line-or-beginning-search
bindkey '^[[B' down-line-or-beginning-search
bindkey '^[OB' down-line-or-beginning-search

# Option+Left/Right move by word. Terminals send one of these two forms.
bindkey '^[[1;3D' backward-word
bindkey '^[[1;3C' forward-word
bindkey '^[b' backward-word
bindkey '^[f' forward-word

source ~/.zsh/zsh-shift-select/zsh-shift-select.plugin.zsh

_zsh_setup_brew=${HOMEBREW_PREFIX:-$(brew --prefix)}
source "$_zsh_setup_brew/share/zsh-autosuggestions/zsh-autosuggestions.zsh"
source <(fzf --zsh)
eval "$(zoxide init zsh)"
eval "$(starship init zsh)"

# zsh-syntax-highlighting must be sourced last.
source "$_zsh_setup_brew/share/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh"
unset _zsh_setup_brew
# <<< zsh-setup <<<
