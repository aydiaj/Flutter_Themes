(() => {
  'use strict';

  function bindSegmented(container, onSelect) {
    const options = [...document.querySelectorAll(`${container} button`)];
    for (const option of options) {
      option.addEventListener('click', () => {
        for (const other of options) {
          other.setAttribute('aria-pressed', String(other === option));
        }
        onSelect(option);
      });
    }
    if (options.length) onSelect(options.find(option => option.getAttribute('aria-pressed') === 'true') || options[0]);
  }

  const scopeLabels = {
    widget: 'The explicit style reaches the first button.',
    subtree: 'The local Theme reaches the three buttons in ExampleWidget.',
    global: 'The app-wide theme reaches buttons on both routes.'
  };
  bindSegmented('[data-scope-control]', button => {
    const scope = button.dataset.scope;
    document.querySelectorAll('[data-target]').forEach(sample => {
      const target = sample.dataset.target;
      const styled = scope === 'global' ||
        (scope === 'subtree' && target !== 'other') ||
        (scope === 'widget' && target === 'first');
      sample.classList.toggle('is-styled', styled);
    });
    document.querySelector('[data-scope-output]').textContent = scopeLabels[scope];
  });

  bindSegmented('[data-palette-control]', button => {
    document.querySelector('[data-role-preview]').dataset.mode = button.dataset.palette;
  });

  const overlayAlpha = { pressed: 0.18, hovered: 0.10, focused: 0.12 };
  bindSegmented('[data-state-control]', button => {
    const states = new Set(button.dataset.states.split(' ').filter(Boolean));
    const selected = states.has('disabled') ? undefined :
      Object.keys(overlayAlpha).find(state => states.has(state));
    const sample = document.querySelector('[data-state-button]');
    sample.className = ['state-example', ...states].join(' ');
    const style = selected
      ? `scheme.primary at ${Math.round(overlayAlpha[selected] * 100)}% opacity (${selected})`
      : 'null (use default styling)';
    document.querySelector('[data-state-result]').textContent =
      `states = {${[...states].join(', ')}}\noverlayColor = ${style}`;
  });

  const recordings = window.THEME_RECORDINGS || {};

  function youtubeRecording(key) {
    try {
      const url = new URL(recordings[key]);
      if (url.protocol !== 'https:') return null;
      const id = url.hostname === 'youtu.be'
        ? url.pathname.slice(1)
        : url.hostname === 'www.youtube.com' && url.pathname === '/watch'
          ? url.searchParams.get('v')
          : null;
      return /^[\w-]{11}$/.test(id || '') ? { url, id } : null;
    } catch {
      return null;
    }
  }

  document.querySelectorAll('a[data-recording]').forEach(link => {
    const recording = youtubeRecording(link.dataset.recording);
    if (!recording) return;
    const start = Number(link.dataset.start);
    if (start > 0) recording.url.searchParams.set('t', `${start}s`);
    link.href = recording.url.href;
    link.hidden = false;
  });

  document.querySelectorAll('[data-player]').forEach(player => {
    const recording = youtubeRecording(player.dataset.player);
    if (!recording) return;
    const button = player.querySelector('[data-load-recording]');
    const slot = player.querySelector('[data-frame-slot]');
    button.hidden = false;
    button.addEventListener('click', () => {
      if (slot.hasChildNodes()) return;
      const url = new URL(`https://www.youtube-nocookie.com/embed/${recording.id}`);
      const start = Number(player.dataset.start);
      if (start > 0) url.searchParams.set('start', start);
      url.searchParams.set('autoplay', '1');

      const frame = document.createElement('iframe');
      frame.src = url.href;
      frame.title = slot.getAttribute('aria-label');
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      slot.append(frame);
      button.textContent = 'Player loaded';
      button.disabled = true;
    });
  });
})();
