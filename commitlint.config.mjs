// Formato de commits: Conventional Commits (ver el cerebro, estandares/estandar-de-codigo.md).
export default {
  extends: ['@commitlint/config-conventional'],
  // Los commits automáticos de Dependabot ("Bump x from 1 to 2") no siguen la regla de minúsculas.
  ignores: [(mensaje) => /^(chore|ci|build)(\([^)]*\))?: Bump /.test(mensaje)],
};
