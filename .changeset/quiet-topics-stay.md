---
'@graphql-hive/pubsub': patch
---

Keep Redis topics subscribed while other subscribers are listening

`RedisPubSub` unsubscribed a topic's Redis channel whenever any subscriber to that topic stopped, so the other subscribers in the same process stopped receiving events. The channel is now unsubscribed only when the topic's last subscriber stops.
