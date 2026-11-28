# DescriptiveJS

## Text bindings

A `q-text` binding owns the element’s text. Its first evaluation writes the
computed text using `innerText`. Later evaluations write only when the computed
string changes. For example, switching from the number `42` to the string
`"42"` leaves the text in place. A `null` result displays as empty text.

Change the bound data to update the display. If external JavaScript edits the
element directly, that edit stays visible through unrelated updates and through
evaluations that produce the same string. The next different computed string
replaces the external edit.

To run the [browser regression](tests/q-text.html), serve the repository root
over HTTP and open `/tests/q-text.html`. The page reports PASS or the first
failed assertion.

## Class bindings

Each entry in a `:class` object can contribute classes to the same element.
Named entries contribute their class when truthy. Numeric entries accept class
lists. For example:

```html
<article class="card" :class="{0: priceClasses, 1: stockClasses, featured: isFeatured}">
```

Classes present before the first class-binding update are static. Here, `card`
stays on the element even if a dynamic list includes it and later drops it.
If both lists include `sale`, either list can release it. The binding removes
`sale` only when its last contributor releases it. The same rule applies when a
list and a named entry both supply `featured`. Reevaluating with the same set
of tokens performs zero class writes, even if their order or contributors change.

Serve the repository root and open the [class binding regression](tests/class-binding.html)
to check these rules in a browser.

## Style bindings

A `:style` object overrides the element’s original inline declarations. For example:

```html
<article style="opacity: 0.9 !important"
         :style="soldOut ? {opacity: 0.5, color: 'gray'} : {}">
```

When `soldOut` becomes false, dropping the keys restores the original inline
`opacity: 0.9 !important` and removes the inline `color` so the stylesheet can
supply it again. The binding takes its baseline from the inline style at its
first evaluation. Use an empty object to release every property. Unchanged
values cause zero writes to the element. Camel-case names such as
`backgroundColor`, CSS names such as `background-color`, and custom properties
such as `--accent` are supported. When a shorthand such as `margin: var(--gap)`
has no individually serializable sides, or changing the order of logical and
physical declarations affects precedence, the binding can publish the complete
inline declaration block. Keep independent script edits to inline styles on
a separate element if they must survive such updates.

Serve the repository root and open the [style binding regression](tests/style-binding.html)
to exercise removal, restoration, and unchanged updates.

## Keyed list refresh

Use a stable key when refreshed records should keep their reactive proxy and
their rendered row, including draft input on that row:

```html
<template q-each="product in products" :key="product.id">
  <li><span q-text="product.name"></span><input></li>
</template>
```

A mounted keyed loop registers the identity fields for its reactive array.
Assign a fresh array of records to refresh it. Matching records are updated
in place, surviving rows move to the new order, and new keys get new rows.
Keys must be unique among siblings. Use an item property path, or several
comma-separated paths for a composite key. Each component must be a string
or finite number. Views sharing an array must agree on the identity fields.
Unkeyed loops keep their existing refresh behavior.

Serve the repository root and open [the recursive keyed-tree regression](tests/keyed-tree.html)
to check row and proxy identity, focus, selection, and draft text across refreshes.
