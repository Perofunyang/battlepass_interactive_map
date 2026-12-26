const currentLang = window.CURRENT_LANG || 'ko';
const langData = I18N[currentLang] || I18N.ko;
const registry = window.SEASON_REGISTRY;
const ASSET_VERSION = registry?.assetVersion || '2.0';
const ALWAYS_ACTIVE_KEYS = new Set(['transit', 'temporary']);

let map = null;
let currentSeasonId = registry.defaultSeason;
let currentSeasonConfig = null;
let currentMapId = 'factory';
let currentImageOverlay = null;
let CATEGORIES = {};
let layerGroups = {};
let activeFilters = new Set();
let categoryCounts = {};

// 공통 카테고리 (전 시즌 자동 병합)
function getCommonCategories() {
    return {
        transit: {
            name: "Transit",
            icon: "./assets/icons/common/transit.webp",
            image: "./assets/category/common/transit.webp",
            desc: langData.commonCategoryDesc?.transit || ""
        },
        temporary: {
            name: "Temporary",
            icon: "./assets/icons/common/temporary.png",
            image: "",
            desc: langData.commonCategoryDesc?.temporary || ""
        }
    };
}

function getSeasonLabel(seasonId) {
    const labelObj = registry.labels?.[seasonId];
    if (!labelObj) return seasonId.toUpperCase();
    return labelObj[currentLang] || labelObj.en || labelObj.ko || seasonId.toUpperCase();
}

function getSeasonFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const seasonParam = params.get('season');
    if (seasonParam && registry.order.includes(seasonParam)) {
        return seasonParam;
    }
    return registry.defaultSeason;
}

function getRequestedMapFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get('map');
}

// 기본 시즌/기본 맵일 때는 쿼리 파라미터를 생략해 깔끔한 URL 유지 (SEO 중복 방지)
function buildQueryString(seasonId, mapId) {
    const params = new URLSearchParams();
    if (seasonId !== registry.defaultSeason) {
        params.set('season', seasonId);
    }
    const seasonCfg = window.SEASON_CONFIGS?.[seasonId];
    const seasonDefaultMap = seasonCfg?.defaultMap || 'factory';
    if (mapId && mapId !== seasonDefaultMap) {
        params.set('map', mapId);
    }
    const qs = params.toString();
    return qs ? `?${qs}` : '';
}

function syncUrlAndLangButton() {
    const qs = buildQueryString(currentSeasonId, currentMapId);
    const langBtn = document.getElementById('lang-switch-btn');
    if (langBtn) {
        langBtn.href = `${langData.langBtnTarget}${qs}`;
    }
    try {
        window.history.replaceState(null, '', `${window.location.pathname}${qs}`);
    } catch (_) {
        // file:/// 환경 등 replaceState 미지원 시 무시
    }
}

function getMapConfig(mapId) {
    const base = window.BASE_MAPS?.[mapId];
    const seasonMap = currentSeasonConfig?.maps?.[mapId];
    if (!base || !seasonMap) return null;
    return {
        ...base,
        ...(seasonMap.mapOverride || {}),
        spawns: seasonMap.spawns || null
    };
}

function isCategoryEnabledOnMap(catKey, mapConfig) {
    if (ALWAYS_ACTIVE_KEYS.has(catKey)) return true;
    const spawns = mapConfig?.spawns;
    // spawns 규칙이 아예 없는 시즌/맵은 모든 시즌 카테고리 활성화
    if (!spawns || Object.keys(spawns).length === 0) return true;
    return Object.prototype.hasOwnProperty.call(spawns, catKey);
}

