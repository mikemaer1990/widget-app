import '@testing-library/jest-dom';

// Mock Electron APIs
global.window = Object.create(window);
(global.window as any).require = jest.fn();
(global.window as any).electronAPI = {
  // Mock electron APIs here
};

// CSS modules are handled by moduleNameMapper in jest.config.js

// Setup console error handling
const originalError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render is deprecated')
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});