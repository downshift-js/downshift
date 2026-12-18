---
name: downshift-dev
description:
  How to make changes in the downshift repo and its sibling downshift-docs and
  downshift-examples repos. Covers the hook architecture (reducers,
  stateChangeTypes, control props, prop getters), the gotchas that break builds
  or users, how to test at the right level, and how breaking changes and
  releases work. Use for any change to src/, the hook READMEs, e2e/ or
  docusaurus/ pages, or the docs and examples repos.
---

# Developing downshift

Priorities, in order: new features, bug fixes, docs improvements. Every change
ships with tests (100% coverage is enforced), types and docs in the same PR.
Prefer the smallest change that fixes the cause, and keep public behaviour
stable unless a breaking change is intended.

## Repos

- `downshift` (this repo): source, the API reference (`README.md` for the
  `Downshift` component, `src/hooks/<hook>/README.md` per hook), migration
  guides, demo pages in `docusaurus/pages` and their Playwright specs in `e2e/`.
- `../downshift-docs`: downshift-js.com, one MDX page per hook in
  `docs/hooks/*.mdx`. Live blocks may use only identifiers exported from
  `src/theme/ReactLiveScope/index.js`.
- `../downshift-examples`: runnable examples in `src/hooks/<hook>/`, listed in
  the `guides` array in `src/index.js` (render-prop examples need a loader as a
  third element) and in the README "Recipes" table.

Both sibling repos pin the **published** `downshift`. Change them only after a
release, and bump the pin in the same change.

## Source map

- `src/hooks/useSelect`, `useCombobox`: TypeScript. `index.ts` (hook and
  getters), `reducer.ts`, `stateChangeTypes.ts`, `index.types.ts` (public
  types), `utils/propTypes.ts`, `README.md`, and `__tests__/` (one file per
  getter, plus `props`, `returnProps`, `memo`, `utils`).
- `src/hooks/useTagGroup`: TypeScript, same layout, except that its propTypes
  are in `utils/index.ts`. It has its own `getMergedProps` (defaults) and
  `getInitialState` in `utils/`, and replaces useMultipleSelection in v10.
- `src/hooks/useMultipleSelection`: JavaScript, deprecated, removed in v10. Bug
  fixes only.
- `src/downshift.js`: the legacy `Downshift` component. Ask before adding a
  feature here.
- `src/hooks/utils`: shared hook machinery and the common reducer of useSelect
  and useCombobox.
- `src/utils`: generic helpers (`callAllEventHandlers`, `handleRefs`,
  `getHighlightedIndex`, `getNonDisabledIndex`, ...). Reuse them before writing
  new ones.
- `typings/index.d.ts` re-exports the types generated into `dist/`. Change
  public types in `index.types.ts` only.

## State flow

1. A getter's handler or an action calls `dispatch({type, ...payload})`.
2. `useEnhancedReducer` merges controlled props into state, runs the hook
   reducer, then the user's `stateReducer(state, {...action, changes})`. The
   useSelect and useCombobox reducers pass types they don't handle to the common
   reducer. The useTagGroup reducer throws on them.
3. An effect compares states and calls `on<Key>Change` and `onStateChange`. A
   new state key gets its `on<Key>Change` prop automatically.
4. `useControlledReducer` applies the controlled props again to the returned
   state.

Initial state precedence: controlled prop, `initial*`, `default*`, then the
hook's defaults. `reset` and post-selection states use `default*`. useTagGroup
has no `default*` props and no `reset`.

## Rules that are easy to break

- **A new state change type** goes in four places: `stateChangeTypes.ts`
  (**appended at the end**: production builds number them by position), the enum
  in `index.types.ts`, an action type in the `...ReducerAction` union, and the
  README list. Tests and docs compare against `useX.stateChangeTypes.Name`.
- **A new prop** goes in `Use<Hook>Props` (and `Use<Hook>MergedProps` if it has
  a default), the propTypes, the defaults, and a README section listed in the
  table of contents.
