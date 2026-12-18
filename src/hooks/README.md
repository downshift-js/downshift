# Downshift Hooks

A set of hooks to build simple, flexible, WAI-ARIA compliant React dropdown
components. Developed as a follow up on [this issue][hooks-issue] about using
hooks in our API.

## Migration through breaking changes

The hooks received breaking changes in several major versions. In v10,
`useMultipleSelection` is removed in favour of `useTagGroup`. Each version's
changes are documented in its migration guide:

- [v7 migration guide][migration-guide-v7]
- [v8 migration guide][migration-guide-v8]
- [v9 migration guide][migration-guide-v9]
- [v10 migration guide][migration-guide-v10]

## Hooks

Check out one of the hooks below to use in your application and create fully
accessible widgets without any constraint about the UI library used.

### useSelect

For a custom `select` dropdown check out [useSelect][select-readme].

### useCombobox

For a `combobox/autocomplete` input check out [useCombobox][combobox-readme].

### useTagGroup

For a `tag group` that could also be used to build a multiple selection `select`
or a `combobox` with tags, check out [useTagGroup][tag-group-readme].

## Downshift Hooks API talk

[Silviu](https://silviuaavram.com/) delivered a talk about using the Downshift
hooks at the [axe-con][axe-con] 2021 conference. The talk, which is also
[recorded][axe-con-recording], illustrates how to build an accessible select,
combobox, and support multiple selection using Downshift hooks and custom
components from [ChakraUI][chakra-ui]. It offers a brief crash course to:

- build a custom Select.
- build a custom Combobox.
- enhance the Select and Combobox with multiple selection.
- use custom features like control props, the state reducer and action props.

[hooks-issue]: https://github.com/downshift-js/downshift/issues/683
[select-readme]:
  https://github.com/downshift-js/downshift/tree/master/src/hooks/useSelect
[combobox-readme]:
  https://github.com/downshift-js/downshift/tree/master/src/hooks/useCombobox
[tag-group-readme]:
  https://github.com/downshift-js/downshift/tree/master/src/hooks/useTagGroup
[migration-guide-v7]:
  https://github.com/downshift-js/downshift/tree/master/src/hooks/MIGRATION_V7.md
[migration-guide-v8]:
  https://github.com/downshift-js/downshift/tree/master/src/hooks/MIGRATION_V8.md
[migration-guide-v9]:
  https://github.com/downshift-js/downshift/tree/master/src/hooks/MIGRATION_V9.md
[migration-guide-v10]:
  https://github.com/downshift-js/downshift/tree/master/src/hooks/MIGRATION_V10.md
[axe-con]: https://www.deque.com/axe-con/
[axe-con-recording]:
  https://www.youtube.com/watch?v=iDEETM9Pa4Q&ab_channel=DequeSystems
[chakra-ui]: https://chakra-ui.com/

<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->
<!-- END doctoc generated TOC please keep comment here to allow auto update -->
