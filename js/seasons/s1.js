window.SEASON_CONFIGS = window.SEASON_CONFIGS || {};
window.SEASON_CONFIGS.s1 = {
    id: 's1',
    isArchive: false,        // 시즌 2 오픈 후 true로 바꾸면 "이전 시즌" 안내 배너 자동 표시
    defaultMap: 'factory',
    // 맵별 스폰 규칙 (특정 시즌에 맵 이미지가 리워크되면 mapOverride 속성을 추가해 덮어쓰기 가능)
    maps: {
        customs: { spawns: { project: 7, financial: 7 } },
        factory: { spawns: { project: 5, blueprints: 5 } },
        ground_zero: { spawns: { medical: 7, user: 7 } },
        interchange: { spawns: { blueprints: 7, financial: 7 } },
        icebreaker: { spawns: { test: 7, pmc: 7 } },
        lab: { spawns: { user: 7, medical: 7 } },
        labyrinth: { spawns: { blueprints: 7, medical: 7 } },
        lighthouse: { spawns: { pmc: 7, technical: 7 } },
        reserve: { spawns: { pmc: 7, project: 7 } },
        shoreline: { spawns: { test: 7, technical: 7 } },
        streets_of_tarkov: { spawns: { financial: 7, user: 7 } },
        woods: { spawns: { test: 7, technical: 7 } }
    },
    // 시즌 1 전용 문서 카테고리 (공통 transit, temporary는 app.js가 자동 추가)
    categories: {
        technical: {
            name: "Technical",
            icon: "./assets/icons/s1/technical.webp",
            image: "./assets/category/s1/technical.webp",
            desc: {
                ko: "shoreline(쇼라)\n woods(우드)\n lighthouse(라하)",
                en: "Shoreline\n Woods\n Lighthouse"
            }
        },
        pmc: {
            name: "PMC",
            icon: "./assets/icons/s1/pmc.webp",
            image: "./assets/category/s1/pmc.webp",
            desc: {
                ko: "reserve(리저브)\n icebreaker(쇄빙선)\n lighthouse(라하)",
                en: "Reserve\n Icebreaker\n Lighthouse"
            }
        },
        project: {
            name: "Project",
            icon: "./assets/icons/s1/project.webp",
            image: "./assets/category/s1/project.webp",
            desc: {
                ko: "reserve(리저브)\n customs(세관)\n factory(공장)",
                en: "Reserve\n Customs\n Factory"
            }
        },
        blueprints: {
            name: "Blueprints",
            icon: "./assets/icons/s1/blueprints.webp",
            image: "./assets/category/s1/blueprints.webp",
            desc: {
                ko: "interchange(인터체인지)\n factory(공장)\n The Labyrinth(미궁)",
                en: "Interchange\n Factory\n The Labyrinth"
            }
        },
        test: {
            name: "Test",
            icon: "./assets/icons/s1/test.webp",
            image: "./assets/category/s1/test.webp",
            desc: {
                ko: "shoreline(쇼라)\n woods(우드)\n icebreaker(쇄빙선)",
                en: "Shoreline\n Woods\n Icebreaker"
            }
        },
        user: {
            name: "User",
            icon: "./assets/icons/s1/user.webp",
            image: "./assets/category/s1/user.webp",
            desc: {
                ko: "Streets of Tarkov(스오타)\n Ground Zero(그제)\n The Lab(랩)",
                en: "Streets of Tarkov\n Ground Zero\n The Lab"
            }
        },
        medical: {
            name: "Medical",
            icon: "./assets/icons/s1/medical.webp",
            image: "./assets/category/s1/medical.webp",
            desc: {
                ko: "The Labyrinth(미궁)\n Ground Zero(그제)\n The Lab(랩)",
                en: "The Labyrinth\n Ground Zero\n The Lab"
            }
        },
        financial: {
            name: "Financial",
            icon: "./assets/icons/s1/financial.webp",
            image: "./assets/category/s1/financial.webp",
            desc: {
                ko: "customs(세관)\n Streets of Tarkov(스오타)\n interchange(인터체인지)",
                en: "Customs\n Streets of Tarkov\n Interchange"
            }
        }
    }
};