// All stake mirror domains
const ALL_DOMAINS = [
  'stake.com', 'stake.us', 'stake.bet',
  'stake.mba', 'stake.games', 'stake.pet', 'stake.krd', 'stake.ceo', 'stake.bz',
  'staketr.com', 'stake.jp', 'stake.ac',
  'stake1017.com', 'stake1021.com', 'stake1022.com',
  'stake1038.com', 'stake1039.com', 'stake1069.com', 'stake1070.com', 'stake1073.com',
  'stake3017.com', 'stake3018.com', 'stake3039.com', 'stake3097.com'
];

const CASINO_PATHS = ['casino', 'games', 'originals', 'slots', 'limbo', 'mines', 'casino/home'];

// Generate all rule IDs so we can clean them up
function generateRuleIds() {
  const ids = [];
  let id = 1;
  for (let d = 0; d < ALL_DOMAINS.length; d++) {
    for (let p = 0; p < CASINO_PATHS.length; p++) {
      ids.push(id++);
    }
  }
  return ids;
}

// Register declarativeNetRequest rules
async function registerRules() {
  const allRuleIds = generateRuleIds();

  // First, remove any old rules
  try {
    const existing = await chrome.declarativeNetRequest.getDynamicRules();
    const existingIds = existing.map(r => r.id);
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: existingIds
    });
  } catch (e) {
    console.error('Failed to remove old rules:', e);
  }

  // Build new rules
  const rules = [];
  let id = 1;
  for (const domain of ALL_DOMAINS) {
    for (const path of CASINO_PATHS) {
      rules.push({
        id: id++,
        priority: 1,
        action: {
          type: 'redirect',
          redirect: { url: `https://${domain}/sports/` }
        },
        condition: {
          urlFilter: `*://*.${domain}/${path}*`,
          resourceTypes: ['main_frame']
        }
      });
    }
  }

  // Add new rules
  try {
    await chrome.declarativeNetRequest.updateDynamicRules({
      addRules: rules,
      removeRuleIds: []
    });
  } catch (e) {
    console.error('Failed to add rules:', e);
  }
}

// Register on install/update
chrome.runtime.onInstalled.addListener(registerRules);
chrome.runtime.onStartup.addListener(registerRules);

// Handle messages from content script - redirect to SAME domain's sports
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'redirectToSports') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        const url = new URL(tabs[0].url);
        const domain = url.hostname;
        chrome.tabs.update(tabs[0].id, { url: `https://${domain}/sports/` });
      }
    });
    sendResponse({ status: 'redirected' });
  }
  return true;
});

// webNavigation listener - redirect casino URLs to same domain sports
chrome.webNavigation.onBeforeNavigate.addListener((details) => {
  const url = details.url.toLowerCase();
  if (CASINO_PATHS.some(p => url.includes('/' + p))) {
    let domain = 'stake.com';
    for (const d of ALL_DOMAINS) {
      if (url.includes(d)) { domain = d; break; }
    }
    chrome.tabs.update(details.tabId, { url: `https://${domain}/sports/` });
  }
}, {
  url: ALL_DOMAINS.map(d => ({ hostSuffix: d }))
});
