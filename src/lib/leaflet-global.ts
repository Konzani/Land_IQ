// Leaflet 1.9 ships a UMD bundle whose CommonJS branch only populates module
// exports; it never assigns `window.L`. The leaflet-draw 1.0.4 distribution is a
// plain IIFE that reads the *global* `L` on its first line, so it throws
// `ReferenceError: L is not defined` when bundled by webpack.
//
// This module must be imported before 'leaflet-draw' so the global exists by the
// time the plugin is evaluated (ES imports run in declaration order).
import L from 'leaflet'

const globalScope = globalThis as unknown as { L?: typeof L }
globalScope.L = L

export default L
