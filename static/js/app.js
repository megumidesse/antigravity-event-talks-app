// Global state
let releasesData = [];
let selectedIds = new Set();
let currentFilterType = 'all';
let searchQuery = '';

// DOM Elements
const refreshBtn = document.getElementById('refresh-btn');
const refreshIcon = document.getElementById('refresh-icon');
const searchInput = document.getElementById('search-input');
const typeFilters = document.getElementById('type-filters');
const loader = document.getElementById('loader');
const errorCard = document.getElementById('error-card');
const errorMessage = document.getElementById('error-message');
const retryBtn = document.getElementById('retry-btn');
const emptyState = document.getElementById('empty-state');
const releasesFeed = document.getElementById('releases-feed');
const multiTweetBar = document.getElementById('multi-tweet-bar');
const selectedCountEl = document.getElementById('selected-count');
const clearSelectionBtn = document.getElementById('clear-selection-btn');
const tweetSelectedBtn = document.getElementById('tweet-selected-btn');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    fetchReleases();
    setupEventListeners();
});

// Event Listeners setup
function setupEventListeners() {
    refreshBtn.addEventListener('click', fetchReleases);
    retryBtn.addEventListener('click', fetchReleases);
    
    // Search input handler with debounce
    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchQuery = e.target.value.toLowerCase().trim();
        searchTimeout = setTimeout(filterAndRender, 300);
    });
    
    // Filter chips click handler
    typeFilters.addEventListener('click', (e) => {
        const chip = e.target.closest('.chip');
        if (!chip) return;
        
        // Update active class
        typeFilters.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        
        currentFilterType = chip.dataset.type;
        filterAndRender();
    });
    
    // Clear selections
    clearSelectionBtn.addEventListener('click', clearAllSelections);
    
    // Tweet selected items
    tweetSelectedBtn.addEventListener('click', tweetSelectedItems);
}

// Fetch releases from API
async function fetchReleases() {
    // Show loading state, hide other states
    loader.classList.remove('hidden');
    releasesFeed.classList.add('hidden');
    errorCard.classList.add('hidden');
    emptyState.classList.add('hidden');
    refreshIcon.classList.add('spinning');
    refreshBtn.disabled = true;
    
    try {
        const response = await fetch('/api/releases');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
            releasesData = data.releases;
            clearAllSelections();
            filterAndRender();
        } else {
            throw new Error(data.error || '不明なエラーが発生しました');
        }
    } catch (err) {
        console.error('Fetch error:', err);
        errorMessage.textContent = err.message || 'サーバーとの通信中にエラーが発生しました。';
        errorCard.classList.remove('hidden');
        loader.classList.add('hidden');
    } finally {
        refreshIcon.classList.remove('spinning');
        refreshBtn.disabled = false;
    }
}

