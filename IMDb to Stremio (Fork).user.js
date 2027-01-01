// ==UserScript==
// @name        IMDb to Stremio (Fork)
// @namespace   zero404
// @version     1.0.fork
// @description Adds Stremio App link next to IMDb movie and TV series title.
// @icon        https://upload.wikimedia.org/wikipedia/commons/7/72/Stremio_logo.png
// @author      zero404, Myst1cX (fork)
// @license     MIT
// @match       https://www.imdb.com/title/tt*/*
// @match       https://www.imdb.com/*/title/tt*/*
// @grant       none
// @homepageURL https://github.com/Myst1cX/IMDb-Watch-Download-Subtitles
// @supportURL  https://github.com/Myst1cX/IMDb-Watch-Download-Subtitles/issues
// @updateURL   https://raw.githubusercontent.com/Myst1cX/IMDb-Watch-Download-Subtitles/main/stremio/IMDb to Stremio (Fork).user.js
// @downloadURL https://raw.githubusercontent.com/Myst1cX/IMDb-Watch-Download-Subtitles/main/stremio/IMDb to Stremio (Fork).user.js
// ==/UserScript==

// I REUPLOADED THE ORIGINAL USERSCRIPT AND REDIRECTED ITS RAW URLS TO MY GITHUB REPO. THE ORIGINAL AUTHOR IS CREDITED IN THE METADATA.
// LINK TO THE ORIGINAL USERSCRIPT: https://greasyfork.org/en/scripts/535374
// ARCHIVED AT: https://raw.githubusercontent.com/Myst1cX/IMDb-Watch-Download-Subtitles/main/stremio/IMDb to Stremio (Original).user.js

// THIS USERSCRIPT IS A FORK OF THE ORIGINAL.
// WHAT THE FORK VERSION CHANGES:
// a. The Stremio icon no longer disappears shortly after the page loads: it is put back whenever IMDb redraws the title.

(function() {
    'use strict';

    function parseImdbInfo() {
        const pathMatch = window.location.pathname.match(/\/(?:[a-z]{2}\/)?title\/(tt\d+)/i);
        if (!pathMatch) return null;
        const imdbId = pathMatch[1];

        const script = document.querySelector('script[type="application/ld+json"]');
        if (!script) return null;
        let data;
        try {
            data = JSON.parse(script.textContent);
        } catch {
            return null;
        }

        const atype = String(data['@type'] || '').toLowerCase();
        let type;
        if (atype === 'movie') {
            type = 'movie';
        } else if (atype === 'tvseries') {
            type = 'series';
        } else {
            return null;
        }

        return { imdbId, type };
    }

    function createStremioIcon() {
        const info = parseImdbInfo();
        if (!info) return null;

        const link = document.createElement('a');
        link.href = `stremio:///detail/${info.type}/${info.imdbId}`;
        link.title = 'Open in Stremio';
        link.style.display = 'inline-block';
        link.style.marginLeft = '0.3em';

        const img = document.createElement('img');
        img.src = 'https://upload.wikimedia.org/wikipedia/commons/7/72/Stremio_logo.png';
        img.alt = 'Stremio';
        img.style.width = '36px';
        img.style.height = '36px';
        img.style.verticalAlign = 'middle';

        link.appendChild(img);

        return link;
    }

    // IMDb redraws the title after the page loads, which removes anything added to it earlier.
    // So the page is watched and the icon is put back whenever it is missing.
    let link = null;
    let linkPath = '';
    function keepIcon() {
        const titleEl = document.querySelector('h1[data-testid="hero__pageTitle"]') || document.querySelector('h1');
        if (!titleEl) return;
        // Moving to another title without a page load needs a new link.
        if (linkPath !== location.pathname) {
            if (link) link.remove();
            link = null;
            linkPath = location.pathname;
        }
        if (link && link.parentNode === titleEl) return;
        if (!link) link = createStremioIcon();
        if (link) titleEl.appendChild(link);
    }

    function start() {
        keepIcon();
        new MutationObserver(keepIcon).observe(document.body, { childList: true, subtree: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
