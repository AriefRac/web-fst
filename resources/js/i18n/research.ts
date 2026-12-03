import type { Language } from '@/hooks/use-language';
import type { ProgramStudiKey, ProgramStudiResearch } from '@/types/research';

const researchEnByKey: Record<
    ProgramStudiKey,
    {
        name: string;
        fullName: string;
        title: string;
        subtitle: string;
        description: string;
        journal: {
            description: string;
            frequency: string;
            publisher: string;
        };
        clusters: Record<
            string,
            { title: string; description: string; topics: string[] }
        >;
        publications: Record<number, string>;
        labs: Record<
            string,
            { name: string; description: string; focusAreas?: string[] }
        >;
    }
> = {
    informatika: {
        name: 'Informatics',
        fullName: 'Informatics Engineering Study Program',
        title: 'Informatics Research & Scientific Journals',
        subtitle:
            'Advancing innovative research in artificial intelligence, cloud computing, the Internet of Things (IoT), and software engineering integrated with Islamic values.',
        description:
            'Research in the Informatics Engineering Study Program at FST, UIN Sultan Maulana Hasanuddin Banten focuses on intelligent computing technologies addressing Industry 4.0 challenges and digital transformation in Banten and across Indonesia.',
        journal: {
            description:
                'A peer-reviewed scientific journal publishing original cutting-edge research articles in artificial intelligence, data mining, software engineering, distributed systems, and information technology.',
            frequency: 'Biannual (June and December)',
            publisher:
                'Faculty of Science and Technology, UIN Sultan Maulana Hasanuddin Banten',
        },
        clusters: {
            'ai-data': {
                title: 'Artificial Intelligence & Data Analytics',
                description:
                    'Development of machine learning, deep learning, regional-language NLP, and scientific big data analytics models.',
                topics: [
                    'Deep Learning & Computer Vision',
                    'Natural Language Processing (NLP) for Religious & Pegon Texts',
                    'Crop Disease Prediction with Smart Sensors',
                    'Adaptive Recommendation Systems',
                ],
            },
            'iot-embedded': {
                title: 'Internet of Things (IoT) & Smart Systems',
                description:
                    'Research on embedded systems, environmental telemetry, smart cities, and IoT-based industrial automation.',
                topics: [
                    'Sustainable River & Marine Water Quality Monitoring',
                    'Low-Power Solar Smart Farming',
                    'Banten Coastal Disaster Early Warning Systems',
                    'Edge Computing & Wireless Sensor Networks',
                ],
            },
            'cyber-cloud': {
                title: 'Cyber Security & Cloud Infrastructure',
                description:
                    'Strengthening cyber defense, modern cryptography, personal data security, and cloud computing architectures.',
                topics: [
                    'Deep Anomaly Detection for Network Intrusion Prevention',
                    'Elliptic Curve Cryptography for IoT Devices',
                    'Digital Forensics Auditing for Web & Mobile Apps',
                ],
            },
            'se-hci': {
                title: 'Software Engineering & Halal Tech',
                description:
                    'Modern software engineering methodologies, halal information systems, and intelligent user interface design.',
                topics: [
                    'Halal Product Supply Chain Traceability Systems',
                    'High-Scalability Microservices Architecture',
                    'Inclusive Educational Application Accessibility',
                ],
            },
        },
        publications: {
            1: 'This paper proposes a solar-powered LoRaWAN wireless water quality monitoring architecture using edge computing inference to detect heavy metal contamination in real time along industrial rivers.',
            2: 'This study introduces a hybrid CNN-BiLSTM architecture for transliterating ancient Banten Pegon-script manuscripts into Latin characters, achieving 96.4% recognition accuracy.',
            3: 'Design of a decentralized halal supply chain framework leveraging low-cost Ethereum smart contracts tailored for food SME certification requirements.',
            4: 'Implementation of ensemble machine learning algorithms to mitigate denial-of-service (DDoS) and brute-force attacks on campus academic server infrastructure.',
        },
        labs: {
            'LAB-RPL-AI': {
                name: 'Software Engineering & Intelligent Systems Laboratory',
                description:
                    'Research center for developing AI models, computer vision, data science, and integrated software engineering.',
            },
            'LAB-GPU-NET': {
                name: 'Next-Gen Computing & Networking Laboratory',
                description:
                    'High-performance computing (HPC) facility with an 8x NVIDIA A100 GPU server and cybersecurity network simulators.',
            },
            'LAB-IOT-HW': {
                name: 'Internet of Things & Embedded Systems Laboratory',
                description:
                    'Electronics prototyping laboratory featuring ESP32/STM32 microcontrollers, LoRaWAN modules, and smart sensors.',
            },
        },
    },

    matematika: {
        name: 'Mathematics',
        fullName: 'Mathematics Study Program',
        title: 'Mathematics Research & Scientific Journals',
        subtitle:
            'Exploring theoretical elegance alongside applied mathematical power in scientific modeling, finance, and applied data science.',
        description:
            'Mathematics research at FST focuses on applied mathematics, stochastic modeling of coastal ecosystems, industrial optimization, Islamic actuarial science, and precision numerical computing.',
        journal: {
            description:
                'A peer-reviewed dissemination platform covering algebra, mathematical analysis, applied statistics, operations research, epidemiological modeling, and Islamic financial mathematics.',
            frequency: 'Biannual (May and November)',
            publisher:
                'Faculty of Science and Technology, UIN Sultan Maulana Hasanuddin Banten',
        },
        clusters: {
            'math-modeling': {
                title: 'Mathematical Modeling & Dynamic Systems',
                description:
                    'Mathematical modeling of disease spread, Sunda Strait marine population dynamics, and environmental fluid interactions.',
                topics: [
                    'SIR/SEIR Models with Vaccination Interventions',
                    'Fractional Partial Differential Equation Systems',
                    'Mangrove Ecosystem & Coastal Dynamics Modeling',
                ],
            },
            'stochastic-actuarial': {
                title: 'Applied Statistics & Islamic Actuarial Science',
                description:
                    'Sharia financial risk analysis, survival models, stochastic calculus, and Bayesian statistical parameter estimation.',
                topics: [
                    'Takaful Tabarru Models with Monte Carlo Simulation',
                    'Extreme Weather Spatial Time-Series Modeling',
                    'Multivariate Social Welfare Analysis',
                ],
            },
            optimization: {
                title: 'Optimization & Numerical Computing',
                description:
                    'Metaheuristic algorithms, linear & nonlinear programming, and finite element methods for numerical engineering.',
                topics: [
                    'Genetic Algorithms for Vehicle Routing Problems',
                    'Finite Difference Methods for Diffusion Equations',
                    'Merak–Bakauheni Port Logistics Optimization',
                ],
            },
        },
        publications: {
            1: 'Equilibrium stability analysis and optimal control of fish harvesting strategies in a prey-predator model infected by microalgal pathogens in the Sunda Strait.',
            2: 'Determination of Sharia microinsurance premiums for aquaculture farmers against tidal flood risks using the Generalized Pareto Distribution (GPD).',
            3: 'Development of a finite volume computational algorithm with high-order flux limiters to minimize numerical diffusion in industrial air pollution simulations.',
        },
        labs: {
            'LAB-KOMP-MAT': {
                name: 'Mathematical Computing & Data Science Laboratory',
                description:
                    'Equipped with symbolic and numerical computing software (MATLAB, R, Python, Maple) for modeling research.',
            },
            'LAB-AKTUARIA': {
                name: 'Actuarial Science & Operations Research Laboratory',
                description:
                    'Center for quantitative Islamic financial risk modeling and supply chain optimization simulations.',
            },
        },
    },

    fisika: {
        name: 'Physics',
        fullName: 'Physics Study Program',
        title: 'Physics Research & Scientific Journals',
        subtitle:
            'Exploring fundamental laws of nature for advanced materials engineering, precision instrumentation, and renewable energy technology.',
        description:
            'The Physics Study Program at FST concentrates on applied research in semiconductor materials, next-generation solar cells, microsensor instrumentation, groundwater exploration geophysics, and radiation biophysics.',
        journal: {
            description:
                'A peer-reviewed national journal publishing theoretical and experimental research in materials physics, optical physics, geophysics, applied electronics, and biophysics.',
            frequency: 'Biannual (April and October)',
            publisher:
                'Faculty of Science and Technology, UIN Sultan Maulana Hasanuddin Banten',
        },
        clusters: {
            'materials-energy': {
                title: 'Advanced Materials Physics & Solar Cells',
                description:
                    'Fabrication of semiconductor thin films, perovskite solar cells, photocatalyst nanomaterials, and lithium-ion battery materials.',
                topics: [
                    'High-Efficiency Perovskite Solar Cells',
                    'Eco-Friendly Metal Oxide Nanoparticle Synthesis',
                    'Soft Magnetic Materials for High-Frequency Applications',
                ],
            },
            'instrumentation-sensors': {
                title: 'Instrumentation & Smart Sensors',
                description:
                    'Development of high-precision physical measuring instruments, optical biosensors, and environmental radiation detectors.',
                topics: [
                    'Surface Plasmon Resonance (SPR) Biosensors',
                    'Impedance Spectrometry for Material Quality Testing',
                    'Seismic Vibration Monitoring Instrumentation',
                ],
            },
            geophysics: {
                title: 'Environmental Geophysics & Disaster Mitigation',
                description:
                    'Geoelectrical resistivity exploration, soil microtremors, and tsunami risk modeling along Banten waters.',
                topics: [
                    'Industrial Zone Groundwater Aquifer Mapping',
                    'HVSR Microtremor Analysis for Seismic Vulnerability Zoning',
                    'Banten Highland Geothermal Geophysics',
                ],
            },
        },
        publications: {
            1: 'Utilizing graphene quantum dots synthesized from local agricultural waste as electron transport layers to boost photovoltaic efficiency up to 21.2% with superior long-term stability.',
            2: 'Identifying seawater intrusion boundaries into freshwater aquifers along the Anyer coast using 2D Wenner-Schlumberger geoelectrical resistivity imaging.',
        },
        labs: {
            'LAB-MAT-FIS': {
                name: 'Materials Physics & Renewable Energy Laboratory',
                description:
                    'Equipped with spin coaters, 1200°C high-temperature tube furnaces, solar simulators, and solar cell I-V tracers.',
            },
            'LAB-INSTR-GEO': {
                name: 'Instrumentation & Geophysics Laboratory',
                description:
                    'Provides multichannel resistivity meters, microtremor seismometers, UV-Vis spectrometers, and microcontroller sensor nodes.',
            },
        },
    },

    kimia: {
        name: 'Chemistry',
        fullName: 'Chemistry Study Program',
        title: 'Chemistry Research & Scientific Journals',
        subtitle:
            'Delivering green chemistry research, Banten natural product chemistry, and modern biochemistry-based halal authentication testing.',
        description:
            'Chemistry at FST focuses on integrating chemical sciences with the halal industry, green catalyst synthesis, bioactive compound extraction from Ujung Kulon endemic flora, and eco-friendly industrial waste remediation.',
        journal: {
            description:
                'A peer-reviewed scientific journal publishing original research manuscripts in halal analytical chemistry, natural products, synthetic organic & inorganic chemistry, food biochemistry, and green waste treatment.',
            frequency: 'Biannual (May and November)',
            publisher:
                'Faculty of Science and Technology, UIN Sultan Maulana Hasanuddin Banten',
        },
        clusters: {
            'halal-science': {
                title: 'Halal Analytical Chemistry & Food Authentication',
                description:
                    'Detection of porcine fatty acids, non-halal gelatin, and alcohol in food/cosmetic products using HPLC, GC-MS, and FTIR analytical instruments.',
                topics: [
                    'Halal Gelatin Differentiation via FTIR Spectroscopy & Chemometrics',
                    'Trace Alcohol Detection in Fermented Beverage Products',
                    'Gas Chromatography Profiling of Plant vs. Animal Lipid Acids',
                ],
            },
            'natural-products': {
                title: 'Natural Product Chemistry & Coastal Phytochemistry',
                description:
                    'Isolation and structural elucidation of bioactive secondary metabolites from Banten medicinal plants as antibacterial and antioxidant agents.',
                topics: [
                    'Cytotoxicity Assays of Avicennia marina Mangrove Extracts',
                    'Flavonoid Derivative Synthesis for Herbal Medicine',
                    'Citronella Essential Oil Nanocapsule Formulation',
                ],
            },
            'green-chemistry': {
                title: 'Environmental Chemistry & Green Catalysis',
                description:
                    'Cilegon chemical industrial wastewater treatment, textile dye photocatalysts, and renewable biodiesel synthesis.',
                topics: [
                    'Photodegradation of Methylene Blue Waste with TiO2/Zeolite Nanocomposites',
                    'Heterogeneous Base Catalysts from Blue Swimming Crab Shells for Biodiesel',
                    'Heavy Metal Biosorbents from Palm Oil Biomass Waste',
                ],
            },
        },
        publications: {
            1: 'Rapid non-destructive Fourier-transform infrared spectroscopy combined with PCA and PLS-DA to detect porcine gelatin contamination in confectioneries with 99.1% accuracy.',
            2: 'Eco-friendly synthesis of ZnO nanoparticles using aqueous Rhizophora mucronata leaf extract without harsh chemical reducers, achieving 94.8% rhodamine B dye degradation under sunlight.',
        },
        labs: {
            'LAB-HALAL-CHEM': {
                name: 'Halal Science & Analytical Chemistry Laboratory',
                description:
                    'Equipped with precision FTIR ATR, HPLC UV-Vis, dual-beam UV-Visible spectrophotometers, and sterile sample preparation rooms.',
            },
            'LAB-KBA-ORG': {
                name: 'Natural Product Chemistry & Organic Synthesis Laboratory',
                description:
                    'Facilities featuring multi-unit rotary evaporators, vacuum distillation, microwave-assisted synthesis, and photocatalysis reactors.',
            },
        },
    },

    biologi: {
        name: 'Biology',
        fullName: 'Biology Study Program',
        title: 'Biology Research & Scientific Journals',
        subtitle:
            'Investigating living systems dynamics, Banten tropical biodiversity conservation, microbial biotechnology, and sustainable agricultural science.',
        description:
            'Biology research at FST spans Banten coastal and forest ecosystem studies, antimicrobial-producing endophytic microbes, plant tissue biotechnology, cell culture, and endemic genetic conservation.',
        journal: {
            description:
                'A peer-reviewed national journal publishing research in plant biology, animal biology, applied microbiology, population genetics, ecology, and Banten ethnobotany.',
            frequency: 'Biannual (June and December)',
            publisher:
                'Faculty of Science and Technology, UIN Sultan Maulana Hasanuddin Banten',
        },
        clusters: {
            'biodiversity-ecology': {
                title: 'Biodiversity & Conservation Biology',
                description:
                    'Studies of endemic Banten flora and fauna diversity, Sunda Strait coral reef ecology, and Baduy traditional ethnobotany.',
                topics: [
                    'Traditional Medicinal Plant Ethnobotany of Kasepuhan Banten Communities',
                    'Migratory Bird Biodiversity Inventory at Pulau Dua Nature Reserve',
                    'Coral Reef Ecosystem Recovery Post Anak Krakatau Eruption',
                ],
            },
            'microbiology-biotech': {
                title: 'Applied Microbiology & Biotechnology',
                description:
                    'Exploration of industrial enzyme-producing bacteria and fungi, biofertilizers for organic farming, and waste-bioremediation microbes.',
                topics: [
                    'Phosphate-Solubilizing Endophytic Bacteria from Coastal Saline Soils',
                    'Local Yeasts for Second-Generation Bioethanol Production',
                    'Petroleum-Degrading Bacterial Consortia in Port Waters',
                ],
            },
            'plant-tissue-culture': {
                title: 'Plant Biotechnology & Tissue Culture',
                description:
                    'Mass propagation of superior endangered seedlings, secondary metabolite engineering, and salinity stress tolerance.',
                topics: [
                    'In Vitro Culture of Agarwood and Rare Medicinal Plants',
                    'Callus Induction for Antioxidant Compound Production',
                    'Drought-Tolerant Somaclonal Variant Selection',
                ],
            },
        },
        publications: {
            1: 'Comprehensive documentation of 142 medicinal plant species conserved across generations by Outer and Inner Baduy communities, complete with Use Value (UV) and Informant Consensus Factor (ICF) metrics.',
            2: 'Pseudomonas and Bacillus rhizobacteria isolates from mangrove roots were shown to produce IAA auxin and ACC deaminase, enhancing rice seedling tolerance in high-salinity soils.',
        },
        labs: {
            'LAB-BIOTECH-MOL': {
                name: 'Molecular Biotechnology & Tissue Culture Laboratory',
                description:
                    'Features Laminar Air Flow (LAF) cabinets, PCR thermal cyclers, agarose gel electrophoresis, autoclaves, and controlled incubation rooms.',
            },
            'LAB-EKO-SISTEMATIK': {
                name: 'Ecology & Biosystematics Laboratory',
                description:
                    'Equipped with high-resolution digital binocular microscopes, wet and dry herbarium collections, and field sampling gear.',
            },
        },
    },
};

export function localizeResearchData(
    prodi: ProgramStudiResearch,
    lang: Language,
): ProgramStudiResearch {
    if (lang !== 'en') return prodi;
    const tr = researchEnByKey[prodi.key];
    if (!tr) return prodi;

    return {
        ...prodi,
        name: tr.name,
        fullName: tr.fullName,
        title: tr.title,
        subtitle: tr.subtitle,
        description: tr.description,
        journal: {
            ...prodi.journal,
            description: tr.journal.description,
            frequency: tr.journal.frequency,
            publisher: tr.journal.publisher,
        },
        clusters: prodi.clusters.map((c) => {
            const cTr = tr.clusters[c.id];
            return cTr ? { ...c, ...cTr } : c;
        }),
        publications: prodi.publications.map((pub) => ({
            ...pub,
            abstract: tr.publications[pub.id] ?? pub.abstract,
        })),
        labs: prodi.labs.map((lab) => {
            const lTr = tr.labs[lab.code];
            return lTr ? { ...lab, ...lTr } : lab;
        }),
    };
}