function setupStaticUI() {
    document.getElementById('ui-title').innerText = langData.title;
    document.getElementById('ui-subtitle').innerText = langData.subtitle;
    document.getElementById('ui-categories-header').innerText = langData.categoriesHeader;

    const copyrightEl = document.getElementById('ui-copyright');
    if (copyrightEl) copyrightEl.innerHTML = langData.copyright;

    const langBtn = document.getElementById('lang-switch-btn');
    if (langBtn) langBtn.innerText = langData.langBtnText;

    const seasonSelect = document.getElementById('season-select');
    if (seasonSelect) {
        seasonSelect.innerHTML = '';
        registry.order.forEach(sId => {
            const option = document.createElement('option');
            option.value = sId;
            option.innerText = getSeasonLabel(sId);
            seasonSelect.appendChild(option);
        });
    }
}

function renderMapSelectOptions() {
    const select = document.getElementById('map-select');
    if (!select || !currentSeasonConfig?.maps) return;

    select.innerHTML = '';
    const seasonMaps = currentSeasonConfig.maps;
    const orderedKeys = Object.keys(langData.mapNames).filter(k => seasonMaps[k]);
    Object.keys(seasonMaps).forEach(k => {
        if (!orderedKeys.includes(k)) orderedKeys.push(k);
    });

    orderedKeys.forEach(key => {
        const option = document.createElement('option');
        option.value = key;
        option.innerText = langData.mapNames[key] || window.BASE_MAPS?.[key]?.name || key;
        select.appendChild(option);
    });
}

function renderArchiveBanner() {
    const banner = document.getElementById('archive-banner');
    if (!banner) return;

    if (currentSeasonConfig?.isArchive) {
        const noticeText = langData.archiveNotice(getSeasonLabel(currentSeasonId));
        banner.innerHTML = `
            <span>${noticeText}</span>
            <button type="button" onclick="switchSeason('${registry.defaultSeason}')">${langData.goLatestBtn}</button>
        `;
        banner.style.display = 'flex';
    } else {
        banner.style.display = 'none';
        banner.innerHTML = '';
    }
}

function initMap() {
    setupStaticUI();

    map = L.map('map', {
        crs: L.CRS.Simple,
        minZoom: -5,
        maxZoom: 3,
        zoomSnap: 0.1,
        attributionControl: false,
        zoomControl: false
    });

    L.control.zoom({ position: 'bottomleft' }).addTo(map);

    setupCoordinateTracker();
    setupModalEvents();
    setupTemporaryMarkerEvents();

    const initialSeason = getSeasonFromUrl();
    const initialMap = getRequestedMapFromUrl();
    loadSeason(initialSeason, initialMap, false);
}

// 시즌 설정 파일(js/seasons/<seasonId>.js) 동적 로드
function loadSeason(seasonId, preferredMapId = null, sendAnalytics = true) {
    const prevSeasonId = currentSeasonId;
    if (!registry.order.includes(seasonId)) {
        seasonId = registry.defaultSeason;
    }

    const seasonSelect = document.getElementById('season-select');
    if (seasonSelect) seasonSelect.value = seasonId;

    const finalize = () => {
        const cfg = window.SEASON_CONFIGS?.[seasonId];
        if (!cfg) {
            console.error(`[오류] 시즌 설정(${seasonId})을 찾을 수 없습니다.`);
            return;
        }
        applySeason(cfg, preferredMapId);
        if (sendAnalytics && typeof gtag === 'function') {
            gtag('event', 'select_season', {
                'season_id': seasonId,
                'previous_season_id': prevSeasonId
            });
        }
    };

    if (window.SEASON_CONFIGS?.[seasonId]) {
        finalize();
        return;
    }

    currentSeasonId = seasonId;
    const reqSeasonId = seasonId;
    const script = document.createElement('script');
    script.src = `./js/seasons/${seasonId}.js?v=${ASSET_VERSION}`;

    script.onload = () => {
        if (currentSeasonId !== reqSeasonId) return;
        finalize();
    };
    script.onerror = () => {
        console.error(`[오류] ./js/seasons/${seasonId}.js 로드 실패`);
    };

    document.body.appendChild(script);
}