// Filter and render items based on current states
function filterAndRender() {
    let filtered = releasesData;
    
    // Apply type filter
    if (currentFilterType !== 'all') {
        filtered = filtered.filter(item => item.type.toLowerCase() === currentFilterType.toLowerCase());
    }
    
    // Apply search query
    if (searchQuery) {
        filtered = filtered.filter(item => {
            return item.content_text.toLowerCase().includes(searchQuery) ||
                   item.type.toLowerCase().includes(searchQuery) ||
                   item.date.toLowerCase().includes(searchQuery);
        });
    }
    
    // Hide loader
    loader.classList.add('hidden');
    
    // Handle empty state
    if (filtered.length === 0) {
        emptyState.classList.remove('hidden');
        releasesFeed.classList.add('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    releasesFeed.classList.remove('hidden');
    
    // Render the cards
    releasesFeed.innerHTML = '';
    filtered.forEach(item => {
        const card = createReleaseCard(item);
        releasesFeed.appendChild(card);
    });
}

// Create a release note card element
function createReleaseCard(item) {
    const card = document.createElement('article');
    card.className = 'release-card';
    card.dataset.id = item.id;
    
    const isChecked = selectedIds.has(item.id) ? 'checked' : '';
    const typeLower = item.type.toLowerCase();
    let badgeClass = 'general';
    
    if (typeLower.includes('feat')) badgeClass = 'feature';
    else if (typeLower.includes('chg') || typeLower.includes('change')) badgeClass = 'changed';
    else if (typeLower.includes('dep')) badgeClass = 'deprecated';
    else if (typeLower.includes('fix')) badgeClass = 'fixed';
    else if (typeLower.includes('issue')) badgeClass = 'issue';
    
    card.innerHTML = `
        <div class="checkbox-container">
            <label class="custom-checkbox">
                <input type="checkbox" data-id="${item.id}" ${isChecked} onchange="handleCheckboxChange(this)">
                <span class="checkmark"></span>
            </label>
        </div>
        <div class="card-body">
            <div class="card-header">
                <div class="badge-and-date">
                    <span class="badge ${badgeClass}">${item.type}</span>
                    <span class="release-date">${item.date}</span>
                </div>
            </div>
            <div class="card-content">
                ${item.content_html}
            </div>
            <div class="card-actions">
                <button class="btn-tweet-sm" onclick="tweetSingleItem('${item.id}')">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                    <span>ツイート</span>
                </button>
            </div>
        </div>
    `;
    
    return card;
}

// Checkbox state change handler
window.handleCheckboxChange = function(checkbox) {
    const id = checkbox.dataset.id;
    if (checkbox.checked) {
        selectedIds.add(id);
    } else {
        selectedIds.delete(id);
    }
    updateFloatingBar();
};

// Update the bottom floating bar visibility and count
function updateFloatingBar() {
    const count = selectedIds.size;
    if (count > 0) {
        selectedCountEl.textContent = `${count} 件の項目を選択中`;
        multiTweetBar.classList.remove('hidden');
    } else {
        multiTweetBar.classList.add('hidden');
    }
}

// Clear all selected checkboxes
function clearAllSelections() {
    selectedIds.clear();
    // Uncheck all rendered checkboxes
    document.querySelectorAll('.custom-checkbox input').forEach(cb => {
        cb.checked = false;
    });
    updateFloatingBar();
}

// Tweet a single release note
window.tweetSingleItem = function(id) {
    const release = releasesData.find(r => r.id === id);
    if (!release) return;
    
    const header = `📢 BigQuery Update (${release.date})\n【${release.type}】\n`;
    const body = release.content_text;
    const hashtags = `\n\n#BigQuery #GoogleCloud`;
    const url = release.link || 'https://cloud.google.com/bigquery/docs/release-notes';
    
    // Safely fit within X 280-char limit
    // Allow approx 150 chars for the main content body
    let truncatedBody = body;
    if (body.length > 150) {
        truncatedBody = body.substring(0, 147) + '...';
    }
    
    const tweetText = `${header}${truncatedBody}${hashtags}`;
    const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(url)}`;
    window.open(intentUrl, '_blank');
};

// Tweet selected multiple release notes
function tweetSelectedItems() {
    if (selectedIds.size === 0) return;
    
    const selectedReleases = releasesData.filter(r => selectedIds.has(r.id));
    
    const header = `📢 BigQuery Updates Summary\n`;
    const hashtags = `\n#BigQuery #GoogleCloud`;
    const url = 'https://cloud.google.com/bigquery/docs/release-notes';
    
    // Create summarized list
    let listContent = "";
    selectedReleases.forEach(rel => {
        // Find clean title and short text
        let cleanText = rel.content_text;
        if (cleanText.length > 50) {
            cleanText = cleanText.substring(0, 47) + '...';
        }
        listContent += `• [${rel.date}] 【${rel.type}】 ${cleanText}\n`;
    });
    
    let tweetText = `${header}${listContent}${hashtags}`;
    
    // Check if the total text is too long (X Web Intent allows up to ~500 chars but tweets are capped at 280)
    // If it's too long, we make it even tighter.
    if (tweetText.length > 250) {
        listContent = "";
        selectedReleases.forEach(rel => {
            let cleanText = rel.content_text;
            if (cleanText.length > 30) {
                cleanText = cleanText.substring(0, 27) + '...';
            }
            listContent += `• [${rel.date.split(',')[0]}] ${cleanText}\n`; // Simplify date
        });
        tweetText = `${header}${listContent}${hashtags}`;
    }
    
    // Hard limit check
    if (tweetText.length > 250) {
        tweetText = tweetText.substring(0, 247) + '...';
        tweetText = `${tweetText}${hashtags}`;
    }
    
    const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(url)}`;
    window.open(intentUrl, '_blank');
}
