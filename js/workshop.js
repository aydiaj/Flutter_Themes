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
    widget: 'Only the Typography button gets the new style.',
    subtree: 'All three Study Planner buttons use the local Theme. Open plan keeps its original style.',
    global: 'All four buttons on both screens use the app theme.'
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

  const planner = document.querySelector('[data-planner]');
  if (planner) {
    const mode = planner.querySelector('[data-planner-mode]');
    const scroller = planner.querySelector('.planner-scroll');
    const form = planner.querySelector('[data-planner-form]');
    const field = form.querySelector('input');
    const error = form.querySelector('#planner-error');
    const clear = form.querySelector('[data-planner-clear]');
    const filter = planner.querySelector('[data-planner-filter]');
    const list = planner.querySelector('[data-planner-list]');
    const count = planner.querySelector('[data-planner-count]');
    const progress = planner.querySelector('[data-planner-progress]');
    const empty = planner.querySelector('[data-planner-empty]');

    function updateTasks() {
      const openOnly = filter.getAttribute('aria-pressed') === 'true';
      let complete = 0;
      for (const row of list.children) {
        const done = row.querySelector('input').checked;
        if (done) complete++;
        row.hidden = openOnly && done;
      }
      const total = list.children.length;
      const summary = `${complete} of ${total} complete`;
      if (count.textContent !== summary) count.textContent = summary;
      progress.max = total;
      progress.value = complete;
      empty.hidden = !openOnly || complete !== total;
    }

    function hideFieldError() {
      error.hidden = true;
      field.removeAttribute('aria-invalid');
      clear.disabled = field.value.length === 0;
    }

    mode.addEventListener('click', () => {
      const switchToDark = planner.dataset.mode !== 'dark';
      planner.dataset.mode = switchToDark ? 'dark' : 'light';
      mode.textContent = switchToDark ? 'Light mode' : 'Dark mode';
    });
    scroller.addEventListener('scroll', () => {
      planner.toggleAttribute('data-scrolled', scroller.scrollTop > 0);
    }, { passive: true });
    filter.addEventListener('click', () => {
      filter.setAttribute('aria-pressed', String(filter.getAttribute('aria-pressed') !== 'true'));
      updateTasks();
    });
    list.addEventListener('change', event => {
      updateTasks();
      if (event.target.closest('li').hidden) filter.focus();
    });
    field.addEventListener('input', hideFieldError);
    clear.addEventListener('click', () => {
      field.value = '';
      hideFieldError();
      field.focus();
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const name = field.value.trim();
      if (!name) {
        field.setAttribute('aria-invalid', 'true');
        error.hidden = false;
        field.focus();
        return;
      }

      const row = document.createElement('li');
      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      const taskName = document.createElement('span');
      checkbox.type = 'checkbox';
      taskName.textContent = name;
      label.append(checkbox, taskName);
      row.append(label);
      list.append(row);
      updateTasks();

      field.value = '';
      hideFieldError();
      field.focus();
    });
  }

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