function applySeason(seasonConfig, preferredMapId = null) {
    // 1. 이전 시즌 레이어 완전 제거
    destroyAllLayerGroups();

    // 2. 새 시즌 상태 적용
    currentSeasonId = seasonConfig.id;
    currentSeasonConfig = seasonConfig;

    // 3. 시즌 카테고리 + 공통 카테고리 병합
    CATEGORIES = {};
    Object.entries(seasonConfig.categories || {}).forEach(([key, cat]) => {
        CATEGORIES[key] = {
            name: cat.name,
            icon: cat.icon,
            image: cat.image || '',
            desc: (cat.desc && typeof cat.desc === 'object')
                ? (cat.desc[currentLang] || cat.desc.ko || cat.desc.en || '')
                : (cat.desc || '')
        };
    });
    const commonCats = getCommonCategories();
    Object.keys(commonCats).forEach(key => {
        CATEGORIES[key] = commonCats[key];
    });

    // 4. 새 시즌 기준으로 레이어 그룹과 필터 상태 초기화
    layerGroups = {};
    activeFilters = new Set(Object.keys(CATEGORIES));
    categoryCounts = {};
    Object.keys(CATEGORIES).forEach(catKey => {
        layerGroups[catKey] = L.layerGroup();
        categoryCounts[catKey] = 0;
    });

    // 5. 드롭다운 & 아카이브 배너 갱신
    renderMapSelectOptions();
    renderArchiveBanner();

    // 6. 대상 맵 결정 (새 시즌에 없는 맵이면 기본 맵으로 폴백)
    const availableMaps = Object.keys(seasonConfig.maps || {});
    const targetMapId = (preferredMapId && seasonConfig.maps?.[preferredMapId])
        ? preferredMapId
        : (seasonConfig.defaultMap && seasonConfig.maps?.[seasonConfig.defaultMap]
            ? seasonConfig.defaultMap
            : availableMaps[0]);

    const mapSelect = document.getElementById('map-select');
    if (mapSelect && targetMapId) mapSelect.value = targetMapId;

    if (targetMapId) {
        loadMap(targetMapId);
    }
}

function switchSeason(seasonId) {
    if (seasonId === currentSeasonId) return;
    loadSeason(seasonId, currentMapId, true);
}

function destroyAllLayerGroups() {
    Object.keys(layerGroups).forEach(catKey => {
        const lg = layerGroups[catKey];
        if (lg) {
            lg.clearLayers();
            if (map && map.hasLayer(lg)) {
                map.removeLayer(lg);
            }
        }
    });
    layerGroups = {};
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebar-toggle-btn');
    sidebar.classList.toggle('collapsed');

    toggleBtn.innerText = sidebar.classList.contains('collapsed') ? '▶' : '◀';

    setTimeout(() => {
        if (map) map.invalidateSize();
    }, 310);
}

function setupCoordinateTracker() {
    const coordDiv = document.getElementById('coord-overlay');
    coordDiv.innerText = langData.coordText(0, 0);

    map.on('mousemove', function (e) {
        const y = Math.round(e.latlng.lat);
        const x = Math.round(e.latlng.lng);
        coordDiv.innerText = langData.coordText(y, x);
    });

    map.on('click', function (e) {
        const y = Math.round(e.latlng.lat);
        const x = Math.round(e.latlng.lng);
        const coordString = `[${y}, ${x}],`;

        navigator.clipboard.writeText(coordString).then(() => {
            coordDiv.innerText = langData.copiedText(coordString);
            setTimeout(() => {
                coordDiv.innerText = langData.coordText(y, x);
            }, 1500);
        });
    });
}

function setupTemporaryMarkerEvents() {
    map.on('contextmenu', function (e) {
        if (e.originalEvent) {
            e.originalEvent.preventDefault();
        }
        addTemporaryMarker([e.latlng.lat, e.latlng.lng]);
    });
}

