/**
 * Genuine Ad-Blocker Detection Utility
 * Uses dual-vector detection:
 * 1. DOM Bait Test: Checks if browser extensions (uBlock Origin, AdBlock Plus, Brave Shields)
 *    apply cosmetic filtering rules (display: none !important) to known ad container classes/IDs.
 * 2. Network Bait Probe: Probes known ad delivery paths that get cancelled with ERR_BLOCKED_BY_CLIENT.
 */

export interface AdBlockerStatus {
  isBlocked: boolean;
  checkedAt: number;
  reason?: string;
}

let cachedStatus: AdBlockerStatus | null = null;
let lastCheckTime = 0;
const CACHE_TTL_MS = 15000; // recheck every 15s or on manual refresh

export async function detectAdBlocker(forceRefresh = false): Promise<boolean> {
  const now = Date.now();
  if (!forceRefresh && cachedStatus && now - lastCheckTime < CACHE_TTL_MS) {
    return cachedStatus.isBlocked;
  }

  // Check manual override if user toggled test mode in dev / simulation
  const simulationOverride = localStorage.getItem('aegis_simulate_adblock');
  if (simulationOverride !== null) {
    const isSimulated = simulationOverride === 'true';
    cachedStatus = {
      isBlocked: isSimulated,
      checkedAt: now,
      reason: 'manual_override',
    };
    lastCheckTime = now;
    return isSimulated;
  }

  // 1. DOM Bait Element Test
  let domBlocked = false;
  try {
    const bait = document.createElement('div');
    bait.setAttribute('id', 'ad-container-banner-detector');
    bait.setAttribute(
      'class',
      'adsbox ad-placement pub_300x250 pub_300x250m sponsor-ad-banner banner-ad ad-zone google-ad'
    );
    bait.setAttribute(
      'style',
      'position: absolute !important; left: -9999px !important; top: -9999px !important; width: 300px !important; height: 250px !important; pointer-events: none !important;'
    );
    bait.innerHTML = '&nbsp;';
    document.body.appendChild(bait);

    // Let the DOM update and give content scripts a tick to apply rules
    await new Promise((resolve) => setTimeout(resolve, 50));

    const style = window.getComputedStyle(bait);
    if (
      bait.offsetParent === null ||
      bait.offsetHeight === 0 ||
      bait.offsetLeft === 0 ||
      bait.clientWidth === 0 ||
      style.display === 'none' ||
      style.visibility === 'hidden'
    ) {
      domBlocked = true;
    }

    if (document.body.contains(bait)) {
      document.body.removeChild(bait);
    }
  } catch (e) {
    // If DOM query threw error or blocked
    domBlocked = true;
  }

  if (domBlocked) {
    cachedStatus = { isBlocked: true, checkedAt: now, reason: 'dom_bait_filtered' };
    lastCheckTime = now;
    return true;
  }

  // 2. Network Bait Request
  let networkBlocked = false;
  try {
    // Attempt fetching a common ad network URL with no-cors. Adblockers drop this with ERR_BLOCKED_BY_CLIENT
    const request = new Request(
      'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js',
      {
        method: 'HEAD',
        mode: 'no-cors',
        cache: 'no-store',
      }
    );

    await fetch(request).catch(() => {
      networkBlocked = true;
    });
  } catch (err) {
    networkBlocked = true;
  }

  const isBlocked = domBlocked || networkBlocked;
  cachedStatus = {
    isBlocked,
    checkedAt: now,
    reason: isBlocked ? 'network_probe_dropped' : 'none',
  };
  lastCheckTime = now;
  return isBlocked;
}

export function setSimulatedAdBlock(enabled: boolean | null) {
  if (enabled === null) {
    localStorage.removeItem('aegis_simulate_adblock');
  } else {
    localStorage.setItem('aegis_simulate_adblock', String(enabled));
  }
  cachedStatus = null;
  lastCheckTime = 0;
}
