---
name: downshift-dev
description:
  How to make changes in the downshift repo and its sibling downshift-docs and
  downshift-examples repos. Covers the hook architecture (reducers,
  stateChangeTypes, control props, prop getters), the gotchas that break builds
  or users, and the checklists for shipping a new feature, a bug fix, or a docs
  improvement with the right tests, types and docs. Use for any change to src/,
  the hook READMEs, e2e/ or docusaurus/ pages, or the docs and examples repos.
---

# Developing downshift

Priorities, in order: new features, bug fixes, docs improvements. Every change
ships with tests (100% coverage is enforced), types and docs in the same PR.

## The three repos

| Repo               | Path (siblings)         | What lives there                                                                                                                                                                                                                                                                                                                                                       |
| ------------------ | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| downshift          | `./`                    | Library source, **API reference** (`README.md` for the `Downshift` component, `src/hooks/<hook>/README.md` per hook), migration guides, e2e demo pages (`docusaurus/pages`)                                                                                                                                                                                            |
| downshift-docs     | `../downshift-docs`     | downshift-js.com. Docusaurus 2 site, one MDX page per hook in `docs/hooks/*.mdx` with ` ```jsx live ` blocks. Live-block identifiers come from `src/theme/ReactLiveScope/index.js`. Run with `npm start`.                                                                                                                                                              |
| downshift-examples | `../downshift-examples` | Runnable CRA catalog. Each example is `src/hooks/<hook>/<kebab-name>.js` (or a folder with `index.js`) that calls `render(...)` into `#root` when imported. It is listed as `[slug, title]` in the `guides` array in `src/index.js` and routed by `?example=<hook>/<slug>`. The README "Recipes" table links them. CodeSandbox links in the docs point at these files. |

Docs and examples depend on the **published** npm version (`downshift` is pinned
in both `package.json` files). Document or demo a new feature there only after
it is released, and bump the pin in the same change.

## Source map

- `src/hooks/useCombobox`, `src/hooks/useSelect`: TypeScript. Each hook has
  `index.ts` (hook and prop getters), `reducer.ts`, `stateChangeTypes.ts`,
  `index.types.ts` (public types), `utils/propTypes.ts`, `README.md`, and
  `__tests__/` (one file per getter, plus `props`, `returnProps`, `memo`,
  `utils`).
- `src/hooks/useTagGroup`: TypeScript, newer, with its own `getMergedProps`,
  `getInitialState`, `isStateEqual` and `useElementIds` in `utils/`.
- `src/hooks/useMultipleSelection`: JavaScript and **deprecated** in favour of
  useTagGroup. Bug fixes only. Put new multi-select features in useTagGroup.
- `src/downshift.js`: the legacy render-prop `Downshift` component (JS, types in
  `src/downshift.types.ts`, Flow types in `flow-typed/`). Prefer the hooks for
  new features and ask before adding one here.
- `src/hooks/utils`: shared hook machinery (see state flow below), plus
  `reducer.ts`, the **common reducer** that handles item mouse move, menu mouse
  leave, toggle and the `Function*` actions for useSelect and useCombobox.
- `src/utils`: generic helpers (`callAllEventHandlers`, `handleRefs`,
  `getHighlightedIndex`, `getNonDisabledIndex`, `getState`, `debounce`,
  `useLatestRef`, ...).
- `typings/index.d.ts` only re-exports the `.d.ts` files that `tsc` generates
  into `dist/` from `src/**/index.types.ts`. Change public types in
  `index.types.ts`, never in `typings/`.

## State flow (useSelect, useCombobox, useTagGroup)

1. A prop getter's handler or an action function calls
   `dispatch({type: stateChangeTypes.X, ...payload})`.
2. `useEnhancedReducer` (`src/hooks/utils/useEnhancedReducer.ts`) merges the
   controlled props into state (`getState`), runs the hook reducer (unknown
   types fall through to the common reducer), then runs the user's
   `stateReducer(state, {...action, changes})`.