function addTemporaryMarker(coords) {
    const catInfo = CATEGORIES['temporary'];
    const iconSrc = catInfo ? catInfo.icon : './assets/icons/common/temporary.png';

    const customIcon = L.divIcon({
        html: `<img src="${iconSrc}" class="map-marker-img" onError="this.onerror=null; this.src='https://via.placeholder.com/20?text=📍';" />`,
        className: 'custom-map-icon',
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });

    const marker = L.marker(coords, { icon: customIcon });

    const tooltipText = langData.tempMarkerTooltip || 'Temporary Marker (Click to remove)';
    marker.bindTooltip(tooltipText, {
        className: 'transit-tooltip',
        direction: 'top',
        offset: [0, -15]
    });

    const removeHandler = function (evt) {
        if (evt.originalEvent) {
            evt.originalEvent.stopPropagation();
            if (evt.type === 'contextmenu') {
                evt.originalEvent.preventDefault();
            }
        }

        if (layerGroups['temporary']) {
            layerGroups['temporary'].removeLayer(marker);
        }

        if (categoryCounts['temporary'] > 0) {
            categoryCounts['temporary']--;
            renderFilterUI();
        }
    };

    marker.on('click contextmenu', removeHandler);

    if (!layerGroups['temporary']) {
        layerGroups['temporary'] = L.layerGroup();
    }
    layerGroups['temporary'].addLayer(marker);

    if (activeFilters.has('temporary') && !map.hasLayer(layerGroups['temporary'])) {
        map.addLayer(layerGroups['temporary']);
    }

    categoryCounts['temporary'] = (categoryCounts['temporary'] || 0) + 1;
    renderFilterUI();

    if (typeof gtag === 'function') {
        gtag('event', 'add_temporary_marker', {
            'season_id': currentSeasonId,
            'map_id': currentMapId
        });
    }
}

function openDetailModal(data) {
    const modalBody = document.getElementById('modal-body');

    let imgList = [];
    if (Array.isArray(data.detailImg)) {
        imgList = data.detailImg;
    } else if (data.detailImg) {
        imgList = [data.detailImg];
    }

    const imgsHTML = imgList.map(src => `<img src="${src}" alt="detail screenshot" />`).join('');
    const hasText = data.detailTitle || (langData.showDetailDesc && data.detailDesc);

    modalBody.innerHTML = `
        <div class="modal-detail">
            ${hasText ? `
                <div class="modal-text-section">
                    ${data.detailTitle ? `<h3>${data.detailTitle}</h3>` : ''}
                    ${(langData.showDetailDesc && data.detailDesc) ? `<p>${data.detailDesc}</p>` : ''}
                </div>
            ` : ''}
            ${imgsHTML ? `
                <div class="modal-images-section">
                    ${imgsHTML}
                </div>
            ` : ''}
        </div>
    `;
    document.getElementById('detail-modal').style.display = 'flex';

    // 기존 GA4 연속성 유지: marker_title 포맷 변경 금지, season_id만 추가
    if (typeof gtag === 'function') {
        const mapName = getMapConfig(currentMapId)?.name || currentMapId;
        const formattedTitle = `[${mapName}] ${data.detailTitle || data.id || 'unknown'}`;

        gtag('event', 'click_marker_detail', {
            'season_id': currentSeasonId,
            'map_id': currentMapId,
            'category': data.category,
            'marker_id': data.id || 'unknown',
            'marker_title': formattedTitle
        });
    }
}

function closeDetailModal() {
    document.getElementById('detail-modal').style.display = 'none';
}

function setupModalEvents() {
    document.getElementById('detail-modal').addEventListener('click', (e) => {
        if (e.target.id === 'detail-modal') closeDetailModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeDetailModal();
    });
}

