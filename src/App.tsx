// Barrel — src/App.tsx is the public entry point; the implementation
// lives in ./app-core and the sibling app-* modules (split from this
// file, v265). The public API is EXACTLY unchanged: default App, named
// App, and the ViewMode / ExecutionMode / WorldId types (also imported
// by src/worlds/WorldGlobe).
export { default, App } from './app-core';
export type { ViewMode, ExecutionMode, WorldId } from './app-types';
