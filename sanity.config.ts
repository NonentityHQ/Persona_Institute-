import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { presentationTool } from 'sanity/presentation';
import { schemaTypes } from './sanity/schemas';
import { structure, PAGES } from './sanity/structure';
import { presentationResolve } from './sanity/presentation/resolve';
import { getPublicSiteOrigin } from './lib/site-url';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'your-project-id';
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
const previewUrl = getPublicSiteOrigin();

export default defineConfig({
  name: 'persona-institute',
  title: 'Persona Institute CMS',
  projectId,
  dataset,
  basePath: '/studio',
  plugins: [
    structureTool({ structure }),
    presentationTool({
      title: 'Visual Website Editor',
      previewUrl: {
        initial: previewUrl,
        previewMode: { enable: '/api/draft-mode/enable' },
      },
      allowOrigins: [
        'http://localhost:3000',
        previewUrl,
      ],
      resolve: presentationResolve,
    }),
  ],
  schema: {
    types: schemaTypes,
    // One preset per page: creating a card from inside a page folder pre-selects that page.
    templates: (prev) => [
      ...prev,
      ...PAGES.filter((p) => !['gallery', 'faculty'].includes(p.id)).map((p) => ({
        id: `siteCard-${p.id}`,
        title: `${p.title} card`,
        schemaType: 'siteCard',
        value: { page: p.id },
      })),
    ],
  },
  document: {
    // The faculty page settings is a single document: hide it from the global "Create" menu.
    newDocumentOptions: (prev, { creationContext }) =>
      creationContext.type === 'global' ? prev.filter((t) => !['facultyPageSettings', 'demoRequest', 'galleryPageSettings', 'learningModesSettings'].includes(t.templateId)) : prev,
  },
});
