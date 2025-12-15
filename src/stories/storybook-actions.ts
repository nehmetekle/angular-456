export const action = (name: string) => {
  return (...args: any[]) => {
    // lightweight local stub for Storybook action in this workspace
    // logs to the browser console when invoked
    // Storybook's real `action` adds an actions panel — this stub keeps compile-time happy
    // and provides basic visibility when running stories in this environment.
    // eslint-disable-next-line no-console
    console.log('[story action]', name, ...args);
  };
};
