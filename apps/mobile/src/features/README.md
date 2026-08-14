# Feature architecture

The seller application uses MVVM inside each feature module:

- `models/` contains domain data and API-independent types.
- `services/` contains gateways and remote implementations.
- `view-models/` owns screen state, validation and user actions.
- `views/` renders React Native screens and delegates behavior to view models.
- `components/` contains feature-scoped reusable presentation.

Cross-cutting navigation, providers, HTTP, secure storage and theme code lives in
`src/app-support` and `src/core`. Files under `src/app` only connect Expo Router
routes to feature views.
