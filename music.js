// =========================================================
// Music that keeps playing while people look around
// ---------------------------------------------------------
// The songs come from the Race Day playlist rows in beyond.html,
// so that playlist is the only place to edit them.
//
// How it keeps playing across pages: when someone presses play,
// the page they're on turns into a "shell". The site keeps loading
// inside a full-screen frame, and the Spotify player stays docked
// in the corner of the shell, so changing pages never stops the
// music. Links, the back button and the address bar still work.
// Refreshing the page goes back to normal (and stops the music).
//
// Visitors who aren't logged in to Spotify hear 30-second previews
// (Spotify's rule). Logged-in visitors hear full songs.
// =========================================================

// ----- Words on the welcome card (Home page, first visit only) -----
const MUSIC_CARD = {
  kicker: 'Soundtrack',
  title: 'Want a soundtrack?',
  text: 'These are the songs that keep me going: the ones I relate to, the ones that inspire me, and the ones that just feel like me. Press play and they’ll keep playing while you look around.',
  play: 'Play',
  skip: 'No thanks',
};

(() => {
  const ICONS = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6v12l8.5-6zM16 6h2.5v12H16z"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h12v2H4zm0 5h12v2H4zm0 5h8v2H4zm14-2.8V6h3v2h-1.5v7.5a2.5 2.5 0 1 1-1.5-2.3z"/></svg>',
    up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.6 18.4 15 17 16.4l-5-5-5 5L5.6 15z"/></svg>',
    min: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v2H6z"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z"/></svg>',
  };

  // Is this page loaded inside the shell's frame? Then use the shell's player.
  let host = null;
  try { if (window.parent !== window && window.parent.siteMusic) host = window.parent.siteMusic; } catch (e) { /* not ours */ }

  if (host) {
    framePage(host);
  } else {
    const music = createMusic();
    window.siteMusic = music;
    playlistPage(music);
    welcomeCard(music);
  }

  // ===================================================================
  // The player (lives in the top window only)
  // ===================================================================
  function createMusic() {
    const root = document.documentElement;
    const listeners = new Set();
    let tracks = null;          // [{ id, song, race }]
    let tracksPromise = null;
    let index = -1;
    let playing = false;
    let controller = null;
    let pendingUri = null;
    let apiRequested = false;
    let spotify = null;          // Spotify's embed API, once loaded
    let waitingForStart = false; // ignore leftover updates from the previous song
    let lastPos = 0;
    let advancing = false;
    let frame = null;
    let dock = null;

    const state = () => ({ index, playing, track: tracks && tracks[index] ? tracks[index] : null });
    const notify = () => { const s = state(); listeners.forEach((fn) => { try { fn(s); } catch (e) { listeners.delete(fn); } }); updateDock(); };

    // ----- songs: read from the playlist on this page, or fetch beyond.html -----
    const readRows = (doc) => [...doc.querySelectorAll('.playlist .track[data-spotify]')]
      .filter((t) => t.dataset.spotify)
      .map((t) => ({
        id: t.dataset.spotify,
        song: t.dataset.song || '',
        race: (t.querySelector('.track__title')?.firstChild?.textContent || '').trim(),
      }));

    const loadTracks = () => {
      if (tracks) return Promise.resolve(tracks);
      if (!tracksPromise) {
        const here = readRows(document);
        tracksPromise = here.length
          ? Promise.resolve(here)
          : fetch('beyond.html').then((r) => r.text()).then((t) => readRows(new DOMParser().parseFromString(t, 'text/html')));
        tracksPromise = tracksPromise.then((list) => (tracks = list)).catch(() => (tracks = []));
      }
      return tracksPromise;
    };

    // ----- Spotify's embed player, loaded on the first play -----
    const loadApi = () => {
      if (apiRequested) return;
      apiRequested = true;
      window.onSpotifyIframeApiReady = (api) => { spotify = api; mount(); };
      const sc = document.createElement('script');
      sc.src = 'https://open.spotify.com/embed/iframe-api/v1';
      sc.async = true;
      document.head.appendChild(sc);
    };

    // Each song gets a fresh embed. (Switching songs inside the same embed
    // adds a step to the browser history, so Back would go through songs
    // before it went back a page.)
    const mount = () => {
      if (!spotify || !pendingUri) return;
      if (controller) { try { controller.destroy(); } catch (e) { /* gone */ } controller = null; }
      const box = dock.querySelector('.music-dock__embed');
      box.innerHTML = '<div></div>';
      const uri = pendingUri;
      spotify.createController(box.firstChild, { width: '100%', height: 80, uri }, (c) => {
        if (uri !== pendingUri) { c.destroy(); return; } // a newer song was picked meanwhile
        controller = c;
        c.addListener('ready', () => c.play());
        c.addListener('playback_update', (e) => { if (c === controller) onUpdate(e); });
      });
    };

    const onUpdate = (e) => {
      const { isPaused, position, duration } = e.data;
      if (playing !== !isPaused) { playing = !isPaused; notify(); }
      if (index < 0 || !duration) return;
      if (waitingForStart) { if (isPaused || position > 3000) return; waitingForStart = false; }
      // When a song ends Spotify may only say "paused", so a pause in the
      // last couple of seconds counts as the end. Then play the next one
      // (after the last song it starts again from #1).
      const nearEnd = Math.max(position, lastPos) >= duration - 2000;
      if (!isPaused) lastPos = position;
      if (isPaused ? nearEnd : position >= duration - 600) {
        if (advancing) return;
        advancing = true;
        playAt((index + 1) % tracks.length);
      }
    };

    const playAt = (i) => {
      if (!tracks || !tracks[i]) return;
      index = i;
      advancing = false;
      waitingForStart = true;
      lastPos = 0;
      buildDock();
      enterShell();
      pendingUri = `spotify:track:${tracks[i].id}`;
      dock.hidden = false;
      if (spotify) mount(); else loadApi();
      notify();
    };

    // ----- the shell: the site keeps going inside a full-screen frame -----
    const sync = () => {
      try {
        const w = frame.contentWindow;
        history.replaceState(null, '', w.location.href);
        document.title = w.document.title;
        const theme = w.document.documentElement.getAttribute('data-theme');
        if (theme) root.setAttribute('data-theme', theme);
      } catch (e) { /* left the site */ }
    };

    const enterShell = () => {
      if (frame) return;
      const y = window.scrollY;
      let first = true;
      frame = document.createElement('iframe');
      frame.className = 'site-frame';
      frame.title = 'Kaknika Chea · Portfolio';
      frame.src = location.href;
      frame.addEventListener('load', () => {
        let w;
        try { w = frame.contentWindow; w.document; } catch (e) { return; }
        if (first) {
          first = false;
          const d = w.document.documentElement;
          d.style.scrollBehavior = 'auto';
          w.scrollTo(0, y);
          d.style.scrollBehavior = '';
          requestAnimationFrame(() => {
            root.classList.add('is-shell');
            [...document.body.children].forEach((el) => { if (el !== frame && el !== dock) el.remove(); });
            w.focus();
          });
        }
        sync();
        w.addEventListener('hashchange', sync);
        shareDockHeight();
      });
      document.body.appendChild(frame);
    };

    // the theme button inside the frame saves to localStorage; follow it
    window.addEventListener('storage', (e) => {
      if (e.key === 'theme' && e.newValue) root.setAttribute('data-theme', e.newValue);
    });

    // ----- the docked player -----
    function buildDock() {
      if (dock) return;
      dock = document.createElement('aside');
      dock.className = 'music-dock';
      dock.setAttribute('aria-label', 'Music player');
      dock.hidden = true;
      dock.innerHTML = `
        <div class="music-dock__top">
          <span class="music-dock__eq" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="music-dock__now"><span class="mono">Now playing</span><b class="music-dock__race"></b></span>
          <button class="music-dock__btn" type="button" data-act="next" aria-label="Next song" title="Next song">${ICONS.next}</button>
          <button class="music-dock__btn" type="button" data-act="list" aria-label="Open the Race Day playlist" title="Playlist">${ICONS.list}</button>
          <button class="music-dock__btn" type="button" data-act="min" aria-label="Hide the player" aria-expanded="true" title="Hide">${ICONS.min}</button>
          <button class="music-dock__btn" type="button" data-act="close" aria-label="Stop the music" title="Stop">${ICONS.close}</button>
        </div>
        <div class="music-dock__embed"><div></div></div>`;
      dock.addEventListener('click', (e) => {
        const b = e.target.closest('[data-act]');
        if (!b) return;
        const act = b.dataset.act;
        if (act === 'next') playAt((index + 1) % tracks.length);
        if (act === 'list') openPlaylist();
        if (act === 'min') {
          const small = dock.classList.toggle('is-small');
          b.setAttribute('aria-expanded', String(!small));
          b.setAttribute('aria-label', small ? 'Show the player' : 'Hide the player');
          b.innerHTML = small ? ICONS.up : ICONS.min;
        }
        if (act === 'close') { controller?.pause(); playing = false; dock.hidden = true; notify(); }
      });
      document.body.appendChild(dock);
      new ResizeObserver(() => shareDockHeight()).observe(dock);
      window.addEventListener('resize', () => shareDockHeight());
    }

    // tell the page inside the frame how tall the player is, so things
    // pinned to the bottom on phones (like the chat button) can move up
    const shareDockHeight = () => {
      try {
        const h = dock && !dock.hidden && window.matchMedia('(max-width: 600px)').matches ? dock.offsetHeight + 12 : 0;
        const d = frame?.contentDocument?.documentElement;
        if (d) d.style.setProperty('--dock-h', `${h}px`);
        root.style.setProperty('--dock-h', `${h}px`);
      } catch (e) { /* left the site */ }
    };

    function updateDock() {
      shareDockHeight();
      if (!dock) return;
      const t = state().track;
      dock.querySelector('.music-dock__race').textContent = t ? (t.race || t.song) : '';
      dock.classList.toggle('is-playing', playing);
    }

    function openPlaylist() {
      try {
        const w = frame.contentWindow;
        const list = w.document.getElementById('playlist');
        if (list) { list.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
        w.location.href = new URL('beyond.html#playlist', w.location.href).href;
      } catch (e) { /* ignore */ }
    }

    return {
      subscribe(fn) { listeners.add(fn); fn(state()); return () => listeners.delete(fn); },
      state,
      loadTracks,
      playAll() { loadTracks().then(() => playAt(0)); },
      playTrack(id) { loadTracks().then((list) => playAt(Math.max(0, list.findIndex((t) => t.id === id)))); },
      toggle() { if (controller) controller.togglePlay(); },
    };
  }

  // ===================================================================
  // A page loaded inside the shell's frame
  // ===================================================================
  function framePage(music) {
    // links that leave the site replace the whole tab, not just the frame
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || a.target) return;
      const url = new URL(a.href, location.href);
      if (/^https?:$/.test(url.protocol) && url.origin !== location.origin) a.target = '_top';
    }, true);
    playlistPage(music);
  }

  // ===================================================================
  // The Race Day playlist on the Beyond page
  // ===================================================================
  function playlistPage(music) {
    const playlist = document.querySelector('.playlist');
    if (!playlist) return;
    const rows = [...playlist.querySelectorAll('.track')].filter((t) => t.dataset.spotify);
    const bar = playlist.querySelector('.nowplaying');
    const title = bar?.querySelector('.nowplaying__text b');
    const label = bar?.querySelector('.nowplaying__text .mono');
    const defaultTitle = title?.textContent;
    const cover = playlist.querySelector('.playlist__play');
    const raceOf = (row) => (row.querySelector('.track__title')?.firstChild?.textContent || '').trim();

    rows.forEach((row) => {
      row.classList.add('has-song');
      row.tabIndex = 0;
      row.setAttribute('role', 'button');
      row.setAttribute('aria-label', `Play ${row.dataset.song || 'song'} for ${raceOf(row)}`);
      if (row.dataset.song) {
        const small = document.createElement('span');
        small.className = 'track__song';
        small.textContent = `♪ ${row.dataset.song}`;
        row.querySelector('.track__title')?.appendChild(small);
      }
      row.addEventListener('click', () => music.playTrack(row.dataset.spotify));
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); music.playTrack(row.dataset.spotify); }
      });
    });

    cover?.addEventListener('click', () => {
      if (music.state().track) music.toggle(); else music.playAll();
    });

    const off = music.subscribe(({ track, playing }) => {
      rows.forEach((r) => r.classList.toggle('is-playing', !!track && r.dataset.spotify === track.id));
      playlist.classList.toggle('is-running', playing);
      bar?.classList.toggle('is-playing', playing);
      if (title) title.textContent = track ? track.song || track.race : defaultTitle;
      if (label) label.textContent = track ? `Now playing · ${track.race}` : 'Now playing';
      cover?.setAttribute('aria-label', playing ? 'Pause the music' : 'Play Race Day Highlights from the top');
    });
    window.addEventListener('pagehide', off);
  }

  // ===================================================================
  // Welcome card: Home page, first visit only
  // ===================================================================
  function welcomeCard(music) {
    const page = location.pathname.split('/').pop() || 'index.html';
    if (page !== 'index.html') return;
    try { if (localStorage.getItem('musicCardSeen')) return; } catch (e) { return; }

    const card = document.createElement('div');
    card.className = 'music-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-labelledby', 'musicCardTitle');
    card.innerHTML = `
      <span class="music-card__eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      <span class="mono">${MUSIC_CARD.kicker}</span>
      <h3 id="musicCardTitle">${MUSIC_CARD.title}</h3>
      <p>${MUSIC_CARD.text}</p>
      <div class="music-card__btns">
        <button type="button" class="music-card__play">${ICONS.play}<span>${MUSIC_CARD.play}</span></button>
        <button type="button" class="music-card__skip">${MUSIC_CARD.skip}</button>
      </div>
      <button type="button" class="music-card__x" aria-label="Close">${ICONS.close}</button>`;

    const done = () => {
      try { localStorage.setItem('musicCardSeen', '1'); } catch (e) { /* fine */ }
      card.classList.remove('is-in');
      setTimeout(() => card.remove(), 500);
    };
    card.querySelector('.music-card__play').addEventListener('click', () => { done(); music.playAll(); });
    card.querySelector('.music-card__skip').addEventListener('click', done);
    card.querySelector('.music-card__x').addEventListener('click', done);
    card.addEventListener('keydown', (e) => { if (e.key === 'Escape') done(); });

    music.loadTracks(); // fetch the song list early so Play starts straight away
    setTimeout(() => {
      document.body.appendChild(card);
      requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('is-in')));
    }, 1800);
  }
})();
