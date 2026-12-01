My idea was to create a semantic search website for The New Yorker covers, allowing users to search descriptive words or concepts and find relevant covers. I used ChatGPT to build the website, and although it generated a visually appealing design and detailed descriptions for all 12 images, I couldn't get the search function working because I struggled to configure the API key. After going back and forth with the AI troubleshooting the issue, I eventually ran out of context window. I was not able to create a working search tool, but the AI did generate pretty good descriptions and renamed all the files I uploaded to be numbered. 
https://chatgpt.com/share/6b0f4a0e-02b0-83ea-b781-c1b7fb3dd655

# The New Yorker Cover Archive — Semantic Search

This starter project includes 12 uploaded cover images and an initial metadata catalog. The descriptions and themes are visual interpretations to help prototype semantic search; review and revise them before publishing.

## Repository contents

- `index.html` — search page
- `styles.css` — editorial layout and responsive gallery
- `script.js` — frontend search and rendering
- `covers/cover-01.jpg` through `covers/cover-12.jpg` — the 12 supplied cover images
- `covers.json` — initial dates, descriptions, and themes
- `backend/server.js` — semantic search API
- `backend/index-covers.js` — generates embedding vectors from the catalog
- `backend/package.json` — backend dependencies

## 1. Publish the frontend on GitHub Pages

Upload the contents of this project to your repository. In **Settings → Pages**, choose **Deploy from a branch**, select your main branch and `/ (root)`, and save.

## 2. Check the catalog

Open `covers.json` and review the descriptions and themes. Dates are transcribed from the cover images; for the July 2026 cover, the issue shows July 6 & 13, so the catalog uses July 6 as its sortable date. Artist names are left blank where they have not been confidently verified.

Image paths should match the files in `covers/`, including capitalization.

## 3. Deploy the backend

Deploy the `backend/` directory to a Node.js host. Set `OPENAI_API_KEY` and `FRONTEND_ORIGIN` in the host's environment settings. Never commit your real API key to GitHub.

Install dependencies with `npm install`; start the service with `npm start`. Set the backend service root to `backend/`.

## 4. Generate the embedding index

From the `backend/` directory, run:

```bash
npm install
npm run index
```

The environment must have `OPENAI_API_KEY` set. This creates `backend/index.json`. Make sure the generated index is available to the deployed backend; if your host uses ephemeral storage, generate it during deployment or use persistent/object storage. `backend/index.json` is ignored by Git by default.

## 5. Connect the frontend

In `script.js`, set `API_BASE_URL` to the base URL of your deployed backend, without `/search` at the end. Commit the change and test the site.

## Important notes

- The current search embeds text descriptions, captions, dates and themes, not image pixels. Search quality depends on the descriptions.
- The current backend is a prototype. Add rate limiting and usage limits before allowing unrestricted public traffic.
- Confirm you have permission to publicly display the cover images.
