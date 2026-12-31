import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

type DnaAtomEmblemProps = {
    className?: string;
    stageClassName?: string;
    /** Mode dekoratif di latar tajuk halaman (non-interaktif dan disembunyikan dari screen reader). */
    decorative?: boolean;
};

const LOOP_SECONDS = 12;
const TAU = Math.PI * 2;

/**
 * Emblem 3D interaktif (Roda Gigi + DNA + Orbit Atom + Sirkuit) dengan loop 12 detik mulus.
 * - Library `three` dimuat secara dinamis agar tidak membebani bundle halaman lain.
 * - Warna disesuaikan ke palet FST (ungu, emas, dan perak) dengan latar transparan.
 * - Otomatis menjeda animasi saat elemen di luar viewport atau pengguna memilih reduce-motion.
 */
export function DnaAtomEmblem({
    className,
    stageClassName,
    decorative = false,
}: DnaAtomEmblemProps) {
    const stageRef = useRef<HTMLDivElement>(null);
    const inViewRef = useRef(true);

    useEffect(() => {
        const container = stageRef.current;
        if (!container) {
            return;
        }

        const reduceMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        let disposed = false;
        let initialized = false;
        let rafId = 0;
        let visibilityObserver: ResizeObserver | null = null;
        let resizeObserver: ResizeObserver | null = null;
        let intersectionObserver: IntersectionObserver | null = null;
        let cleanupScene: (() => void) | null = null;

        const initScene = () => {
            if (initialized || disposed || !stageRef.current) {
                return;
            }
            const rect = container.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) {
                return;
            }
            initialized = true;
            visibilityObserver?.disconnect();
            visibilityObserver = null;

            void import('three').then((THREE) => {
            if (disposed || !stageRef.current) {
                return;
            }

            let renderer: InstanceType<typeof THREE.WebGLRenderer>;
            try {
                renderer = new THREE.WebGLRenderer({
                    antialias: !decorative,
                    alpha: true,
                    powerPreference: 'default',
                });
            } catch {
                return;
            }

            const maxDpr = decorative ? 1 : 1.5;
            renderer.setPixelRatio(
                Math.min(window.devicePixelRatio || 1, maxDpr),
            );
            renderer.domElement.className = 'block size-full';
            container.appendChild(renderer.domElement);

            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
            camera.position.set(0, 0, 9.6);

            scene.add(new THREE.AmbientLight(0xffffff, 0.85));
            const key = new THREE.DirectionalLight(0xffffff, 1.0);
            key.position.set(4, 6, 8);
            scene.add(key);
            const rim = new THREE.PointLight(0xc084fc, 1.1, 40);
            rim.position.set(-6, -3, 6);
            scene.add(rim);

            const geometries: { dispose: () => void }[] = [];
            const materials: { dispose: () => void }[] = [];

            const trackGeo = <T extends { dispose: () => void }>(g: T): T => {
                geometries.push(g);
                return g;
            };
            const mat = (
                color: number,
                opts?: {
                    metalness?: number;
                    roughness?: number;
                    emissive?: number;
                    emissiveIntensity?: number;
                },
            ) => {
                const m = new THREE.MeshStandardMaterial({
                    color,
                    metalness: 0.55,
                    roughness: 0.28,
                    ...opts,
                });
                materials.push(m);
                return m;
            };

            const PURPLE_DEEP = 0x3b0764;
            const PURPLE = 0x6d28d9;
            const VIOLET = 0x9333ea;
            const LAVENDER = 0xa855f7;
            const GOLD = 0xf5b800;
            const SILVER = 0xcbd5e1;

            const atom = new THREE.Group();
            scene.add(atom);

            /* Roda gigi (Teknik / Rekayasa) */
            const gear = new THREE.Group();
            gear.position.z = -0.45;
            atom.add(gear);
            {
                const teeth = 12;
                const rIn = 1.45;
                const rOut = 1.62;
                const hole = 1.25;
                const step = TAU / teeth;
                const sh = new THREE.Shape();

                for (let i = 0; i < teeth; i++) {
                    const a = i * step;
                    const pts: [number, number][] = [
                        [rIn, a - 0.17],
                        [rOut, a - 0.1],
                        [rOut, a + 0.1],
                        [rIn, a + 0.17],
                    ];
                    pts.forEach((p, j) => {
                        const x = p[0] * Math.cos(p[1]);
                        const y = p[0] * Math.sin(p[1]);
                        if (i === 0 && j === 0) {
                            sh.moveTo(x, y);
                        } else {
                            sh.lineTo(x, y);
                        }
                    });
                }

                const h = new THREE.Path();
                h.absarc(0, 0, hole, 0, TAU, true);
                sh.holes.push(h);

                const g = trackGeo(
                    new THREE.ExtrudeGeometry(sh, {
                        depth: 0.3,
                        bevelEnabled: true,
                        bevelSize: 0.04,
                        bevelThickness: 0.04,
                        bevelSegments: 2,
                    }),
                );
                g.translate(0, 0, -0.15);
                gear.add(
                    new THREE.Mesh(
                        g,
                        mat(PURPLE_DEEP, { metalness: 0.45, roughness: 0.35 }),
                    ),
                );
            }

            /* DNA double-helix */
            const dna = new THREE.Group();
            atom.add(dna);
            {
                const R = 0.42;
                const L = 3.6;
                const turns = 1.5;
                const k = (TAU * turns) / L;

                [0, Math.PI].forEach((ph, idx) => {
                    const pts = [];
                    for (let i = 0; i <= 120; i++) {
                        const y = -L / 2 + (L * i) / 120;
                        pts.push(
                            new THREE.Vector3(
                                R * Math.cos(k * y + ph),
                                y,
                                R * Math.sin(k * y + ph),
                            ),
                        );
                    }
                    const tubeGeo = trackGeo(
                        new THREE.TubeGeometry(
                            new THREE.CatmullRomCurve3(pts),
                            240,
                            0.09,
                            12,
                            false,
                        ),
                    );
                    dna.add(
                        new THREE.Mesh(
                            tubeGeo,
                            mat(idx ? PURPLE : LAVENDER, {
                                emissive: idx ? 0x4c1d95 : 0x7e22ce,
                                emissiveIntensity: 0.35,
                            }),
                        ),
                    );
                });

                const rungGeo = trackGeo(
                    new THREE.CylinderGeometry(0.04, 0.04, 2 * R, 10),
                );
                for (let i = 0; i < 16; i++) {
                    const y = -L / 2 + 0.2 + ((L - 0.4) * i) / 15;
                    const r = new THREE.Mesh(
                        rungGeo,
                        mat(i % 2 ? GOLD : VIOLET, {
                            emissive: i % 2 ? 0xb45309 : 0x581c87,
                            emissiveIntensity: 0.2,
                        }),
                    );
                    r.rotation.z = Math.PI / 2;
                    const holder = new THREE.Group();
                    holder.position.y = y;
                    holder.add(r);
                    holder.rotation.y = -k * y;
                    dna.add(holder);
                }
            }

            /* Orbit + elektron */
            const rings: {
                electron: InstanceType<typeof THREE.Mesh>;
                phase: number;
                dir: number;
            }[] = [];

            const orbitConfigs: [number, number, number][] = [
                [Math.PI / 2, 0.35, LAVENDER],
                [Math.PI / 6, -0.3, PURPLE],
                [(5 * Math.PI) / 6, 0.3, VIOLET],
            ];
            const arcGeo = trackGeo(
                new THREE.TorusGeometry(1, 0.06, 16, 96, Math.PI),
            );
            const electronGeo = trackGeo(new THREE.SphereGeometry(0.2, 32, 32));

            orbitConfigs.forEach((cfg, i) => {
                const holder = new THREE.Group();
                holder.rotation.z = cfg[0];
                atom.add(holder);

                const tilt = new THREE.Group();
                tilt.rotation.x = cfg[1];
                holder.add(tilt);

                const ell = new THREE.Group();
                ell.scale.set(2.3, 0.85, 1);
                tilt.add(ell);

                const a1 = new THREE.Mesh(
                    arcGeo,
                    mat(cfg[2], { emissive: cfg[2], emissiveIntensity: 0.2 }),
                );
                const a2 = new THREE.Mesh(
                    arcGeo,
                    mat(SILVER, { metalness: 0.85, roughness: 0.25 }),
                );
                a2.rotation.z = Math.PI;
                ell.add(a1, a2);

                const electron = new THREE.Mesh(
                    electronGeo,
                    mat(i === 0 ? GOLD : VIOLET, {
                        metalness: 0.35,
                        roughness: 0.15,
                        emissive: i === 0 ? 0xd97706 : 0x6d28d9,
                        emissiveIntensity: 0.55,
                    }),
                );
                tilt.add(electron);

                rings.push({
                    electron,
                    phase: (i * TAU) / 3 + 0.4,
                    dir: i % 2 ? 1 : -1,
                });
            });

            /* Jalur sirkuit (Teknologi) */
            const nodes: {
                m: InstanceType<typeof THREE.MeshStandardMaterial>;
                ph: number;
            }[] = [];
            {
                const traceMat = mat(VIOLET, {
                    emissive: LAVENDER,
                    emissiveIntensity: 0.3,
                });
                const nodeGeo = trackGeo(
                    new THREE.TorusGeometry(0.1, 0.035, 12, 32),
                );
                const seg = (
                    a: InstanceType<typeof THREE.Vector3>,
                    b: InstanceType<typeof THREE.Vector3>,
                ) => {
                    const d = new THREE.Vector3().subVectors(b, a);
                    const s = new THREE.Mesh(
                        trackGeo(
                            new THREE.CylinderGeometry(
                                0.028,
                                0.028,
                                d.length(),
                                8,
                            ),
                        ),
                        traceMat,
                    );
                    s.position.copy(a).add(b).multiplyScalar(0.5);
                    s.quaternion.setFromUnitVectors(
                        new THREE.Vector3(0, 1, 0),
                        d.clone().normalize(),
                    );
                    return s;
                };
                const vec = (x: number, y: number) =>
                    new THREE.Vector3(x, y, 0.1);
                const paths: [number, number][][] = [
                    [
                        [0.5, 0.4],
                        [0.75, 0.4],
                        [0.95, 0.75],
                    ],
                    [
                        [0.5, 0],
                        [1.0, 0],
                    ],
                    [
                        [0.55, -0.45],
                        [0.75, -0.45],
                        [0.95, -0.78],
                    ],
                ];
                const ends: [number, number][] = [
                    [0.95, 0.85],
                    [1.1, 0],
                    [0.95, -0.88],
                ];

                [-1, 1].forEach((side) => {
                    paths.forEach((p, i) => {
                        for (let j = 0; j < p.length - 1; j++) {
                            atom.add(
                                seg(
                                    vec(side * p[j][0], p[j][1]),
                                    vec(side * p[j + 1][0], p[j + 1][1]),
                                ),
                            );
                        }
                        const nm = mat(GOLD, {
                            emissive: GOLD,
                            emissiveIntensity: 0.45,
                        });
                        const n = new THREE.Mesh(nodeGeo, nm);
                        n.position.copy(vec(side * ends[i][0], ends[i][1]));
                        atom.add(n);
                        nodes.push({
                            m: nm,
                            ph: i * 0.9 + (side > 0 ? 0.5 : 0),
                        });
                    });
                });
            }

            const renderFrame = (u: number) => {
                const s = Math.sin(TAU * u);
                const c = Math.cos(TAU * u);
                atom.rotation.y = 0.55 * s;
                atom.rotation.x = 0.22 * c;
                gear.rotation.z = (-u * TAU) / 6;
                dna.rotation.y = u * TAU;
                rings.forEach((r) => {
                    const th = r.phase + r.dir * u * TAU * 2;
                    r.electron.position.set(
                        2.3 * Math.cos(th),
                        0.85 * Math.sin(th),
                        0,
                    );
                });
                nodes.forEach((n) => {
                    n.m.emissiveIntensity =
                        0.35 + 0.45 * Math.sin(TAU * 2 * u + n.ph * 2);
                });
                renderer.render(scene, camera);
            };

            const resize = () => {
                const w = container.clientWidth;
                const h = container.clientHeight;
                if (w === 0 || h === 0) {
                    return;
                }
                renderer.setSize(w, h, false);
                camera.aspect = w / h;
                camera.position.z =
                    w / h < 0.9 ? (9.6 / Math.max(w / h, 0.55)) * 0.9 : 9.6;
                camera.updateProjectionMatrix();
                renderFrame(elapsed / LOOP_SECONDS);
            };

            let elapsed = 0;
            let last = performance.now();

            resizeObserver = new ResizeObserver(resize);
            resizeObserver.observe(container);
            resize();

            intersectionObserver = new IntersectionObserver(
                (entries) => {
                    inViewRef.current = entries[0]?.isIntersecting ?? true;
                    last = performance.now();
                },
                { threshold: 0.05 },
            );
            intersectionObserver.observe(container);

            renderFrame(0);

            if (reduceMotion) {
                cleanupScene = () => {
                    resizeObserver?.disconnect();
                    intersectionObserver?.disconnect();
                    geometries.forEach((g) => g.dispose());
                    materials.forEach((m) => m.dispose());
                    renderer.dispose();
                    if (renderer.domElement.parentNode === container) {
                        container.removeChild(renderer.domElement);
                    }
                };
                return;
            }

            const FRAME_INTERVAL_MS = 1000 / 30;
            let lastFrameTime = performance.now();

            const tick = (now: number) => {
                if (disposed) {
                    return;
                }
                rafId = window.requestAnimationFrame(tick);

                if (document.hidden || !inViewRef.current) {
                    last = now;
                    return;
                }

                if (now - lastFrameTime < FRAME_INTERVAL_MS) {
                    return;
                }
                lastFrameTime = now;

                const dt = Math.min((now - last) / 1000, 0.1);
                last = now;
                elapsed = (elapsed + dt) % LOOP_SECONDS;
                renderFrame(elapsed / LOOP_SECONDS);
            };
            rafId = window.requestAnimationFrame(tick);

            cleanupScene = () => {
                window.cancelAnimationFrame(rafId);
                resizeObserver?.disconnect();
                intersectionObserver?.disconnect();
                geometries.forEach((g) => g.dispose());
                materials.forEach((m) => m.dispose());
                renderer.dispose();
                if (renderer.domElement.parentNode === container) {
                    container.removeChild(renderer.domElement);
                }
            };
            });
        };

        // Hanya unduh `three` & inisialisasi WebGL jika container benar-benar tampil (tidak `hidden` di HP)
        const initialRect = container.getBoundingClientRect();
        if (initialRect.width > 0 && initialRect.height > 0) {
            initScene();
        } else {
            visibilityObserver = new ResizeObserver(() => {
                initScene();
            });
            visibilityObserver.observe(container);
        }

        return () => {
            disposed = true;
            visibilityObserver?.disconnect();
            cleanupScene?.();
        };
    }, []);

    return (
        <div
            className={cn(
                'relative mx-auto flex w-full max-w-4xl flex-col items-center',
                className,
            )}
        >
            <div
                ref={stageRef}
                role={decorative ? undefined : 'img'}
                aria-hidden={decorative || undefined}
                aria-label={
                    decorative
                        ? undefined
                        : 'Ilustrasi 3D Emblem Sains dan Teknologi (Roda Gigi, DNA, Orbit Atom, dan Sirkuit)'
                }
                className={cn(
                    'h-[320px] w-full sm:h-[400px] md:h-[460px]',
                    stageClassName,
                )}
            />
        </div>
    );
}
