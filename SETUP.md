# Manage MathVerse projects through GitHub

The Projects section is now a static catalogue. It does not use Supabase for project uploads, and visitors cannot upload, edit, or delete projects.

## Add a project

1. Open the [MathVerse repository](https://github.com/salmanrohan-mathdu/mathverse).
2. Open the `projects/` folder and create a folder for your project, for example `projects/calculus-notes/`.
3. Upload the project files there (for example a PDF, ZIP, or image thumbnail).
4. Open `projects.js` in the repository and add a new object inside the `PROJECTS` array. Copy the existing MathVerse object as a template.
5. Set the `image` field to the thumbnail path and `links.pdf` to the project file path. Paths are relative to the website root, for example:
   - `image: "projects/calculus-notes/thumbnail.jpg"`
   - `pdf: "projects/calculus-notes/notes.pdf"`
6. Add a short description, category, and technologies. Set `links.live` or `links.github` if the project has those links.
7. Commit the changes. GitHub Pages will update the website automatically after deployment finishes.

## Important

- Only you (or someone with write access to the GitHub repository) can add or change project files.
- Website visitors can browse and download published project files, but cannot upload or edit them.
- Keep project files reasonably small. GitHub repositories have file-size limits; avoid using this repository as storage for very large files.
- Project cards, search, and category filters read from `projects.js`.

## Other MathVerse sections

This change applies only to the Projects section. Other site sections may still use the existing Supabase configuration in `config.js` and `manage.js`; do not remove those files or their scripts unless those sections are migrated separately.
