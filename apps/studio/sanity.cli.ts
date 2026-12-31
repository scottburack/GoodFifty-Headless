import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: 'ao396gmg',
    dataset: 'production'
  },
  typegen: {
    // Read GROQ queries from the storefront and write their types next to them.
    path: '../web/app/**/*.{ts,tsx}',
    schema: './schema.json',
    generates: '../web/app/sanity.types.ts',    
  },
  deployment: {
    /**
     * Enable auto-updates for studios.
     * Learn more at https://www.sanity.io/docs/studio/latest-version-of-sanity#k47faf43faf56
     */
    autoUpdates: true,
  },
})
