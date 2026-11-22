/**
 * One-time (safe to re-run) import of the CURRENT gallery photos and faculty members into Sanity,
 * so you can add / edit / hide / delete them from Studio instead of from code.
 *
 *   1) Put a write token in .env.local:  SANITY_API_WRITE_TOKEN=...   (Editor access)
 *      (NEXT_PUBLIC_SANITY_PROJECT_ID / NEXT_PUBLIC_SANITY_DATASET must already be there)
 *   2) npm run seed:sanity
 *
 * Safe to re-run: documents use fixed IDs and are created with createIfNotExists, so anything you
 * already edited or deleted-and-republished in Studio is never overwritten. Images are uploaded once.
 */
import { createClient } from '@sanity/client';
import { createReadStream, existsSync } from 'node:fs';
import path from 'node:path';
import { DEFAULT_GALLERY_ITEMS } from '../lib/gallery';
import { DEFAULT_FACULTIES } from '../lib/faculty';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!projectId || projectId === 'your-project-id' || !token) {
  console.error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_WRITE_TOKEN in .env.local');
  process.exit(1);
}

const client = createClient({ projectId, dataset, token, apiVersion: '2025-01-01', useCdn: false });
const uploaded = new Map<string, string>();

async function uploadLocal(publicPath?: string) {
  if (!publicPath || !publicPath.startsWith('/')) return undefined;
  const cached = uploaded.get(publicPath);
  if (cached) return { _type: 'image' as const, asset: { _type: 'reference' as const, _ref: cached } };
  const file = path.join(process.cwd(), 'public', publicPath);
  if (!existsSync(file)) { console.warn('  ! file not found, skipped:', publicPath); return undefined; }
  const asset = await client.assets.upload('image', createReadStream(file), { filename: path.basename(file) });
  uploaded.set(publicPath, asset._id);
  return { _type: 'image' as const, asset: { _type: 'reference' as const, _ref: asset._id } };
}

async function main() {
  console.log(`Seeding into ${projectId}/${dataset}`);

  console.log('\nGallery photos');
  let order = 10;
  for (const item of DEFAULT_GALLERY_ITEMS) {
    const image = await uploadLocal(item.image);
    if (!image) continue;
    await client.createIfNotExists({
      _id: `seed-gallery-${item.id}`,
      _type: 'galleryItem',
      active: true,
      title: item.title,
      category: item.category,
      image,
      caption: item.caption,
      videoUrl: item.videoUrl,
      featured: Boolean(item.featured),
      order,
    });
    order += 10;
    console.log('  ✓', item.title);
  }

  console.log('\nFaculty members');
  order = 10;
  for (const f of DEFAULT_FACULTIES) {
    const photo = await uploadLocal(f.image);
    await client.createIfNotExists({
      _id: `seed-faculty-${f.id}`,
      _type: 'facultyMember',
      active: true,
      name: f.name,
      slug: { _type: 'slug', current: f.slug },
      role: f.role,
      bio: f.bio,
      tags: f.tags,
      yearsText: f.years,
      learnersText: f.learners,
      ...(photo ? { photo } : {}),
      imagePosition: f.imagePosition ?? 'center 18%',
      isFounder: Boolean(f.crown),
      openByDefault: Boolean(f.openByDefault),
      profileUrl: f.profileHref,
      order,
    });
    order += 10;
    console.log('  ✓', f.name);
  }

  console.log('\nDone. Open /studio → Gallery / Faculty to edit, hide or delete.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
