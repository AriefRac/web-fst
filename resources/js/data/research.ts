import type { ProgramStudiKey, ProgramStudiResearch } from '@/types/research';

const img = (seed: string, w: number, h: number) =>
    `https://picsum.photos/seed/${seed}/${w}/${h}`;

export const researchData: Record<ProgramStudiKey, ProgramStudiResearch> = {
    informatika: {
        key: 'informatika',
        name: 'Informatika',
        fullName: 'Program Studi Teknik Informatika',
        title: 'Penelitian & Jurnal Ilmiah Informatika',
        subtitle:
            'Mengembangkan riset inovatif dalam kecerdasan buatan, komputasi awan, Internet of Things (IoT), dan rekayasa perangkat lunak terintegrasi nilai keislaman.',
        description:
            'Riset di Program Studi Teknik Informatika FST UIN Sultan Maulana Hasanuddin Banten diarahkan pada pengembangan teknologi komputasi cerdas yang dapat menjawab tantangan industri 4.0 dan transformasi digital masyarakat Banten dan nasional.',
        stats: {
            publicationsCount: 68,
            sintaCount: 46,
            scopusCount: 22,
            labCount: 3,
        },
        journal: {
            name: 'Journal of Applied Informatics and Computing Science (JAICS)',
            shortName: 'JAICS FST',
            description:
                'Jurnal ilmiah berkala peer-reviewed yang menerbitkan artikel penelitian asli dan mutakhir dalam bidang kecerdasan buatan, data mining, rekayasa perangkat lunak, sistem terdistribusi, dan teknologi informasi.',
            issnOnline: '2987-1425',
            issnPrint: '2987-0318',
            sintaRank: 'SINTA 2',
            frequency: '2 Kali Setahun (Juni dan Desember)',
            publisher:
                'Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten',
            ojsUrl: 'https://jurnal.uinbanten.ac.id/index.php/jaics',
            cover: img('journal-informatika', 400, 560),
            indexing: [
                'SINTA 2',
                'DOAJ',
                'Google Scholar',
                'Dimensions',
                'Crossref',
                'Garuda',
            ],
            chiefEditor: 'Dr. Ahmad Fauzi, M.Kom.',
        },
        clusters: [
            {
                id: 'ai-data',
                title: 'Artificial Intelligence & Data Analytics',
                description:
                    'Pengembangan model machine learning, deep learning, NLP untuk bahasa daerah, dan analitik big data saintifik.',
                topics: [
                    'Deep Learning & Computer Vision',
                    'Natural Language Processing (NLP) Teks Keagamaan & Pegon',
                    'Prediksi Penyakit Tanaman dengan Sensor Cerdas',
                    'Sistem Rekomendasi Adaptif',
                ],
            },
            {
                id: 'iot-embedded',
                title: 'Internet of Things (IoT) & Smart Systems',
                description:
                    'Riset sistem terbenam (embedded), telemetri lingkungan, kota cerdas (smart city), dan otomasi industri berbasis IoT.',
                topics: [
                    'Pemantauan Kualitas Air Sungai & Laut Berkelanjutan',
                    'Smart Farming Berdaya Surya Rendah Energi',
                    'Sistem Peringatan Dini Kebencanaan Pesisir Banten',
                    'Edge Computing & Wireless Sensor Network',
                ],
            },
            {
                id: 'cyber-cloud',
                title: 'Cyber Security & Cloud Infrastructure',
                description:
                    'Penguatan pertahanan siber, kriptografi modern, keamanan data personal, dan arsitektur komputasi awan.',
                topics: [
                    'Deteksi Intrusi Jaringan Berbasis Deep Anomaly Detection',
                    'Kriptografi Kurva Elips untuk Perangkat IoT',
                    'Audit Forensik Digital Aplikasi Web & Mobile',
                ],
            },
            {
                id: 'se-hci',
                title: 'Software Engineering & Halal Tech',
                description:
                    'Metodologi rekayasa perangkat lunak modern, sistem informasi halal, dan perancangan antarmuka pengguna cerdas.',
                topics: [
                    'Sistem Traceability Rantai Pasok Produk Halal',
                    'Arsitektur Microservices Skalabilitas Tinggi',
                    'Aksesibilitas Aplikasi Pendidikan Inklusif',
                ],
            },
        ],
        publications: [
            {
                id: 1,
                title: 'Real-time Water Quality Monitoring Architecture using Solar-Powered LoRaWAN and Edge Computing',
                authors: [
                    'Dr. Ahmad Fauzi, M.Kom.',
                    'Farid Alamsyah',
                    'Nurhadi, M.T.',
                ],
                journalName: 'IEEE Access / JAICS Special Issue',
                year: 2026,
                volume: 'Vol. 14',
                issue: 'No. 2',
                indexing: 'Scopus Q1',
                doi: '10.1109/ACCESS.2026.342110',
                doiUrl: 'https://doi.org',
                abstract:
                    'Makalah ini mengusulkan arsitektur pemantauan kualitas air nirkabel berbasis LoRaWAN bertenaga surya dengan inferensi komputasi edge untuk mendeteksi kontaminasi logam berat secara real-time pada aliran sungai industri.',
            },
            {
                id: 2,
                title: 'Indonesian and Sundanese Pegon Script Recognition using Hybrid CNN-BiLSTM Networks',
                authors: ['Rina Syafitri, M.Cs.', 'M. Ilham Wahyudi'],
                journalName:
                    'Journal of Applied Informatics and Computing Science',
                year: 2026,
                volume: 'Vol. 4',
                issue: 'No. 1',
                indexing: 'SINTA 2',
                doi: '10.15575/jaics.v4i1.189',
                doiUrl: 'https://doi.org',
                abstract:
                    'Penelitian ini memperkenalkan arsitektur hybrid CNN-BiLSTM untuk transliterasi naskah manuskrip kuno beraksara Pegon Banten ke huruf Latin dengan akurasi pengenalan mencapai 96,4%.',
            },
            {
                id: 3,
                title: 'Blockchain-enabled Halal Food Traceability Framework for Small and Medium Enterprises',
                authors: ['Nurhadi, M.T.', 'Dr. Ahmad Fauzi, M.Kom.'],
                journalName:
                    'International Journal of Information and Communication Technology',
                year: 2025,
                volume: 'Vol. 12',
                issue: 'No. 4',
                indexing: 'Scopus Q2',
                doi: '10.1504/IJICT.2025.109842',
                doiUrl: 'https://doi.org',
                abstract:
                    'Perancangan kerangka kerja rantai pasok halal terdesentralisasi menggunakan smart contract Ethereum berbiaya rendah yang disesuaikan dengan kebutuhan sertifikasi UMKM pangan.',
            },
            {
                id: 4,
                title: 'Anomaly Detection in Campus Network Traffic Using Isolation Forest and XGBoost Ensembles',
                authors: ['Fajar Hidayat, M.Kom.', 'Siti Rahmawati'],
                journalName:
                    'Jurnal RESTI (Rekayasa Sistem dan Teknologi Informasi)',
                year: 2025,
                volume: 'Vol. 9',
                issue: 'No. 3',
                indexing: 'SINTA 2',
                doi: '10.29207/resti.v9i3.4912',
                doiUrl: 'https://doi.org',
            },
            {
                id: 5,
                title: 'Automated Rice Leaf Disease Classification Using Lightweight Vision Transformer on Mobile Devices',
                authors: ['Rina Syafitri, M.Cs.', 'Bagus Pratama'],
                journalName:
                    'Journal of Applied Informatics and Computing Science',
                year: 2026,
                volume: 'Vol. 4',
                issue: 'No. 2',
                indexing: 'SINTA 2',
                doi: '10.15575/jaics.v4i2.204',
                doiUrl: 'https://doi.org',
            },
            {
                id: 6,
                title: 'Edge-Assisted Flood Early Warning Telemetry with MQTT and LoRa Mesh in Banten Watersheds',
                authors: [
                    'Nurhadi, M.T.',
                    'Dr. Ahmad Fauzi, M.Kom.',
                    'Dimas Saputra',
                ],
                journalName: 'Indonesian Journal of Electrical Engineering',
                year: 2026,
                volume: 'Vol. 15',
                issue: 'No. 1',
                indexing: 'Scopus Q3',
                doi: '10.11591/ijeei.v15i1.5120',
                doiUrl: 'https://doi.org',
            },
            {
                id: 7,
                title: 'Elliptic Curve Cryptography Optimization for Resource-Constrained Smart Farming Sensor Nodes',
                authors: ['Fajar Hidayat, M.Kom.', 'Aulia Zahra'],
                journalName: 'Journal of Information Security and Applications',
                year: 2026,
                volume: 'Vol. 84',
                issue: 'No. 2',
                indexing: 'Scopus Q1',
                doi: '10.1016/j.jisa.2026.103891',
                doiUrl: 'https://doi.org',
            },
            {
                id: 8,
                title: 'Microservices Migration Pattern for Academic Information Systems with High Concurrency Workloads',
                authors: ['Dr. Ahmad Fauzi, M.Kom.', 'Hendra Wijaya, M.Kom.'],
                journalName: 'Jurnal Ilmu Komputer dan Informasi',
                year: 2026,
                volume: 'Vol. 19',
                issue: 'No. 1',
                indexing: 'SINTA 2',
                doi: '10.21609/jiki.v19i1.1244',
                doiUrl: 'https://doi.org',
            },
            {
                id: 9,
                title: 'Semantic Question Answering System for Islamic Jurisprudence Texts Using IndoBERT Fine-Tuning',
                authors: ['Rina Syafitri, M.Cs.', 'Muhammad Yusuf'],
                journalName:
                    'Journal of Applied Informatics and Computing Science',
                year: 2026,
                volume: 'Vol. 4',
                issue: 'No. 2',
                indexing: 'SINTA 2',
                doi: '10.15575/jaics.v4i2.217',
                doiUrl: 'https://doi.org',
            },
        ],
        labs: [
            {
                name: 'Laboratorium Rekayasa Perangkat Lunak & Sistem Cerdas',
                code: 'LAB-RPL-AI',
                head: 'Dr. Ahmad Fauzi, M.Kom.',
                description:
                    'Pusat riset pengembangan model AI, computer vision, data science, dan rekayasa perangkat lunak terintegrasi.',
                focusAreas: [
                    'Machine Learning Cluster',
                    'Mobile & Cloud App Sandbox',
                    'Natural Language Processing',
                ],
            },
            {
                name: 'Laboratorium Komputasi Generasi Baru & Jaringan',
                code: 'LAB-GPU-NET',
                head: 'Nurhadi, M.T.',
                description:
                    'Fasilitas komputasi berkinerja tinggi (HPC) dengan server 8x NVIDIA A100 dan simulator jaringan siber.',
                focusAreas: [
                    'GPU High-Performance Computing',
                    'Cyber Security Testing Bed',
                    'Cloud Virtualization',
                ],
            },
            {
                name: 'Laboratorium Internet of Things & Sistem Tertanam',
                code: 'LAB-IOT-HW',
                head: 'Rina Syafitri, M.Cs.',
                description:
                    'Laboratorium purwarupa elektronika, mikrokontroler ESP32/STM32, modul LoRaWAN, dan sensor cerdas.',
                focusAreas: [
                    'Hardware Prototyping',
                    'Sensor Telemetry',
                    'Smart Agriculture Hardware',
                ],
            },
        ],
    },

    matematika: {
        key: 'matematika',
        name: 'Matematika',
        fullName: 'Program Studi Matematika',
        title: 'Penelitian & Jurnal Ilmiah Matematika',
        subtitle:
            'Menelaah keindahan konsep teoritis serta kekuatan aplikasi matematika dalam pemodelan sains, finansial, dan sains data terapan.',
        description:
            'Penelitian Matematika FST berfokus pada pengembangan matematika terapan, pemodelan stokastik ekosistem pesisir, optimisasi industri, aktuaria syariah, dan komputasi numerik presisi.',
        stats: {
            publicationsCount: 52,
            sintaCount: 38,
            scopusCount: 14,
            labCount: 2,
        },
        journal: {
            name: 'Jurnal Riset dan Aplikasi Matematika Terapan (JRAMT)',
            shortName: 'JRAMT FST',
            description:
                'Wadah diseminasi riset ilmiah peer-reviewed yang mencakup aljabar, analisis matematika, statistik terapan, riset operasi, pemodelan epidemiologi, dan matematika keuangan syariah.',
            issnOnline: '2988-3419',
            issnPrint: '2988-2201',
            sintaRank: 'SINTA 3',
            frequency: '2 Kali Setahun (Mei dan November)',
            publisher:
                'Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten',
            ojsUrl: 'https://jurnal.uinbanten.ac.id/index.php/jramt',
            cover: img('journal-matematika', 400, 560),
            indexing: [
                'SINTA 3',
                'Google Scholar',
                'Crossref',
                'Garuda',
                'ROAD',
            ],
            chiefEditor: 'Dr. Hendra Gunawan, M.Si.',
        },
        clusters: [
            {
                id: 'math-modeling',
                title: 'Pemodelan Matematika & Sistem Dinamik',
                description:
                    'Pemodelan matematis penyebaran penyakit, dinamika populasi laut Selat Sunda, dan interaksi fluida lingkungan.',
                topics: [
                    'Model SIR/SEIR dengan Intervensi Vaksinasi',
                    'Sistem Persamaan Diferensial Parsial Fraksional',
                    'Pemodelan Ekosistem Mangrove & Dinamika Pesisir',
                ],
            },
            {
                id: 'stochastic-actuarial',
                title: 'Statistika Terapan & Aktuaria Syariah',
                description:
                    'Analisis risiko finansial syariah, model survival, kalkulus stokastik, dan estimasi parameter statistika Bayes.',
                topics: [
                    'Model Takaful Tabarru dengan Simulasi Monte Carlo',
                    'Pemodelan Deret Waktu Spasial Cuaca Ekstrem',
                    'Analisis Multivariat Kesejahteraan Masyarakat',
                ],
            },
            {
                id: 'optimization',
                title: 'Optimisasi & Komputasi Numerik',
                description:
                    'Algoritma metaheuristik, pemrograman linier & non-linier, serta metode elemen hingga untuk rekayasa numerik.',
                topics: [
                    'Genetic Algorithm untuk Vehicle Routing Problem',
                    'Metode Beda Hingga untuk Persamaan Difusi',
                    'Optimisasi Logistik Pelabuhan Merak-Bakauheni',
                ],
            },
        ],
        publications: [
            {
                id: 1,
                title: 'Stability Analysis and Optimal Control of an Eco-Epidemiological Model in Sunda Strait Fishery',
                authors: [
                    'Dr. Hendra Gunawan, M.Si.',
                    'Dian Permata, M.Sc.',
                    'Arif Wicaksono',
                ],
                journalName:
                    'Communications in Mathematical Biology and Neuroscience',
                year: 2026,
                volume: 'Vol. 2026',
                issue: 'Article ID 45',
                indexing: 'Scopus Q2',
                doi: '10.28919/cmbn/8712',
                doiUrl: 'https://doi.org',
                abstract:
                    'Analisis kestabilan titik ekuilibrium dan kontrol optimal strategi pemanenan ikan pada model interaksi mangsa-pemangsa yang terinfeksi patogen mikroalga di perairan Selat Sunda.',
            },
            {
                id: 2,
                title: 'Pricing Sharia-Compliant Catastrophe Microinsurance using Extreme Value Theory',
                authors: ['Dian Permata, M.Sc.', 'Prof. Dr. Irfan Fauzi'],
                journalName:
                    'Jurnal Riset dan Aplikasi Matematika Terapan (JRAMT)',
                year: 2025,
                volume: 'Vol. 3',
                issue: 'No. 2',
                indexing: 'SINTA 3',
                doi: '10.15575/jramt.v3i2.88',
                doiUrl: 'https://doi.org',
                abstract:
                    'Penentuan premi asuransi mikro syariah untuk petani tambak terhadap risiko banjir rob menggunakan distribusi Pareto Terampat (GPD).',
            },
            {
                id: 3,
                title: 'Numerical Simulation of Convective Diffusion Equation using Finite Volume Method with High-Order Flux Limiter',
                authors: ['M. Faisal, M.Si.', 'Dr. Hendra Gunawan, M.Si.'],
                journalName: 'Journal of Mathematical and Fundamental Sciences',
                year: 2025,
                volume: 'Vol. 57',
                issue: 'No. 1',
                indexing: 'Scopus Q3',
                doi: '10.5614/j.math.fund.sci.2025.57.1.4',
                doiUrl: 'https://doi.org',
                abstract:
                    'Pengembangan algoritma komputasi volume hingga dengan pembatas fluks orde tinggi untuk meminimalkan difusi numerik pada simulasi polusi udara industri.',
            },
        ],
        labs: [
            {
                name: 'Laboratorium Komputasi Matematika & Sains Data',
                code: 'LAB-KOMP-MAT',
                head: 'Dr. Hendra Gunawan, M.Si.',
                description:
                    'Dilengkapi perangkat lunak komputasi simbolik dan numerik (MATLAB, R, Python, Maple) untuk riset pemodelan.',
                focusAreas: [
                    'Numerical Simulation',
                    'Statistical Computing Cluster',
                    'Mathematical Data Science',
                ],
            },
            {
                name: 'Laboratorium Aktuaria & Riset Operasi',
                code: 'LAB-AKTUARIA',
                head: 'Dian Permata, M.Sc.',
                description:
                    'Pusat pemodelan risiko kuantitatif finansial syariah dan simulasi riset operasi optimisasi rantai pasok.',
                focusAreas: [
                    'Actuarial Modeling',
                    'Risk Analytics Sandbox',
                    'Supply Chain Optimization',
                ],
            },
        ],
    },

    fisika: {
        key: 'fisika',
        name: 'Fisika',
        fullName: 'Program Studi Fisika',
        title: 'Penelitian & Jurnal Ilmiah Fisika',
        subtitle:
            'Mengeksplorasi hukum-hukum fundamental alam untuk rekayasa material maju, instrumentasi canggih, dan teknologi energi terbarukan.',
        description:
            'Program Studi Fisika FST berfokus pada riset aplikatif fisika material semikonduktor, sel surya generasi baru, sistem instrumentasi berbasis mikrosensor, geofisika eksplorasi air tanah, dan biofisika radiasi.',
        stats: {
            publicationsCount: 47,
            sintaCount: 31,
            scopusCount: 16,
            labCount: 3,
        },
        journal: {
            name: 'Jurnal Fisika Sains dan Terapan (JFST)',
            shortName: 'JFST Banten',
            description:
                'Jurnal nasional peer-reviewed yang mempublikasikan hasil riset teoretis dan eksperimen dalam fisika material, fisika optik, geofisika, elektronika terapan, dan biofisika.',
            issnOnline: '2988-7711',
            issnPrint: '2988-6622',
            sintaRank: 'SINTA 3',
            frequency: '2 Kali Setahun (April dan Oktober)',
            publisher:
                'Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten',
            ojsUrl: 'https://jurnal.uinbanten.ac.id/index.php/jfst',
            cover: img('journal-fisika', 400, 560),
            indexing: [
                'SINTA 3',
                'Google Scholar',
                'Crossref',
                'Garuda',
                'Index Copernicus',
            ],
            chiefEditor: 'Prof. Dr. Bambang Priyono, M.Si.',
        },
        clusters: [
            {
                id: 'materials-energy',
                title: 'Fisika Material Maju & Sel Surya',
                description:
                    'Fabrikasi lapisan tipis semikonduktor, sel surya perovskite, nanomaterial fotokatalis, dan material baterai ion-litium.',
                topics: [
                    'Perovskite Solar Cells Efisiensi Tinggi',
                    'Sintesis Nanopartikel Logam Oksida Ramah Lingkungan',
                    'Material Magnetik Lunak untuk Aplikasi Frekuensi Tinggi',
                ],
            },
            {
                id: 'instrumentation-sensors',
                title: 'Instrumentasi & Sensor Cerdas',
                description:
                    'Pengembangan instrumen pengukur fisis berpresisi tinggi, biosensor optik, dan detektor radiasi lingkungan.',
                topics: [
                    'Surface Plasmon Resonance (SPR) Biosensor',
                    'Spektrometri Impedansi untuk Uji Kualitas Bahan',
                    'Sistem Instrumentasi Pemantau Getaran Seismik',
                ],
            },
            {
                id: 'geophysics',
                title: 'Geofisika Lingkungan & Kebencanaan',
                description:
                    'Eksplorasi geolistrik tahanan jenis, mikrotremor tanah, dan pemodelan resiko tsunami perairan Banten.',
                topics: [
                    'Pemetaan Akuifer Air Bawah Tanah Kawasan Industri',
                    'Mikrotremor HVSR untuk Zonasi Kerentanan Seismik',
                    'Geofisika Panas Bumi Dataran Tinggi Banten',
                ],
            },
        ],
        publications: [
            {
                id: 1,
                title: 'Enhanced Efficiency of Perovskite Solar Cells via Sol-Gel Derived Graphene Quantum Dots Addition',
                authors: [
                    'Prof. Dr. Bambang Priyono, M.Si.',
                    'Bayu Tri Nugroho, M.Sc.',
                    'Kurniawan',
                ],
                journalName:
                    'Journal of Materials Science: Materials in Electronics',
                year: 2026,
                volume: 'Vol. 37',
                issue: 'Iss. 6',
                indexing: 'Scopus Q2',
                doi: '10.1007/s10854-026-12194-x',
                doiUrl: 'https://doi.org',
                abstract:
                    'Pemanfaatan graphene quantum dots yang disintesis dari limbah pertanian lokal sebagai transport layer elektron untuk mendongkrak efisiensi fotovoltaik hingga 21,2% dengan stabilitas jangka panjang yang unggul.',
            },
            {
                id: 2,
                title: 'Subsurface Geoelectrical Resistivity Imaging for Saline Groundwater Intrusion Mapping along Anyer Coastline',
                authors: ['Bayu Tri Nugroho, M.Sc.', 'Siti Aisyah'],
                journalName: 'Jurnal Fisika Sains dan Terapan (JFST)',
                year: 2025,
                volume: 'Vol. 5',
                issue: 'No. 2',
                indexing: 'SINTA 3',
                doi: '10.15575/jfst.v5i2.112',
                doiUrl: 'https://doi.org',
                abstract:
                    'Identifikasi batas intrusi air laut ke air tanah tawar di kawasan pesisir Anyer menggunakan metode resistivitas geolistrik 2-dimensi konfigurasi Wenner-Schlumberger.',
            },
        ],
        labs: [
            {
                name: 'Laboratorium Fisika Material & Energi Terbarukan',
                code: 'LAB-MAT-FIS',
                head: 'Prof. Dr. Bambang Priyono, M.Si.',
                description:
                    'Dilengkapi fasilitas spin coater, tube furnace suhu tinggi 1200°C, solar simulator, dan I-V tracer sel surya.',
                focusAreas: [
                    'Thin Film Deposition',
                    'Photovoltaic Characterization',
                    'Nanomaterials Synthesis',
                ],
            },
            {
                name: 'Laboratorium Instrumentasi & Geofisika',
                code: 'LAB-INSTR-GEO',
                head: 'Bayu Tri Nugroho, M.Sc.',
                description:
                    'Menyediakan resistivity meter multichanel, seismometer mikrotremor, spectrometer UV-Vis, dan sensor mikrokontroler.',
                focusAreas: [
                    'Geoelectrical Imaging',
                    'Optical Spectroscopy',
                    'Microcontroller Sensor Nodes',
                ],
            },
        ],
    },

    kimia: {
        key: 'kimia',
        name: 'Kimia',
        fullName: 'Program Studi Kimia',
        title: 'Penelitian & Jurnal Ilmiah Kimia',
        subtitle:
            'Menghadirkan riset sains kimia hijau, kimia bahan alam khas Banten, dan pengujian otentikasi sains halal berbasis biokimia modern.',
        description:
            'Kimia FST berfokus pada integrasi sains kimia dengan industri halal, sintesis material katalis hijau, ekstraksi senyawa aktif tanaman endemik Taman Nasional Ujung Kulon, dan remediasi limbah industri ramah lingkungan.',
        stats: {
            publicationsCount: 58,
            sintaCount: 40,
            scopusCount: 18,
            labCount: 3,
        },
        journal: {
            name: 'Jurnal Sains Kimia dan Halal Terapan (JSKHT)',
            shortName: 'JSKHT FST',
            description:
                'Jurnal ilmiah peer-reviewed yang menerbitkan naskah penelitian original dalam kimia analitik halal, kimia bahan alam, kimia organik & anorganik sintesis, biokimia pangan, dan pengolahan limbah kimia hijau.',
            issnOnline: '2989-1144',
            issnPrint: '2989-0033',
            sintaRank: 'SINTA 2',
            frequency: '2 Kali Setahun (Mei dan November)',
            publisher:
                'Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten',
            ojsUrl: 'https://jurnal.uinbanten.ac.id/index.php/jskht',
            cover: img('journal-kimia', 400, 560),
            indexing: [
                'SINTA 2',
                'DOAJ',
                'Google Scholar',
                'Crossref',
                'Garuda',
            ],
            chiefEditor: 'Dr. Hj. Nurul Izzati, M.Si.',
        },
        clusters: [
            {
                id: 'halal-science',
                title: 'Kimia Analitik Halal & Otentikasi Pangan',
                description:
                    'Deteksi asam lemak babi, gelatin non-halal, dan alkohol dalam produk makanan/kosmetik menggunakan instrumen analitik HPLC, GC-MS, dan FTIR.',
                topics: [
                    'Diferensiasi Gelatin Halal Berbasis FTIR Spektroskopi & Kemometrika',
                    'Deteksi Alkohol Rendah pada Produk Minuman Fermentasi',
                    'Kromatografi Gas Profiling Asam Lemak Minyak Nabati vs Hewani',
                ],
            },
            {
                id: 'natural-products',
                title: 'Kimia Bahan Alam & Fitokimia Pesisir',
                description:
                    'Isolasi dan elusidasi struktur senyawa bioaktif metabolit sekunder tumbuhan obat Banten sebagai antibakteri dan antioksidan.',
                topics: [
                    'Uji Sitotoksik Ekstrak Mangrove Avicennia marina',
                    'Sintesis Senyawa Turunan Flavonoid untuk Obat Herbal',
                    'Formulasi Nanokapsul Minyak Atsiri Sereh Wangi',
                ],
            },
            {
                id: 'green-chemistry',
                title: 'Kimia Lingkungan & Katalisis Hijau',
                description:
                    'Pengolahan limbah cair industri kimia Cilegon, fotokatalis pemecah zat warna tekstil, dan sintesis biodiesel terbarukan.',
                topics: [
                    'Fotodegradasi Limbah Metilen Biru dengan Nanokomposit TiO2/Zeolit',
                    'Katalis Basa Heterogen dari Cangkang Rajungan untuk Biodiesel',
                    'Adsorben Logam Berat Berbasis Limbah Biomassa Kelapa Sawit',
                ],
            },
        ],
        publications: [
            {
                id: 1,
                title: 'FTIR Spectroscopy Coupled with Chemometrics for Authentication of Halal Gelatin in Marshmallows and Capsule Shells',
                authors: [
                    'Dr. Hj. Nurul Izzati, M.Si.',
                    'Ahmad Baihaqi, M.Si.',
                    'Siti Mutmainnah',
                ],
                journalName: 'Food Chemistry / JSKHT Joint Publication',
                year: 2026,
                volume: 'Vol. 408',
                issue: 'Part B',
                indexing: 'Scopus Q1',
                doi: '10.1016/j.foodchem.2026.138402',
                doiUrl: 'https://doi.org',
                abstract:
                    'Metode non-destruktif cepat berbasis spektroskopi inframerah transformasi Fourier yang digabungkan dengan Principal Component Analysis (PCA) dan Partial Least Squares Discriminant Analysis (PLS-DA) untuk mengidentifikasi kontaminasi gelatin babi pada produk pangan manis dengan akurasi 99,1%.',
            },
            {
                id: 2,
                title: 'Green Synthesis of Zinc Oxide Nanoparticles using Mangrove Leaf Extract for Photocatalytic Dye Degradation',
                authors: [
                    'Ahmad Baihaqi, M.Si.',
                    'Dr. Hj. Nurul Izzati, M.Si.',
                ],
                journalName: 'Jurnal Sains Kimia dan Halal Terapan (JSKHT)',
                year: 2025,
                volume: 'Vol. 3',
                issue: 'No. 2',
                indexing: 'SINTA 2',
                doi: '10.15575/jskht.v3i2.41',
                doiUrl: 'https://doi.org',
                abstract:
                    'Sintesis ramah lingkungan nanopartikel ZnO menggunakan ekstrak air daun Rhizophora mucronata tanpa zat kimia reduktor berbahaya, menghasilkan degradasi zat warna rhodamine B sebesar 94,8% di bawah sinar matahari.',
            },
        ],
        labs: [
            {
                name: 'Laboratorium Sains Halal & Kimia Analitik',
                code: 'LAB-HALAL-CHEM',
                head: 'Dr. Hj. Nurul Izzati, M.Si.',
                description:
                    'Dilengkapi instrumen presisi FTIR ATR, HPLC UV-Vis, UV-Visible Spectrophotometer ganda, dan ruang preparasi steril.',
                focusAreas: [
                    'Halal Authentication Testing',
                    'Chromatography Separation',
                    'Chemometrics & Spectral Profiling',
                ],
            },
            {
                name: 'Laboratorium Kimia Bahan Alam & Sintesis Organik',
                code: 'LAB-KBA-ORG',
                head: 'Ahmad Baihaqi, M.Si.',
                description:
                    'Fasilitas rotary evaporator multi-unit, distilasi vakum, mikrosintesis gelombang mikro, dan reaktor fotokatalisis.',
                focusAreas: [
                    'Phytochemical Extraction',
                    'Microwave-assisted Synthesis',
                    'Green Photocatalysis',
                ],
            },
        ],
    },

    biologi: {
        key: 'biologi',
        name: 'Biologi',
        fullName: 'Program Studi Biologi',
        title: 'Penelitian & Jurnal Ilmiah Biologi',
        subtitle:
            'Menyelidiki dinamika kehidupan hayati, konservasi biodiversitas tropis Banten, bioteknologi mikroba, dan sains pertanian berkelanjutan.',
        description:
            'Riset Biologi FST mencakup kajian ekosistem pesisir dan hutan Banten, mikroba endofit penghasil senyawa antimikroba, bioteknologi jaringan tanaman, kultur sel, dan konservasi genetika hayati endemik.',
        stats: {
            publicationsCount: 54,
            sintaCount: 39,
            scopusCount: 15,
            labCount: 3,
        },
        journal: {
            name: 'Biosains: Jurnal Biologi dan Keanekaragaman Hayati',
            shortName: 'BIOSAINS UIN Banten',
            description:
                'Jurnal ilmiah peer-reviewed nasional yang menerbitkan hasil penelitian biologi tumbuhan, biologi hewan, mikrobiologi terapan, genetika populasi, ekologi, dan etnobotani masyarakat Banten.',
            issnOnline: '2989-5566',
            issnPrint: '2989-4477',
            sintaRank: 'SINTA 3',
            frequency: '2 Kali Setahun (Juni dan Desember)',
            publisher:
                'Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin Banten',
            ojsUrl: 'https://jurnal.uinbanten.ac.id/index.php/biosains',
            cover: img('journal-biologi', 400, 560),
            indexing: [
                'SINTA 3',
                'Google Scholar',
                'DOAJ',
                'Crossref',
                'Garuda',
            ],
            chiefEditor: 'Dr. Ilham Maulana, M.Si.',
        },
        clusters: [
            {
                id: 'biodiversity-ecology',
                title: 'Biodiversitas & Konservasi Hayati',
                description:
                    'Studi keanekaragaman flora dan fauna endemik Banten, ekologi terumbu karang Selat Sunda, dan etnobotani kearifan lokal Baduy.',
                topics: [
                    'Etnobotani Tumbuhan Obat Tradisional Masyarakat Kasepuhan Banten',
                    'Inventarisasi Biodiversitas Burung Migran di Cagar Alam Pulau Dua',
                    'Kesehatan Ekosistem Terumbu Karang Pasca Erupsi Anak Krakatau',
                ],
            },
            {
                id: 'microbiology-biotech',
                title: 'Mikrobiologi & Bioteknologi Terapan',
                description:
                    'Eksplorasi bakteri dan jamur penghasil enzim industri, biofertilizer untuk pertanian organik, dan mikroba bioremediasi limbah.',
                topics: [
                    'Isolasi Bakteri Endofit Pelarut Fosfat dari Lahan Salin Pesisir',
                    'Khamir Lokal untuk Produksi Bioetanol Generasi Kedua',
                    'Konsorsium Bakteri Pendegradasi Minyak Bumi di Perairan Pelabuhan',
                ],
            },
            {
                id: 'plant-tissue-culture',
                title: 'Bioteknologi Tanaman & Kultur Jaringan',
                description:
                    'Perbanyakan massal bibit unggul tanaman langka, rekayasa genetika metabolit sekunder, dan ketahanan cekaman salinitas.',
                topics: [
                    'Kultur In Vitro Tumbuhan Gaharu dan Tanaman Obat Langka',
                    'Induksi Kalus Penghasil Senyawa Antioksidan',
                    'Seleksi Varian Somaklonal Tahan Kekeringan',
                ],
            },
        ],
        publications: [
            {
                id: 1,
                title: 'Ethnobotanical Study of Medicinal Plants Utilized by the Indigenous Baduy Community in Kanekes, Banten',
                authors: [
                    'Dr. Ilham Maulana, M.Si.',
                    'Ratna Sari, M.Sc.',
                    'Dewi Lestari',
                ],
                journalName: 'Biodiversitas Journal of Biological Diversity',
                year: 2026,
                volume: 'Vol. 27',
                issue: 'No. 3',
                indexing: 'Scopus Q2',
                doi: '10.13057/biodiv/d270318',
                doiUrl: 'https://doi.org',
                abstract:
                    'Dokumentasi komprehensif 142 spesies tumbuhan obat yang dilestarikan secara turun-temurun oleh masyarakat adat Baduy Luar dan Baduy Dalam, lengkap dengan analisis nilai Use Value (UV) dan Informant Consensus Factor (ICF).',
            },
            {
                id: 2,
                title: 'Characterization of Salt-Tolerant Rhizobacteria from Coastal Mangroves of Banten and Their Growth-Promoting Effect on Rice',
                authors: ['Ratna Sari, M.Sc.', 'Dr. Ilham Maulana, M.Si.'],
                journalName:
                    'Biosains: Jurnal Biologi dan Keanekaragaman Hayati',
                year: 2025,
                volume: 'Vol. 4',
                issue: 'No. 2',
                indexing: 'SINTA 3',
                doi: '10.15575/biosains.v4i2.67',
                doiUrl: 'https://doi.org',
                abstract:
                    'Isolat rizobakteri Pseudomonas dan Bacillus dari perakaran mangrove terbukti memproduksi hormon auksin IAA dan enzim ACC deaminase yang meningkatkan ketahanan bibit padi pada tanah bersalinitas tinggi.',
            },
        ],
        labs: [
            {
                name: 'Laboratorium Bioteknologi Molekuler & Kultur Jaringan',
                code: 'LAB-BIOTECH-MOL',
                head: 'Dr. Ilham Maulana, M.Si.',
                description:
                    'Menyediakan Laminar Air Flow (LAF) cabinet, Thermal Cycler PCR, Elektroforesis gel agarosa, autoclave, dan ruang inkubasi terkontrol.',
                focusAreas: [
                    'Plant Tissue Culture Micropropagation',
                    'PCR DNA Amplification',
                    'Microbial Molecular Identification',
                ],
            },
            {
                name: 'Laboratorium Ekologi & Biosistematika',
                code: 'LAB-EKO-SISTEMATIK',
                head: 'Ratna Sari, M.Sc.',
                description:
                    'Dilengkapi mikroskop binokuler dengan kamera digital beresolusi tinggi, herbarium basah dan kering, serta peralatan sampling lapangan.',
                focusAreas: [
                    'Herbarium & Taxonomical Identification',
                    'Environmental Biological Sampling',
                    'Microscopic Morpho-Anatomy',
                ],
            },
        ],
    },
};
