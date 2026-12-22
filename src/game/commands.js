// Explicit inversion-of-control port. The app composition root installs UI/story actions here
// so spatial routing never imports dialogue, notebooks or the ending sequence.
export const commands = {
  talk: () => {},
  finishNight: () => {},
  dismiss: () => {},
};

export function installCommands(overrides) {
  Object.assign(commands, overrides);
}
