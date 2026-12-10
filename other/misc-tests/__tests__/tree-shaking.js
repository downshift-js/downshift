/**
 * @jest-environment node
 */
/*
 * Validates that the built ESM bundle is tree-shakeable: a consumer that
 * imports one export should not get the code of the others, and a consumer
 * that imports nothing should get no code at all.
 *
 * Bundles with Rollup (in production mode) and inspects what is left.
 */
import fs from 'fs'
import path from 'path'
import {rollup} from 'rollup'

const ESM_BUNDLE = path.join(__dirname, '../../../dist/downshift.esm.mjs')
const ENTRY = '\0entry'

const EXPORTS = {
  Downshift: 'default as Downshift',
  resetIdCounter: 'resetIdCounter',
  useSelect: 'useSelect',
  useCombobox: 'useCombobox',
  useMultipleSelection: 'useMultipleSelection',
  useTagGroup: 'useTagGroup',
}

/**
 * Bundles `entrySource` against the built ESM file, with every other import
 * left external, and returns the output without its import statements.
 */
async function bundle(entrySource) {
  const build = await rollup({
    input: ENTRY,
    external: id => id !== ENTRY && id !== ESM_BUNDLE,
    onwarn() {},
    plugins: [
      {
        name: 'virtual-entry',
        resolveId: id => (id === ENTRY || id === ESM_BUNDLE ? id : null),
        load: id => (id === ENTRY ? entrySource : null),
        transform: code =>
          code.replace(/process\.env\.NODE_ENV/g, '"production"'),
      },
    ],
  })
  const {output} = await build.generate({format: 'es'})

  return output[0].code.replace(/^import\s[^;]*;\n/gm, '').trim()
}

// Names without the `_` prefix and `$1` suffix that Babel and Rollup may add.
function getTopLevelDeclarations(code) {
  return [...code.matchAll(/^(?:function|var|const|let|class) ([\w$]+)/gm)].map(
    ([, name]) => name.replace(/^_/, '').replace(/\$\d+$/, ''),
  )
}

test('importing nothing from downshift adds no code', async () => {
  const code = await bundle(`import ${JSON.stringify(ESM_BUNDLE)}`)

  expect(code).toBe('')
})

test('importing only resetIdCounter adds no other code', async () => {
  const code = await bundle(
    `export {resetIdCounter} from ${JSON.stringify(ESM_BUNDLE)}`,
  )

  expect(getTopLevelDeclarations(code)).toEqual(['resetIdCounter'])
})

test.each(Object.keys(EXPORTS))(
  'importing only %s does not add the other exports',
  async name => {
    const code = await bundle(
      `export {${EXPORTS[name]}} from ${JSON.stringify(ESM_BUNDLE)}`,
    )
    const declarations = getTopLevelDeclarations(code)
    const others = Object.keys(EXPORTS).filter(other => other !== name)

    expect(declarations).toContain(name)
    others.forEach(other => expect(declarations).not.toContain(other))
  },
)

// Rollup can drop `fn.prop = value` when `fn` is unused, but other bundlers
// (Rolldown in Vite, Terser in webpack) can't always prove it is safe. Attach
// properties with `/*#__PURE__*/ Object.assign(fn, {...})` instead.
test('the ESM bundle has no top-level property assignments', () => {
  const code = fs.readFileSync(ESM_BUNDLE, 'utf8')

  // On failure, Jest prints the matched assignments.
  expect(code.match(/^[A-Za-z_$][\w$]*(\.[\w$]+)+ = .*$/gm)).toBeNull()
})
