// The admin dashboard's settings: Sveltia CMS (https://sveltiacms.app), a Git-based editor that
// saves each entry as a file in this site's GitHub repository: blog posts in content/blog/, team
// members in content/team/, open positions in content/jobs/ and logos in content/partners.yml.
// The field names here must match what scripts/blog-content.mjs and scripts/company-content.mjs read.

/** Topics a post can be filed under; they match the sections of the site. */
export const TOPICS = ['Enterprise integration', 'Oracle OTM', 'EDI', 'GoHubX', 'Company news']

/**
 * @param {object} o
 * @param {string} o.repo         GitHub repository, owner/name
 * @param {string} [o.branch]     Branch the site is built from; Sveltia finds the default branch when omitted
 * @param {string} [o.authUrl]    Address of a GitHub sign-in service (Sveltia CMS Authenticator) when not on Netlify
 * @param {string} o.siteUrl      Public address of the site, for "view on site" links
 */
export function cmsConfig({ repo, branch, authUrl, siteUrl }) {
  return {
    backend: {
      name: 'github',
      repo,
      ...(branch ? { branch } : {}),
      ...(authUrl ? { base_url: authUrl } : {}),
      commit_messages: {
        create: 'Website: add {{collection}} "{{slug}}"',
        update: 'Website: update {{collection}} "{{slug}}"',
        delete: 'Website: delete {{collection}} "{{slug}}"',
        uploadMedia: 'Website: upload {{path}}',
        deleteMedia: 'Website: delete {{path}}',
      },
    },
    // Draft -> In review -> Ready. A change goes live (and a new post to LinkedIn) only when someone presses Publish.
    publish_mode: 'editorial_workflow',
    app_title: 'GoTatva website',
    site_url: siteUrl,
    display_url: siteUrl,
    logo: { src: '/icon-512.png' },
    media_folder: 'public/uploads/blog',
    public_folder: '/uploads/blog',
    media_libraries: {
      default: { config: { max_file_size: 5_000_000, slugify_filename: true } },
    },
    collections: [
      {
        name: 'blog',
        label: 'Blog posts',
        label_singular: 'Blog post',
        description: 'Posts appear at /blog/ when published. Each new post is also shared once on the GoTatva LinkedIn page, unless you turn that off below.',
        folder: 'content/blog',
        extension: 'md',
        format: 'yaml-frontmatter',
        create: true,
        // The file name becomes the address, /blog/<file name>/. It is set once, from the title,
        // and does not change when the title is edited later, so links keep working.
        slug: '{{slug}}',
        preview_path: '/blog/{{slug}}/',
        summary: '{{title}}',
        sortable_fields: ['date', 'title'],
        fields: [
          { name: 'title', label: 'Title', widget: 'string', maxlength: 120, hint: 'Say what the reader learns. About 60 characters shows in full in search results.' },
          { name: 'summary', label: 'Summary', widget: 'text', maxlength: 300, hint: 'One or two sentences. Shown under the title, in search results and on LinkedIn.' },
          { name: 'date', label: 'Publish date', widget: 'datetime', type: 'date', format: 'YYYY-MM-DD', default: '{{now}}' },
          { name: 'updated', label: 'Last updated', widget: 'datetime', type: 'date', format: 'YYYY-MM-DD', required: false, hint: 'Set this only after a meaningful change to a published post.' },
          { name: 'author', label: 'Author', widget: 'string', required: false, hint: 'The person who wrote the post. Leave empty to publish it as GoTatva.' },
          { name: 'topic', label: 'Topic', widget: 'select', options: TOPICS, required: false },
          {
            name: 'cover',
            label: 'Cover image',
            widget: 'image',
            required: false,
            accept: 'image/jpeg,image/png',
            hint: 'JPG or PNG, at least 1200 × 630 pixels, under 5 MB. Also used as the LinkedIn picture.',
          },
          { name: 'cover_alt', label: 'Cover image description', widget: 'string', required: false, hint: 'Required when there is a cover image: describe it for people who cannot see it.' },
          { name: 'body', label: 'Post', widget: 'markdown', hint: 'Use Heading 2 and Heading 3 for sections; the title is already the main heading.' },
          {
            name: 'linkedin',
            label: 'LinkedIn',
            widget: 'object',
            collapsed: false,
            fields: [
              { name: 'share', label: 'Share on the GoTatva LinkedIn page when published', widget: 'boolean', default: true },
              { name: 'text', label: 'LinkedIn post text', widget: 'text', required: false, maxlength: 2800, hint: 'What the LinkedIn post says above the link. Leave empty to use the summary.' },
            ],
          },
        ],
      },
      {
        name: 'team',
        label: 'Team',
        label_singular: 'Team member',
        description: 'People on the Meet the team page (/company/team/). Each person shown there also gets a profile page.',
        folder: 'content/team',
        extension: 'md',
        format: 'yaml-frontmatter',
        create: true,
        identifier_field: 'name',
        // The file name becomes the profile address, /company/team/<file name>/, set once from the name.
        slug: '{{slug}}',
        preview_path: '/company/team/{{slug}}/',
        summary: '{{name}}: {{role}}',
        sortable_fields: ['order', 'name'],
        media_folder: '/public/uploads/team',
        public_folder: '/uploads/team',
        fields: [
          { name: 'name', label: 'Name', widget: 'string', maxlength: 80 },
          { name: 'role', label: 'Role', widget: 'string', maxlength: 100, hint: 'The job title as it should appear, for example Chief Marketing Officer.' },
          { name: 'group', label: 'Section', widget: 'select', options: [{ label: 'Leadership', value: 'leadership' }, { label: 'Team', value: 'team' }], default: 'team' },
          { name: 'order', label: 'Order', widget: 'number', value_type: 'int', min: 0, default: 50, hint: 'Lower numbers come first within the section.' },
          { name: 'show', label: 'Show on the website', widget: 'boolean', default: true, hint: 'Turn off to keep the profile here without publishing it.' },
          { name: 'photo', label: 'Photo', widget: 'image', required: false, accept: 'image/jpeg,image/png', hint: 'Head and shoulders, JPG or PNG, at least 800 pixels wide. Without a photo, the initials are shown.' },
          { name: 'expertise', label: 'Expertise', widget: 'list', required: false, max: 4, hint: 'Up to 4 short areas of expertise, taken from the bio, for example "Oracle OTM". Shown under the role.' },
          { name: 'linkedin', label: 'LinkedIn profile', widget: 'string', required: false, pattern: ['^https://([a-z]{2,3}\\.)?linkedin\\.com/in/[^\\s/]+/?$', 'A LinkedIn profile address, like https://www.linkedin.com/in/name/'] },
          { name: 'body', label: 'Bio', widget: 'markdown', buttons: ['bold', 'italic', 'link', 'bulleted-list'], editor_components: [], hint: 'Two or three short paragraphs, written in the third person. The first sentence is used in search results.' },
        ],
      },
      {
        name: 'jobs',
        label: 'Open positions',
        label_singular: 'Open position',
        description: 'Roles listed on the Careers page. Each has an Apply link that opens the contact form with the role filled in.',
        folder: 'content/jobs',
        extension: 'md',
        format: 'yaml-frontmatter',
        create: true,
        slug: '{{slug}}',
        preview_path: '/careers/',
        summary: '{{title}} ({{location}})',
        sortable_fields: ['order', 'title'],
        fields: [
          { name: 'title', label: 'Role', widget: 'string', maxlength: 100 },
          { name: 'location', label: 'Location', widget: 'string', maxlength: 80, hint: 'For example Hyderabad, India, or Remote.' },
          { name: 'order', label: 'Order', widget: 'number', value_type: 'int', min: 0, default: 50, hint: 'Lower numbers come first.' },
          { name: 'show', label: 'Show on the website', widget: 'boolean', default: true, hint: 'Turn off when the role is filled.' },
          { name: 'body', label: 'What the role needs', widget: 'markdown', required: false, buttons: ['bold', 'italic', 'link', 'bulleted-list'], editor_components: [], hint: 'A short bulleted list of skills and experience.' },
        ],
      },
      {
        name: 'partners',
        label: 'Partners and customers',
        description: 'The logos on the home, company and partners pages, and the photos on the partners page. Show a company only with its permission.',
        files: [
          {
            name: 'partners',
            label: 'Partner and customer logos',
            file: 'content/partners.yml',
            preview_path: '/company/partners/',
            media_folder: '/public/uploads/partners',
            public_folder: '/uploads/partners',
            fields: [
              {
                name: 'partners',
                label: 'Logos',
                label_singular: 'Logo',
                widget: 'list',
                summary: '{{fields.name}}',
                hint: 'Shown in this order. Drag to reorder.',
                fields: [
                  { name: 'name', label: 'Company name', widget: 'string', hint: 'Used as the logo\'s description for people who cannot see it.' },
                  { name: 'logo', label: 'Logo', widget: 'image', accept: 'image/png,image/jpeg,image/webp', hint: 'PNG with a transparent background is best. Empty margins are trimmed automatically.' },
                  { name: 'website', label: 'Website', widget: 'string', required: false, pattern: ['^https://', 'Must start with https://'], hint: 'Optional. Makes the logo a link.' },
                  { name: 'show', label: 'Show on the website', widget: 'boolean', default: true },
                ],
              },
              {
                name: 'photos',
                label: 'Partner photos',
                label_singular: 'Photo',
                widget: 'list',
                required: false,
                summary: '{{fields.alt}}',
                hint: 'The scrolling photo strip on the partners page, in this order. Replace the placeholders with real photos before launch.',
                fields: [
                  { name: 'image', label: 'Photo', widget: 'image', accept: 'image/png,image/jpeg,image/webp', media_folder: '/public/uploads/partners/photos', public_folder: '/uploads/partners/photos', hint: 'Landscape, at least 840 pixels wide. It is cropped to 3:2, so keep people away from the edges.' },
                  { name: 'alt', label: 'Description', widget: 'string', hint: 'What the photo shows, for people who cannot see it. For example: GoTatva and Oracle teams at OTM SIG India 2026.' },
                  { name: 'caption', label: 'Caption', widget: 'string', required: false, hint: 'Optional. Shown under the photo.' },
                  { name: 'show', label: 'Show on the website', widget: 'boolean', default: true },
                ],
              },
            ],
          },
        ],
      },
    ],
  }
}
