# dev/update-deps plan

## Done

- 1. Baseline check (Node 26, npm 11).
- 2. CI on Node 22/24/26, `.nvmrc` 26.
- 3 / 3b. Fix the lint job, which crashed out of memory and reported success,
  then fix the 26 lint errors that surfaced.
- 4. Install the latest in-range dependencies.
- 5. Remove unused runtime dependencies (`tslib`, `react-is`).
- 6. Remove `babel-plugin-dynamic-import-node`.
- 7. Remove unused dev dependencies, including `flow-coverage-report`.
- 8. Raise the floors of in-range dev dependencies.
- 9. Replace `react-is` with a local `isForwardRef`.
- 10 / 10b. React 19 for development, plus a React 18 CI job.
- 11. Revive the React Native suite (RN 0.89, RNTL 14, `test:native`).
- 12. React Native tests for useCombobox and useSelect.
- Reword the comment Rollup read as a pure annotation.
- #1727: fix useCombobox's react-native-web item `onPress` and its disabled
  React Native input (merged; `dev/update-deps` rebased).
- Tests for #1727.

## Test layout

- **13. Remove the `pw:open` script.** Done. It duplicates `test:e2e:dev`.
  `pw:run` stays: it skips the docs build that `test:e2e` runs first.
- **14a. Move the Jest suites into `test/`, one folder per platform.** Done.
  - Folders: `test/build` (exports, tree-shaking), `test/preact`,
    `test/react-native`, `test/react-native-web` and `test/ssr`.
  - Every file gets the `.test.js` suffix, and the snapshot is renamed with its
    test.
  - New scripts `test:preact` and `test:native-web`. `build-and-test` runs the
    four `dist/` suites concurrently, and the React 18 job runs them without
    `test:native`.
  - `eslintIgnore` narrows. The configs, CONTRIBUTING and SKILL.md are updated,
    including SKILL.md's outdated Node line.
- **14b. Move the samples into `test/types` and `test/flow`.** Done. The `.tsx`
  files drop `.test`, the imports become `'../..'`, the tsconfig paths go one
  level deeper, and `.flowconfig` points to `./test/flow`.
- **15. Type-check the samples with a `test:types` script,** Done, with
  `@ts-expect-error` checks; run inside `build-and-test`.

### Target layout

```
test/
  setup.ts                          Jest setup for the src unit tests (unchanged)
  build/                            the shape of dist/              npm run test:build
    jest.config.js
    __tests__/
      exports.test.js               ← other/misc-tests/__tests__/build.js
      tree-shaking.test.js          ← …/tree-shaking.js
  preact/                           Preact, with dist/preact        npm run test:preact
    jest.config.js
    __tests__/
      preact.test.js                ← …/preact.js
  react-native/                     React Native, with the native build    npm run test:native
    jest.config.js
    __tests__/  render, onChange, onBlur, useCombobox, useSelect (.test.js) + __snapshots__/
  react-native-web/                 react-native-web, with the nativeweb build    npm run test:native-web
    jest.config.js
    __tests__/
      useCombobox.test.js           ← …/react-native-web.js
  ssr/                              server rendering of src         npm run test:ssr
    jest.config.js
    __tests__/
      downshift.test.js             ← other/ssr/__tests__/index.js
  types/                            TypeScript samples of the public types
    tsconfig.json                   ← test/tsconfig.json
    basic.tsx, custom.tsx, downshift.tsx, useCombobox.tsx,
    useSelect.tsx, useMultipleSelect.tsx, useTagGroup.tsx   ← test/*.test.tsx
  flow/                             Flow samples, deleted with Flow in v11
    basic.js, custom.js             ← test/*.test.js
other/                              docs and logo only
```

### Traps

- `eslintIgnore` lists all of `test` today. It has to narrow to `test/setup.ts`,
  `test/types` and `test/flow`, or lint silently stops checking the moved
  suites. `test/setup.ts` stays ignored because no tsconfig includes it.
- The snapshot has to be renamed with its test, or the render test fails in CI.

### Checks

- Same test counts as before, with the snapshot reported as "passed", not
  "written".
- Put one deliberate error in each moved suite and confirm lint reports it.
- `tsc` on `test/types` still shows 0 errors, and Flow still shows the same 50.
- `npm run validate` passes, and `git status` shows renames (`R`).

## Test gaps

