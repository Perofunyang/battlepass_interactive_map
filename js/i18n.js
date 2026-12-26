const I18N = {
    ko: {
        title: "배틀 패스 문서 인터랙티브 맵",
        subtitle: "Battle Pass Documentation Map",
        langBtnText: "🌐 EN",
        langBtnTarget: "./en.html",
        categoriesHeader: "문서 종류 / Categories",
        raidSpawnsTitle: "🎲 스폰 정보 (Raid Spawns)",
        archiveNotice: (label) => `⚠️ 이전 시즌(${label}) 데이터를 보고 있습니다.`,
        goLatestBtn: "최신 시즌으로 이동",
        tempMarkerTooltip: "임시 마커 (클릭 시 삭제)",
        coordText: (y, x) => `Y: ${y}, X: ${x} (클릭시 복사)`,
        copiedText: (coord) => `복사됨! -> ${coord}`,
        showDetailDesc: true,
        wipNotice: "🚧 시즌 데이터 업데이트 중입니다.<br>누락된 위치는 순차적으로 추가됩니다.",
        sharedSpawnNotice: (names) => `※ 공유 스폰 위치 (함께 스폰: ${names})`,
        mapNames: {
            customs: "Customs (세관)",
            end_of_the_line: "End of the Line (엔드 오브 더 라인)",
            ground_zero: "Ground Zero (그라운드 제로)",
            factory: "Factory (공장)",
            icebreaker: "Icebreaker (쇄빙선)",
            interchange: "Interchange (인터체인지)",
            lab: "The Lab (연구실)",
            labyrinth: "The Labyrinth (미궁)",
            lighthouse: "Lighthouse (등대)",
            reserve: "Reserve (리저브)",
            shoreline: "Shoreline (해안선)",
            streets_of_tarkov: "Streets of Tarkov (스오타)",
            woods: "Woods (삼림)"
        },
        commonCategoryDesc: {
            transit: "트랜짓(Transit) 포인트",
            temporary: "임시 마커 (지도 우클릭으로 추가)"
        },
        copyright: "© 2026 EFT BP Map.<br>본 사이트는 팬 제작 지도이며, 게임 관련 자산의 모든 권리는 Battlestate Games에 있습니다."
    },
    en: {
        title: "Battle Pass Doc Map",
        subtitle: "Escape From Tarkov",
        langBtnText: "🌐 KO",
        langBtnTarget: "./index.html",
        categoriesHeader: "Categories",
        raidSpawnsTitle: "🎲 Raid Spawns",
        archiveNotice: (label) => `⚠️ Viewing past season (${label}).`,
        goLatestBtn: "Go to Latest",
        tempMarkerTooltip: "Temporary Marker (Click to remove)",
        coordText: (y, x) => `Y: ${y}, X: ${x} (Click to Copy)`,
        copiedText: (coord) => `Copied! -> ${coord}`,
        showDetailDesc: false,
        wipNotice: "🚧 Season data is a work in progress (WIP).<br>More locations are being added.",
        sharedSpawnNotice: (names) => `※ Shared spawn spot (Also spawns: ${names})`,
        mapNames: {
            customs: "Customs",
            end_of_the_line: "End of the Line",
            ground_zero: "Ground Zero",
            factory: "Factory",
            icebreaker: "Icebreaker",
            interchange: "Interchange",
            lab: "The Lab",
            labyrinth: "The Labyrinth",
            lighthouse: "Lighthouse",
            reserve: "Reserve",
            shoreline: "Shoreline",
            streets_of_tarkov: "Streets of Tarkov",
            woods: "Woods"
        },
        commonCategoryDesc: {
            transit: "Transit Point",
            temporary: "Temporary Marker (Right-click map)"
        },
        copyright: "© 2026 EFT BP Map.<br>Fan-made map. Game assets © Battlestate Games."
    }
};