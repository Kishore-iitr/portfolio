# Kishore S: projects

Live site: https://kishore-iitr.github.io/portfolio/

## Editing the content

Use the admin site: https://kishore-iitr.github.io/portfolio/admin/

1. The first time, sign in with a GitHub fine-grained access token for this repository only, with **Contents: Read and write**. The sign-in page explains how to make one. Then choose **Set password**. After that you sign in with just the password. The token is stored in `admin/lock.json`, encrypted with your password (AES-256-GCM, PBKDF2 with 600,000 rounds). Use a long password, because the locked file is public. If you forget it, sign in with a new token and set a new password.
2. Edit projects, the profile or categories. Use ☆ to pin a project. Pinned projects appear in a "Pinned" row at the top of the site and first in their category.
3. Choose **Preview** to see your changes. Visitors still see the published version.
4. Choose **Publish**. The live site updates in about a minute.

Everything is stored in `data/portfolio.json`, and images are in `img/`. The admin commits both through the GitHub API. There is no other server.

Notes:
- Projects you hide are still in `data/portfolio.json`, so anyone can read them in this public repository.
- Image captions that start with "Illustration" mark drawings, not photos or real results.

## Files

- `index.html`, `css/style.css`, `js/app.js`: the public site
- `admin/`: the admin site
- `data/portfolio.json`: all content
- `img/`: pictures, plus the Antigravity and Claude icons for the "Built with" badge