3. An effect compares the previous and next state (`isStateEqual`) and calls the
   `on<Key>Change` handlers and `onStateChange` (`callOnChangeProps.ts`). The
   handler name is derived from the state key, so a new state key gets its
   `on<Key>Change` prop automatically.
4. `useControlledReducer` returns state with the controlled props applied again.
   useCombobox has its own version, which dispatches
   `ControlledPropUpdatedSelectedItem` to sync `inputValue` when a controlled
   `selectedItem` changes.

Initial state precedence is: controlled prop, then `initial*`, then `default*`,
then `dropdownDefaultStateValues`. `default*` is also what `reset` and
post-selection states use.

## Rules that are easy to break

- **A new state change type touches four places**: the
  `productionEnum('__name__')` export in `stateChangeTypes.ts`, the enum in
  `index.types.ts`, a new `...Action` type added to the `...ReducerAction` union
  (and any new payload field on the `...DispatchAction` interface), and the
  `stateChangeTypes` list in the hook README. **Append it at the end of
  `stateChangeTypes.ts`**: in production builds the macro replaces each value
  with its declaration index, so inserting in the middle renumbers the rest.
  Tests and docs must compare against `useX.stateChangeTypes.Name`, never the
  string literal.
- **A new prop** goes in `Use<Hook>Props` (and in `Use<Hook>MergedProps` if it
  gets a default), `utils/propTypes.ts`, the defaults (`dropdownDefaultProps` or
  the hook's `getMergedProps`), and a `### propName` section in the hook README,
  under Basic or Advanced Props and in the table of contents.
- **React Compiler compatibility** (see #1690): `stateRef = useLatestRef(state)`
  may be read only in event handlers and effects, **never while rendering or in
  the body of a getter**. Getters read state values captured at render time.
  Getters and actions are wrapped in `useCallback` or `useMemo` with complete
  dependency lists. The `react-hooks/refs` lint rule is an error, so do not
  silence it. `docusaurus/pages/useCombobox_compiled.jsx` and
  `e2e/useCombobox.spec.ts` cover the compiled build.
- **Handler composition**: always use
  `callAllEventHandlers(userHandler, downshiftHandler)`, user handler first. A
  user can set `event.preventDownshiftDefault = true` (or set it on
  `nativeEvent`) to skip downshift's handler. When `rest.disabled` is set,
  getters omit their handlers. Disabled items come only from `isItemDisabled`.
  Passing `disabled` to `getItemProps` only produces a warning.
- **Platform branches** use `isReactNative`, `isReactNativeWeb` and `isPreact`
  from `src/is.macro`. Mark untested platform branches with
  `/* istanbul ignore next (react-native) */` (or `(preact)`, `(ssr)`) so
  coverage stays at 100%.
- **Getter return shape**: tests assert the order of returned keys
  (`Object.keys(getInputProps())`). If you add a returned prop, update those
  assertions and snapshots on purpose.
- **Outside clicks**: `useMouseAndTouchTracker` dispatches `InputBlur` or
  `ToggleButtonBlur` with `source: 'outside'`. A blur from `onBlur` has no
  `source`. Keep `source` typed on both the action type and the `DispatchAction`
  interface.
- **Breaking changes** need a section in `src/hooks/MIGRATION_V<next>.md` and a
  link from the hook README's "Migration through breaking changes" section.

## Commands

Tests are fast, so run them often.

```sh
npx kcd-scripts test --watchAll=false src/hooks/useCombobox   # one hook, ~2s
npx kcd-scripts test --watchAll=false --coverage              # whole suite plus the 100% coverage gate
npm run test:ts      # tsc on src/, e2e/ and docusaurus/, ~3s
npm run lint         # eslint (kcd-scripts config plus react-hooks/refs)
npm run format:check # prettier; fix with `npx prettier --write .`
npm run test:ssr     # renders src without a DOM, then hydrates the hooks (test/ssr)
npm run build-and-test   # builds dist/, then the suites that need it:
                         #   test:build (exports, tree-shaking), test:preact,
                         #   test:native (React Native), test:native-web,
                         #   test:types (the samples in test/types)
npm run test:e2e     # builds the docusaurus pages and runs Playwright (chromium)
npm run validate     # everything CI runs
```

`test/types/*.test-d.tsx` are type tests of the public typings: sample usage
that must compile, and a `RejectedUsage` block of `@ts-expect-error` lines that
must not. `npm run test:types` checks them against the built `dist/`, so run
`npm run build` first (`build-and-test` does both). When you change public
types, add a sample for new usage and a `@ts-expect-error` line for misuse the
types should catch. Keep each one to a single error, because the directive hides
any error on its line.

## Workflow: new feature

1. Find the right hook. If behaviour is shared by useSelect and useCombobox, it
   probably belongs in `src/hooks/utils` or the common reducer. Change both
   hooks together, as #1705 did.
2. Types first (`index.types.ts`), then propTypes and defaults, then the
   reducer, then the hook and getters.
3. Tests: add cases to the matching `__tests__/<getter>.test.js` (user
   interactions through `renderCombobox` or `renderSelect`) and `props.test.js`
   (prop behaviour, `stateReducer` and `on*Change` calls). Reuse the helpers in
   `src/hooks/testUtils` and `__tests__/utils`. Hook tests mock
   `useGetterPropsCalledChecker` and `React.useId`. Copy that setup from a
   sibling test file.
4. Real focus, blur, touch or scroll behaviour: also add a scenario to the
   docusaurus page in `docusaurus/pages/` and a Playwright spec in `e2e/`.
5. Docs: a hook README section with a short example (the `stateReducer` snippet
   added in #1705 is a good model). Update the TS types for every payload field.
6. Commit as `feat(<hook or area>): ...`. After release, add a page section in
   downshift-docs and, where useful, a recipe in downshift-examples, and bump
   their `downshift` pins.

## Workflow: bug fix

1. Reproduce it with a failing test first, in the test file for the getter or
   prop involved. For timing, focus or pointer bugs, try an e2e spec, because
   jsdom hides many of them.
2. Check the sibling hooks. useSelect and useCombobox mirror each other, and
   useMultipleSelection and the `Downshift` component often have the same logic.
   Fix every copy or say why not.
3. Keep public behaviour stable. If the fix changes `stateReducer` changes,
   `on*Change` calls or returned props, call it out in the PR and the README.
4. Commit as `fix(<hook or util>): ...`.

## Workflow: docs improvement

- Before you change any claim about behaviour (defaults, key handling,
  `stateReducer` payloads, ARIA attributes), check it against the reducer and
  getters. The hook README is the API reference, and the docs-site MDX and the
  examples must not contradict it.
- When docs or examples change, check the other two places that cover the same
  thing. For example, a default documented in a README, in `docs/hooks/*.mdx`
  and in an example.
- In downshift-docs, a live block may use only identifiers exported from
  `src/theme/ReactLiveScope/index.js`. Add new ones there.
- In downshift-examples, add a new example to its hook's `examples` list in the
  `guides` array in `src/index.js`. Render-prop examples need an explicit loader
  as a third element. Reuse `src/hooks/books.js` and `src/shared.js`. If the
  example shows a pattern, add it to the README "Recipes" table with a "Try it"
  step that you have actually checked. Several examples define their own data,
  so check the file itself rather than `books.js`.
- Docs-site pages show the same book list in many live blocks. When you fix one,
  `grep` for the rest across `docs/` and `downshift-examples/src`.
- Commit as `docs(<hook>): ...`. A `docs:` commit makes no release.

## Commits and PRs

- semantic-release publishes from `master` based on commit messages. Use
  conventional commits (`feat`, `fix`, `docs`, `chore`, `test`, `refactor`)
  scoped by hook or area. Never write "BREAKING CHANGE" in a message unless a
  major release is intended.
- PRs are squash-merged. Fill in the template sections (What, Why, How, Changes)
  and the checklist (Documentation, Tests, TypeScript Types).
- Node: CI tests 22, 24 and 26 (`.nvmrc` is 26). A second CI job runs the tests
  on React 18, without `test:native`, which needs React 19.