function loadMap(mapId) {
    const mapConfig = getMapConfig(mapId);
    if (!mapConfig) return;

    currentMapId = mapId;
    syncUrlAndLangButton();

    map.setMaxBounds(null);
    if (currentImageOverlay) map.removeLayer(currentImageOverlay);

    clearAllMarkers();

    const bounds = [[0, 0], [mapConfig.height, mapConfig.width]];
    currentImageOverlay = L.imageOverlay(mapConfig.imageUrl, bounds).addTo(map);

    map.fitBounds(bounds, { animate: false });

    const padY = mapConfig.height * 0.6;
    const padX = mapConfig.width * 0.6;
    map.setMaxBounds([
        [-padY, -padX],
        [mapConfig.height + padY, mapConfig.width + padX]
    ]);

    updateMapSpawnInfo();

    const cached = window.MAP_DATA?.[currentSeasonId]?.[mapId];
    if (cached) {
        renderMarkers(cached);
        return;
    }

    const reqSeasonId = currentSeasonId;
    const reqMapId = mapId;
    const script = document.createElement('script');
    script.src = `./data/${reqSeasonId}/${reqMapId}.js?v=${ASSET_VERSION}`;

    script.onload = () => {
        const loaded = window.MAP_DATA?.[reqSeasonId]?.[reqMapId] || [];
        if (currentSeasonId !== reqSeasonId || currentMapId !== reqMapId) return;
        renderMarkers(loaded);
    };

    script.onerror = () => {
        window.MAP_DATA = window.MAP_DATA || {};
        window.MAP_DATA[reqSeasonId] = window.MAP_DATA[reqSeasonId] || {};
        window.MAP_DATA[reqSeasonId][reqMapId] = [];
        if (currentSeasonId !== reqSeasonId || currentMapId !== reqMapId) return;
        renderMarkers([]);
    };

    document.body.appendChild(script);
}

function switchMap(mapId) {
    loadMap(mapId);

    if (typeof gtag === 'function') {
        gtag('event', 'select_map', {
            'season_id': currentSeasonId,
            'map_id': mapId,
            'map_name': getMapConfig(mapId)?.name || mapId
        });
    }
}

function updateMapSpawnInfo() {
    const mapConfig = getMapConfig(currentMapId);
    const spawns = mapConfig?.spawns;
    const summaryBox = document.getElementById('map-spawn-summary');

    if (!summaryBox) return;

    if (!spawns || Object.keys(spawns).length === 0) {
        summaryBox.style.display = 'none';
        summaryBox.innerHTML = '';
        renderFilterUI();
        return;
    }

    let html = `<div class="summary-title"><span>${langData.raidSpawnsTitle}</span></div><ul>`;
    Object.entries(spawns).forEach(([catKey, count]) => {
        const catInfo = CATEGORIES[catKey];
        if (catInfo) {
            if (count > 0) {
                const spawnLabel = count > 1 ? 'Spawns' : 'Spawn';
                html += `<li><img src="${catInfo.icon}" onError="this.style.display='none';" /> ${catInfo.name}: <strong style="color: #e5b35c; margin-left: 4px;">${count} ${spawnLabel}</strong></li>`;
            } else {
                html += `<li><img src="${catInfo.icon}" onError="this.style.display='none';" /> ${catInfo.name}</li>`;
            }
        }
    });
    html += `</ul>`;
    summaryBox.innerHTML = html;
    summaryBox.style.display = 'block';

    renderFilterUI();
}

