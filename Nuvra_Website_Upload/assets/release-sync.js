(function () {
  'use strict';

  var API_URL = 'https://api.github.com/repos/prabalshakya262-hue/Nuvra/releases/latest';

  function formatMb(bytes) {
    if (!bytes || bytes <= 0) return null;
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function extractSha256(asset) {
    var raw = (asset && asset.digest ? String(asset.digest) : '').trim().toLowerCase();
    if (raw.indexOf('sha256:') === 0) {
      var hex = raw.slice(7);
      if (/^[0-9a-f]{64}$/.test(hex)) return hex;
    }
    return null;
  }

  function applyRelease(rel) {
    if (!rel || rel.draft || rel.prerelease || !rel.tag_name) return;
    var version = String(rel.tag_name).replace(/^v/i, '').trim();
    if (!/^\d+\.\d+\.\d+$/.test(version)) return;

    // Update visible version badges & titles without altering layout structure.
    var badge = document.querySelector('.page-badge');
    if (badge) {
      if (badge.textContent.indexOf('OFFICIAL RELEASE') !== -1) {
        badge.textContent = 'OFFICIAL RELEASE v' + version + ' \u2022 SHA-256 VERIFIED';
      } else if (badge.textContent.indexOf('VERSION HISTORY') !== -1) {
        badge.textContent = 'VERSION HISTORY \u2022 NUVRA v' + version;
      }
    }

    var pageTitle = document.querySelector('.page-title');
    if (pageTitle && pageTitle.textContent.indexOf('Release Notes') !== -1) {
      pageTitle.textContent = 'Nuvra v' + version + ' Release Notes';
    }

    document.querySelectorAll('.smart-os-meta').forEach(function (el) {
      el.textContent = el.textContent.replace(/Version\s+\d+\.\d+\.\d+/i, 'Version ' + version);
    });

    document.querySelectorAll('.mobile-nav-drawer .btn-hero-primary, .hero-cta-group .btn-hero-primary, .security-banner .btn-hero-primary').forEach(function (el) {
      el.childNodes.forEach(function (node) {
        if (node.nodeType === 3 && /v\d+\.\d+\.\d+/i.test(node.nodeValue)) {
          node.nodeValue = node.nodeValue.replace(/v\d+\.\d+\.\d+/i, 'v' + version);
        }
      });
    });

    var assets = Array.isArray(rel.assets) ? rel.assets : [];
    var byName = {};
    assets.forEach(function (a) {
      if (a && a.name) byName[String(a.name).toLowerCase()] = a;
    });

    var setupAsset = byName['nuvra_setup.exe'];
    var setupSha = setupAsset ? extractSha256(setupAsset) : null;
    if (setupSha) {
      document.querySelectorAll('a[href*="virustotal.com/gui/file/"]').forEach(function (a) {
        a.setAttribute('href', 'https://www.virustotal.com/gui/file/' + setupSha);
      });
    }

    document.querySelectorAll('.checksum-table tbody tr').forEach(function (row) {
      var nameEl = row.querySelector('td:nth-child(1) strong');
      if (!nameEl) return;
      var asset = byName[nameEl.textContent.trim().toLowerCase()];
      if (!asset) return;

      var sizeMb = formatMb(asset.size);
      var sizeEl = row.querySelector('td:nth-child(3)');
      var sha = extractSha256(asset);
      // Only update displayed size & hash together when GitHub supplies a verified SHA-256 digest
      // so users never see a mismatched size paired with an older checksum.
      if (sha) {
        if (sizeEl && sizeMb) sizeEl.textContent = sizeMb;
        var codeEl = row.querySelector('td:nth-child(4) code');
        if (codeEl) codeEl.textContent = sha;
        var btn = row.querySelector('button.btn-copy-hash');
        if (btn && typeof window.copyHash === 'function') {
          btn.onclick = function () { window.copyHash(btn, sha); };
        }
      }
    });
  }

  function syncLatestRelease() {
    if (typeof fetch !== 'function') return;
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 6000) : null;

    fetch(API_URL, controller ? { signal: controller.signal } : undefined)
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) { if (data) applyRelease(data); })
      .catch(function () { /* Silent fallback to static HTML values. */ })
      .finally(function () { if (timer) clearTimeout(timer); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncLatestRelease);
  } else {
    syncLatestRelease();
  }
})();
