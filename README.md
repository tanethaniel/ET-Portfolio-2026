# ET Portfolio 2026

Personal portfolio site built with Next.js 16, React 19, Tailwind CSS v4 and shadcn/ui.

Started from [ai-website-cloner-template](https://github.com/JCodesMore/ai-website-cloner-template) (MIT, see `LICENSE`), which includes the `/clone-website` workflow in `.agents/skills/clone-website/` for studying reference sites.

## Editing content

- Profile, experience, writing, photos and links: `src/content/site.ts`
- Projects and case studies: `src/content/projects.ts`
- Images: `public/images/`

## Develop

Requires Node 24 (see `.nvmrc`).

```bash
npm install
npm run dev      # http://localhost:3000
npm run check    # lint + typecheck + build
```