function renderMarkers(markersData) {
    const mapConfig = getMapConfig(currentMapId);
    if (!mapConfig) return;

    clearAllMarkers();

    categoryCounts = {};
    Object.keys(CATEGORIES).forEach(catKey => {
        categoryCounts[catKey] = 0;
    });
    markersData.forEach(data => {
        if (categoryCounts[data.category] !== undefined) {
            categoryCounts[data.category]++;
        }
    });

    renderFilterUI();

    markersData.forEach(data => {
        const catInfo = CATEGORIES[data.category];
        const iconSrc = catInfo ? catInfo.icon : '';

        const customIcon = L.divIcon({
            html: `<img src="${iconSrc}" class="map-marker-img" onError="this.onerror=null; this.src='https://via.placeholder.com/20?text=📍';" />`,
            className: 'custom-map-icon',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });

        const marker = L.marker(data.coords, { icon: customIcon });

        if (data.category === 'transit') {
            const transitText = data.title || data.detailTitle || 'Transit';
            marker.bindTooltip(transitText, {
                className: 'transit-tooltip',
                direction: 'top',
                offset: [0, -15],
                opacity: 1
            });
        } else {
            if (data.previewImg) {
                const tooltipHTML = `<div class="hover-photo-frame"><img src="${data.previewImg}" alt="preview" /></div>`;

                marker.bindTooltip(tooltipHTML, {
                    className: 'custom-tooltip-photo',
                    direction: 'top',
                    offset: [0, -15],
                    opacity: 1
                });

                marker.on('tooltipopen', (e) => {
                    const tooltipEl = e.tooltip ? e.tooltip._container : null;
                    const container = document.getElementById('map-container');

                    if (tooltipEl && container) {
                        tooltipEl.style.marginLeft = '0px';
                        tooltipEl.style.marginTop = '0px';

                        const tRect = tooltipEl.getBoundingClientRect();
                        const cRect = container.getBoundingClientRect();

                        let shiftX = 0;
                        let shiftY = 0;

                        if (tRect.right > cRect.right - 10) {
                            shiftX = cRect.right - 10 - tRect.right;
                        }
                        if (tRect.left < cRect.left + 10) {
                            shiftX = cRect.left + 10 - tRect.left;
                        }
                        if (tRect.bottom > cRect.bottom - 10) {
                            shiftY = cRect.bottom - 10 - tRect.bottom;
                        }
                        if (tRect.top < cRect.top + 10) {
                            shiftY = cRect.top + 10 - tRect.top;
                        }

                        if (shiftX !== 0) tooltipEl.style.marginLeft = `${shiftX}px`;
                        if (shiftY !== 0) tooltipEl.style.marginTop = `${shiftY}px`;
                    }

                    // 기존 GA4 연속성 유지: marker_title 포맷 변경 금지, season_id만 추가
                    if (typeof gtag === 'function') {
                        const mapName = getMapConfig(currentMapId)?.name || currentMapId;
                        const formattedTitle = `[${mapName}] ${data.detailTitle || data.id || 'unknown'}`;

                        gtag('event', 'hover_marker_preview', {
                            'season_id': currentSeasonId,
                            'map_id': currentMapId,
                            'category': data.category,
                            'marker_id': data.id || 'unknown',
                            'marker_title': formattedTitle
                        });
                    }
                });
            }

            const hasClickDetail = langData.showDetailDesc
                ? (data.detailImg || data.detailTitle || data.detailDesc)
                : (data.detailImg || data.detailTitle);

            if (hasClickDetail) {
                marker.on('click', () => {
                    openDetailModal(data);
                });
            }
        }

        if (layerGroups[data.category]) {
            layerGroups[data.category].addLayer(marker);
        }
    });

    Object.keys(CATEGORIES).forEach(catKey => {
        if (isCategoryEnabledOnMap(catKey, mapConfig) && activeFilters.has(catKey)) {
            layerGroups[catKey].addTo(map);
        }
    });
}

function clearAllMarkers() {
    Object.keys(CATEGORIES).forEach(catKey => {
        if (layerGroups[catKey]) {
            layerGroups[catKey].clearLayers();
            if (map && map.hasLayer(layerGroups[catKey])) {
                map.removeLayer(layerGroups[catKey]);
            }
        } else {
            layerGroups[catKey] = L.layerGroup();
        }
    });
}

