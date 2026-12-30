import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => {
  // Allows singlefile build with e.g. `npx vite build --mode singlefile`
  const isSingleFile = mode === 'singlefile';
  return {
    plugins: [
      // Only load the singlefile plugin when running in 'singlefile' mode
      isSingleFile && viteSingleFile(),
    ].filter(Boolean), // Removes false values from the array

    build: {
      outDir: isSingleFile ? 'dist-singlefile' : 'dist',
    },
    base: !isSingleFile ? './' : undefined,
  };
})