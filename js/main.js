(() => {
  'use strict';

  // Mobile navigation drawer toggle
  const navToggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      mobileMenu.classList.toggle('open', !expanded);
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.classList.remove('open');
      });
    });
  }

  // Active navigation highlight on scroll
  const sectionIds = ['projects', 'approach', 'expertise', 'background', 'contact'];
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  if ('IntersectionObserver' in window && navLinks.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((a) => {
            a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-32% 0px -56% 0px' }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }

  // Interactive SVG architecture node inspector + accessible mobile flow
  function setupDiagramInspector(diagramId, titleElId, detailElId, branchPairIndices) {
    const diagram = document.getElementById(diagramId);
    const titleEl = document.getElementById(titleElId);
    const detailEl = document.getElementById(detailElId);
    if (!diagram || !titleEl || !detailEl) return;

    const archContainer = diagram.closest('.arch-container');
    const nodes = Array.from(diagram.querySelectorAll('.arch-node'));
    const mobileButtons = [];

    const selectByIndex = (idx) => {
      nodes.forEach((n, i) => n.classList.toggle('selected', i === idx));
      mobileButtons.forEach((b, i) => b.classList.toggle('selected', i === idx));
      const target = nodes[idx];
      if (!target) return;
      titleEl.textContent = target.getAttribute('data-layer') || 'Layer';
      detailEl.textContent = target.getAttribute('data-detail') || '';
    };

    nodes.forEach((node, idx) => {
      node.addEventListener('click', () => selectByIndex(idx));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectByIndex(idx);
        }
      });
    });

    if (archContainer) {
      const mobileFlow = document.createElement('div');
      mobileFlow.className = 'arch-mobile-flow';
      mobileFlow.setAttribute('aria-label', `${diagram.getAttribute('aria-label') || 'Architecture layers'} (mobile view)`);

      let i = 0;
      while (i < nodes.length) {
        if (mobileFlow.children.length > 0) {
          const arrow = document.createElement('div');
          arrow.className = 'arch-m-arrow';
          arrow.setAttribute('aria-hidden', 'true');
          arrow.textContent = '↓';
          mobileFlow.appendChild(arrow);
        }

        const isBranchStart = branchPairIndices && branchPairIndices.includes(i) && i + 1 < nodes.length;
        if (isBranchStart) {
          const row = document.createElement('div');
          row.className = 'arch-m-branch';
          [i, i + 1].forEach((bIdx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'arch-m-node' + (nodes[bIdx].classList.contains('selected') ? ' selected' : '');
            btn.textContent = nodes[bIdx].getAttribute('data-layer') || '';
            btn.addEventListener('click', () => selectByIndex(bIdx));
            mobileButtons[bIdx] = btn;
            row.appendChild(btn);
          });
          mobileFlow.appendChild(row);
          i += 2;
        } else {
          const curIdx = i;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'arch-m-node' + (nodes[curIdx].classList.contains('selected') ? ' selected' : '');
          btn.textContent = nodes[curIdx].getAttribute('data-layer') || '';
          btn.addEventListener('click', () => selectByIndex(curIdx));
          mobileButtons[curIdx] = btn;
          mobileFlow.appendChild(btn);
          i += 1;
        }
      }

      const inspector = archContainer.querySelector('.arch-inspector');
      archContainer.insertBefore(mobileFlow, inspector);
    }
  }

  setupDiagramInspector('v2x-diagram', 'v2x-layer-name', 'v2x-layer-detail', [5]);
  setupDiagramInspector('kalki-diagram', 'kalki-layer-name', 'kalki-layer-detail', []);
})();
