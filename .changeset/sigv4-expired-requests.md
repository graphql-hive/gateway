---
'@graphql-hive/plugin-aws-sigv4': patch
---

Respond with an error after the `onMissingHeaders`, `onExpired` and `onSignatureMismatch` callbacks return. Use `enabled` or `onBeforeParse` to skip validation for specific requests.
