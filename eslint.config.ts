import antfu from '@antfu/eslint-config'

export default antfu({
  ignores: [
    'CLAUDE.md',
    'docs/**/*.md',
  ],
  node: true,
})