- **React Compiler** (#1690): read `stateRef` only in handlers and effects,
  never while rendering or in a getter's body. The `react-hooks/refs` lint rule
  is an error. Do not silence it.
- **Stable identity**: getters and actions are wrapped in `useCallback` or
  `useMemo` with complete dependencies. A default function prop must be defined
  once at module level: one created in `getMergedProps` on every render changes
  every getter that depends on it. `memo.test` catches this.
- **Invalid values**: do not trust an index from props or state. Normalize it
  with one helper, and apply it in the initial state, the reducer and the value
  the hook returns.
- **Handlers**: compose with `callAllEventHandlers(userHandler, ownHandler)`,
  user first, so `event.preventDownshiftDefault` works. A getter for an item or
  tag that `isItemDisabled` disables returns no handlers. In useSelect and
  useCombobox, so does a toggle button or input getter called with
  `disabled: true`. Disabled items come only from `isItemDisabled`.
- **Platforms**: on React Native and React Native Web, getters return `onPress`
  instead of `onClick`. Mark untested branches with
  `/* istanbul ignore next (react-native) */` (or `(preact)`, `(ssr)`). Guard
  any browser global used while rendering with `typeof window`.
- **Getter return shape**: some tests assert the order of returned keys, so
  update them on purpose when you add a prop.
- **Reducers** use `/* eslint-disable complexity */` rather than one-use helper
  functions.

## Designing a change

- **Match the sibling hooks.** Before deciding how something works (invalid
  props, disabled items, React Native, prop validation), check how useSelect and
  useCombobox do it, and do the same.
- **Accessibility**: base roles and keys on the WAI-ARIA spec and the ARIA
  Authoring Practices, and compare with React Aria. Write down the reason in a
  comment or the README, because history alone does not keep it.
- **Breaking changes** wait for the next major (see Releases).

## Tests

- Reproduce a bug with a failing test first, and check that every new test fails
  without the fix.
- Test at the level of the cause: reducer logic in `reducer.test`, initial state
  in the `getInitialState` test, returned props in the getter's test, and
  `stateReducer`, `on*Change` and controlled props in `props.test`. Do not test
  value handling through keyboard or click flows.
- Cover each variant (`Delete` and `Backspace`, below `0` and past the end) in
  one `test.each` with inputs and expected outputs.
- Copy the mocks (`React.useId`, and `useGetterPropsCalledChecker` in useSelect
  and useCombobox) from a sibling test file, and reuse `__tests__/utils`.
- Use e2e only for hook behaviour jsdom cannot show, such as real focus after a
  click. Do not test the demo page or another hook through it. Playwright does
  not click `aria-disabled` elements without `{force: true}`, and drops keys
  with `pressSequentially` on controlled inputs, so use `fill`.

## Commands

```sh
npx kcd-scripts test --watchAll=false src/hooks/useTagGroup   # one hook, ~2s
npx kcd-scripts test --watchAll=false --coverage              # 100% coverage gate
npm run test:ts      # tsc on src/
npm run lint
npm run test:ssr     # renders in Node, without a DOM
npm run test:e2e     # builds the docusaurus pages and runs Playwright
npm run build && npx tsc --noEmit -p test/tsconfig.json  # type-usage samples in test/*.tsx
npm run validate     # everything CI runs
```

## Docs

- Check every claim about behaviour against the reducer and the getters. The
  hook README is the API reference, and the MDX and examples must not contradict
  it. When one changes, `grep` the other two repos for the same content.
- Every example must run as written: pass required options such as `index`, and
  put `key` on the element, not through a getter.
- Recipes in the examples README need a "Try it" step that you have checked.

## Releases, commits and PRs

- semantic-release publishes from `master`, based on the squash commit. Use
  conventional commits scoped by hook: `feat(useTagGroup): ...`, `fix`, `docs`
  (no release), `test`, `refactor`, `chore`.
- The squash commit body is the PR description. A line starting with
  `BREAKING CHANGE:` triggers a major release, so it belongs only on the PR that
  releases the major. v9 merged its PRs into a release branch, and one release
  PR carried the line.
- `src/hooks/MIGRATION_V<next>.md` covers only the changes that need users to
  change their code, and the hook README links to it from "Migration through
  breaking changes". Behaviour fixes go in the PR description, which becomes the
  release notes.
- Fill in the PR template: What, Why, How, Changes and the checklist.
- Node: CI tests 20, 22 and 24 (`.nvmrc` is 24).