function renderFilterUI() {
    const container = document.getElementById('category-filters');
    container.innerHTML = '';

    const previewBox = document.getElementById('global-category-preview');
    const previewImg = document.getElementById('global-preview-img');
    const previewDesc = document.getElementById('global-preview-desc');

    const mapConfig = getMapConfig(currentMapId);
    const spawns = mapConfig?.spawns;
    const hasSpawnRules = spawns && Object.keys(spawns).length > 0;

    Object.entries(CATEGORIES).forEach(([key, cat]) => {
        const isAlwaysActiveCategory = ALWAYS_ACTIVE_KEYS.has(key);
        const shouldBeEnabled = isCategoryEnabledOnMap(key, mapConfig);

        let spawnBadge = "";
        if (!isAlwaysActiveCategory && hasSpawnRules) {
            if (Object.prototype.hasOwnProperty.call(spawns, key)) {
                const count = spawns[key];
                if (count > 0) {
                    const spawnLabel = count > 1 ? 'Spawns' : 'Spawn';
                    spawnBadge = `<span class="category-spawn-badge" style="color: #e5b35c; font-size: 0.8rem; margin-left: auto; font-weight: bold;">[${count} ${spawnLabel}]</span>`;
                } else {
                    spawnBadge = `<span class="category-spawn-badge" style="color: #e5b35c; font-size: 0.8rem; margin-left: auto; font-weight: bold;">[Spawn]</span>`;
                }
            } else {
                spawnBadge = `<span class="category-spawn-badge" style="color: #666; font-size: 0.8rem; margin-left: auto;">[No Spawn]</span>`;
            }
        }

        const isActive = activeFilters.has(key);
        const markerCount = categoryCounts[key] || 0;
        const displayName = `${cat.name} (${markerCount})`;

        const item = document.createElement('label');
        item.className = `category-item ${shouldBeEnabled ? (isActive ? '' : 'inactive') : 'disabled-category'}`;

        item.innerHTML = `
            <input type="checkbox" value="${key}" ${isActive ? 'checked' : ''} ${shouldBeEnabled ? '' : 'disabled'} onchange="toggleCategory('${key}', this.checked, this.parentElement)">
            <span class="category-name" style="width: 100%;">
                <img src="${cat.icon}" class="filter-icon-img" onError="this.style.display='none';" />
                <span class="category-text">${displayName}</span>
                ${spawnBadge}
            </span>
        `;

        item.addEventListener('mouseenter', () => {
            const rect = item.getBoundingClientRect();
            if (cat.image) {
                previewImg.style.display = 'block';
                previewImg.src = cat.image;
                previewImg.onerror = () => {
                    previewImg.style.display = 'none';
                };
            } else {
                previewImg.style.display = 'none';
                previewImg.removeAttribute('src');
            }

            if (previewDesc) {
                previewDesc.innerText = cat.desc || '';
                previewDesc.style.display = cat.desc ? 'block' : 'none';
            }

            if (cat.image || cat.desc) {
                previewBox.style.top = `${rect.top}px`;
                previewBox.style.left = `${rect.right + 10}px`;
                previewBox.style.display = 'block';
            }
        });

        item.addEventListener('mouseleave', () => {
            previewBox.style.display = 'none';
        });

        container.appendChild(item);
    });
}

function toggleCategory(categoryKey, isChecked, labelElement) {
    const mapConfig = getMapConfig(currentMapId);
    const shouldBeEnabled = isCategoryEnabledOnMap(categoryKey, mapConfig);

    if (isChecked) {
        activeFilters.add(categoryKey);
        if (shouldBeEnabled && layerGroups[categoryKey]) map.addLayer(layerGroups[categoryKey]);
        if (labelElement) labelElement.classList.remove('inactive');
    } else {
        activeFilters.delete(categoryKey);
        if (layerGroups[categoryKey]) map.removeLayer(layerGroups[categoryKey]);
        if (labelElement) labelElement.classList.add('inactive');
    }

    if (typeof gtag === 'function') {
        gtag('event', 'filter_category', {
            'season_id': currentSeasonId,
            'category': categoryKey,
            'state': isChecked ? 'on' : 'off'
        });
    }
}

window.onload = initMap;