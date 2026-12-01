/*
 * Frontend for New Yorker cover semantic search.
 *
 * Set API_BASE_URL to your deployed backend URL, for example:
 * const API_BASE_URL = "https://your-service.onrender.com";
 *
 * Never put your private API key in this file. This file is public.
 */

const API_BASE_URL = ""; // Example: "https://your-backend.example.com"

const form = document.querySelector("#search-form");
const input = document.querySelector("#search-input");
const button = document.querySelector("#search-button");
const results = document.querySelector("#results");
const status = document.querySelector("#search-status");
const resultCount = document.querySelector("#result-count");

function safeText(value) {
  return typeof value === "string" ? value : "";
}

function makeCoverCard(cover) {
  const article = document.createElement("article");
  article.className = "cover-card";

  const imageWrap = document.createElement("div");
  imageWrap.className = "cover-image-wrap";
  const image = document.createElement("img");
  image.src = safeText(cover.image);
  image.alt = safeText(cover.description) || "Magazine cover";
  image.loading = "lazy";
  image.onerror = () => {
    imageWrap.textContent = "Cover image could not be loaded. Check the image path.";
    imageWrap.classList.add("empty-state");
  };
  imageWrap.append(image);
  article.append(imageWrap);

  const date = document.createElement("div");
  date.className = "cover-date";
  date.textContent = safeText(cover.date) || "Date unavailable";
  article.append(date);

  const title = document.createElement("h3");
  title.textContent = safeText(cover.caption) || safeText(cover.title) || "Untitled cover";
  article.append(title);

  const description = document.createElement("p");
  description.className = "cover-description";
  description.textContent = safeText(cover.description);
  article.append(description);

  if (Array.isArray(cover.themes) && cover.themes.length) {
    const themeList = document.createElement("div");
    themeList.className = "theme-list";
    cover.themes.forEach((theme) => {
      const tag = document.createElement("span");
      tag.className = "theme";
      tag.textContent = safeText(theme);
      themeList.append(tag);
    });
    article.append(themeList);
  }

  if (Number.isFinite(cover.score)) {
    const relevance = document.createElement("p");
    relevance.className = "relevance";
    relevance.textContent = `Similarity score: ${(cover.score * 100).toFixed(1)}%`;
    article.append(relevance);
  }

  return article;
}

function renderResults(items) {
  results.replaceChildren();
  if (!Array.isArray(items) || items.length === 0) {
    results.innerHTML = '<div class="empty-state">No matching covers found. Try a broader or differently worded concept.</div>';
    return;
  }
  const fragment = document.createDocumentFragment();
  items.forEach((cover) => fragment.append(makeCoverCard(cover)));
  results.append(fragment);
}

async function searchCovers(query) {
  if (!API_BASE_URL) {
    status.textContent = "Setup needed: deploy the backend, then set API_BASE_URL in script.js. See README.md for instructions.";
    resultCount.textContent = "Backend not configured";
    return;
  }

  button.disabled = true;
  status.textContent = "Searching the archive…";
  resultCount.textContent = "";
  results.replaceChildren();

  try {
    const response = await fetch(`${API_BASE_URL.replace(/\/$/, "")}/search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query })
    });
    if (!response.ok) {
      const detail = await response.text();
      throw new Error(detail || `Request failed (${response.status})`);
    }
    const data = await response.json();
    const items = Array.isArray(data.results) ? data.results : [];
    renderResults(items);
    status.textContent = items.length
      ? `Results for “${query}”`
      : "No matching covers found.";
    resultCount.textContent = `${items.length} ${items.length === 1 ? "cover" : "covers"}`;
  } catch (error) {
    status.textContent = "Search failed. Check that your backend is deployed and allows requests from this website.";
    resultCount.textContent = "";
    console.error(error);
  } finally {
    button.disabled = false;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = input.value.trim();
  if (query) searchCovers(query);
});

document.querySelectorAll(".suggestion").forEach((chip) => {
  chip.addEventListener("click", () => {
    input.value = chip.dataset.query || "";
    searchCovers(input.value);
  });
});
