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
