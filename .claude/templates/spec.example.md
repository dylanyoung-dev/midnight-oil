# Spec — IGN-123

## Goal

Add a "Copy to clipboard" button to code blocks in the documentation pages.

## Current behaviour

Code blocks render as plain `<pre>` elements with no copy affordance.

## Expected behaviour

Each code block shows a copy icon in the top-right corner. Clicking it copies the block's text content to the clipboard and shows a brief "Copied" tooltip.

## Acceptance criteria

- [ ] Copy button appears on hover for every `<pre>` block in /docs pages
- [ ] Clicking copies the text content to the clipboard
- [ ] A "Copied" tooltip shows for 2 seconds then fades
- [ ] Button is keyboard accessible (focusable, Enter/Space activates)
- [ ] Unit test covers the copy action

## Out of scope

- Syntax highlighting changes
- Copy button on non-docs pages

## Open questions

1. Should the button show on mobile? **Assumed: yes, always visible (no hover on mobile).**