- **16. SSR for the hooks.** Done.
  - One file per hook (useCombobox, useSelect, useTagGroup). The shared
    `utils/renderAndHydrate.js` renders without a `window`, hydrates with
    `hydrateRoot` in jsdom and fails on any warning; the test then clicks to
    check the hook works. Adds `jsdom` as a dev dependency, on the version Jest
    29 already installs.
  - `resetIdCounter.test.js` mocks `useId` away, so it runs on every React
    version. The old test also passed an `id`, so it never used the counter.
- **17. React Native: the rest of useSelect and useCombobox.** Missing:
  - the user's `onPress` on items and toggle buttons is chained;
  - `preventDownshiftDefault` on `nativeEvent` skips downshift's handler;
  - disabled items (`isItemDisabled`) get no `onPress`;
  - controlled props and `stateReducer`;
  - `getA11yStatusMessage` doesn't crash without a `document`;
  - pin what happens on blur: the hooks skip blur handling when there's no
    environment, so the menu stays open.
- **18. React Native: the `Downshift` component.** The legacy tests only cover
  rendering, `onChange` and `onBlur`; add toggle button press and item press.
- **19. React Native and react-native-web: useTagGroup.** It has no `onPress`
  branch: tag and remove-button presses only attach `onClick`, which a
  `Pressable` never calls. Write the failing tests first. If the hook really
  doesn't work there, fix it on its own branch from master, as with #1727;
  whether that's a fix or a new feature is the maintainer's call.
- **20. react-native-web: everything except the useCombobox item press.** Add
  useSelect's toggle and items, useCombobox's toggle and `nativeEvent.text`
  input change, and the `Downshift` component. Getter-level tests; real
  react-native-web components remain optional.
- **21. Preact: useCombobox and useTagGroup.** Today only `Downshift` and
  useSelect are covered. useCombobox has a Preact-only branch: the input uses
  `onInput` instead of `onChange`.
- **22. Production builds.** Nothing runs the production code today; the
  tree-shaking test bundles it but never executes it.
  - Run the CJS build with `NODE_ENV=production`, plus `umd.min`. Check that the
    hooks work, and that `stateReducer` comparisons against `stateChangeTypes`
    hold when the values are indices.
  - Check the UMD global export in a `vm` context with a `React` global.
- useMultipleSelection is left out of 16–22 on purpose: it's deprecated and goes
  away in v10.

## Dependencies

- 23. `@rollup/plugin-babel` 7.
- 24. TypeScript 6.0. Step 15 now also catches breakage in the public types.
- 25. `@testing-library/jest-dom` 8.
- 26. Rollup 5 (risky; step 22 now covers the production output).
- 27. Preact 11. The Preact suite from step 21 runs on it.
- 28. Optional: remove `node-polyfill-webpack-plugin`.

## Optional, not scheduled

- Merge the three legacy React Native test files (`render`, `onChange`,
  `onBlur`) into `downshift.test.js`.
- Make the react-native-web suite render real components, which needs
  `react-native-web` as a dev dependency.
- Add `./package.json` to the package `exports`.
- On React 19, `getRootProps` could accept `ref` as a prop; also decide what to
  do about `<Downshift>` propTypes, which React 19 ignores.
- Clean up GitHub issues #1367 and #657.

## Findings, not scheduled

- `Downshift` without an `id` gets its ids from the counter on every React
  version, but `resetIdCounter` does nothing on React 18+. On a long-running
  server the ids keep growing and no longer match the client's. The README says
  the reset is unnecessary on React 18+, which is only true for the hooks.
- The npm package ships `__tests__/utils/*.d.ts`.
- `tsc -p e2e/tsconfig.json` fails because `rootDir` is `src`.
- Prettier drift: the union type in `useCombobox/index.ts`.
- The `Downshift` component still has both React Native bugs from #1727; only
  the hooks were fixed.
- The peer range is `react >=16.12`, but CI only tests React 18 and 19. React
  Testing Library 16 needs React 18, so React 16 or 17 could get at most a build
  or SSR smoke test. The alternative is raising the floor in v10.

## Deferred

- **v10:** remove useMultipleSelection once useTagGroup reaches parity;
  `compute-scroll-into-view` 4; maybe call the `on*Change` handlers
  synchronously; maybe raise the React floor.
- **v11:** drop the Flow types together with the `Downshift` component.
- **After moving off kcd-scripts:** ESLint 9/10, Babel 8, TypeScript 7.
