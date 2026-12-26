window.SEASON_CONFIGS = window.SEASON_CONFIGS || {};
window.SEASON_CONFIGS.s2 = {
    id: 's2',
    isArchive: false,
    isWip: true,      // 완성 시 false로 변경
    defaultMap: 'factory',
    maps: {
        customs: { spawns: { project: 4, financial: 4 } },
        end_of_the_line: { spawns: { financial: 4, user: 4, technical: 4 } },
        factory: { spawns: { project: 4, blueprints: 4 } },
        ground_zero: { spawns: { medical: 4, user: 4 } },
        interchange: { spawns: { blueprints: 4, financial: 4 } },
        icebreaker: { spawns: { test: 4, pmc: 4 } },
        lab: { spawns: { user: 4, medical: 4 } },
        labyrinth: { spawns: { blueprints: 4, medical: 4 } },
        lighthouse: { spawns: { pmc: 4, technical: 4 } },
        reserve: { spawns: { pmc: 4, project: 4 } },
        shoreline: { spawns: { test: 4, technical: 4 } },
        streets_of_tarkov: { spawns: { financial: 4, user: 4 } },
        woods: { spawns: { test: 4, technical: 4 } }
    },
    categories: {
        technical: {
            name: "Technical",
            icon: "./assets/icons/s1/technical.webp",
            image: "./assets/category/s1/technical.webp",
            desc: {
                ko: "shoreline(쇼라)\n woods(우드)\n lighthouse(라하)\n End of the Line(엔드 오브 더 라인)",
                en: "Shoreline\n Woods\n Lighthouse\n End of the Line"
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
                ko: "Streets of Tarkov(스오타)\n Ground Zero(그제)\n The Lab(랩)\n End of the Line(엔드 오브 더 라인)",
                en: "Streets of Tarkov\n Ground Zero\n The Lab\n End of the Line"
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
                ko: "customs(세관)\n Streets of Tarkov(스오타)\n interchange(인터체인지)\n End of the Line(엔드 오브 더 라인)",
                en: "Customs\n Streets of Tarkov\n Interchange\n End of the Line"
            }
        }
    }
};