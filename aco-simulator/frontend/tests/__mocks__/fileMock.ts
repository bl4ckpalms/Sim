/**
 * Jest mock for static assets in healthcare ACO simulator
 * Returns a consistent string stub for all static file imports in tests
 * Used in jest.config.js moduleNameMapper for CSS, images, fonts, etc.
 */
const mockAsset: string = 'aco-simulator-test-asset';
export default mockAsset;