import { Head } from '@inertiajs/react';
import {
    BookOpen,
    CheckCircle2,
    HeartHandshake,
    Lock,
    MessageSquarePlus,
    Phone,
    Send,
    ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName } from '@/i18n/core';

export default function KritikSaran() {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);

    const [complaintForm, setComplaintForm] = useState({
        nama: '',
        email: '',
        tipePengaduan: 'Kritik & Saran',
        kategori: 'Layanan Akademik',
        pesan: '',
        anonim: false,
    });
    const [isSubmitted, setIsSubmitted] = useState(false);

    function handleFormSubmit(e: React.FormEvent) {
        e.preventDefault();
        setIsSubmitted(true);
        setTimeout(() => {
            setIsSubmitted(false);
            setComplaintForm({
                nama: '',
                email: '',
                tipePengaduan: 'Kritik & Saran',
                kategori: 'Layanan Akademik',
                pesan: '',
                anonim: false,
            });
        }, 5000);
    }

    return (
        <>
            <Head
                title={t(
                    `Kritik & Saran - ${facultyName}`,
                    `Feedback & Complaints - ${facultyName}`,
                )}
            />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-surface-purple via-primary to-primary/85 py-16 md:py-24 dark:from-surface-purple dark:via-[#2b0b47] dark:to-neutral-950">
                <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-brand-yellow/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-white/10 blur-3xl" />

                <div className="relative z-10 mx-auto max-w-4xl px-4 text-center md:px-6">
                    <Reveal>
                        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wider text-brand-yellow uppercase backdrop-blur-md">
                            <MessageSquarePlus className="size-3.5" />
                            {t(
                                'Kanal Aspirasi & Pengaduan',
                                'Feedback & Complaint Channel',
                            )}
                        </span>
                        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            {t(
                                'Kritik, Saran & Pengaduan Layanan',
                                'Feedback, Suggestions & Service Complaints',
                            )}
                        </h1>
                        <p className="mx-auto mt-4 max-w-2xl text-base text-white/85 md:text-lg">
                            {t(
                                `Sampaikan masukan, kritik membangun, atau laporan layanan untuk mendukung peningkatan mutu ${facultyName}.`,
                                `Share your input, constructive feedback, or service reports to support continuous quality improvement at ${facultyName}.`,
                            )}
                        </p>
                    </Reveal>
                </div>
            </section>

            {/* Konten Utama */}
            <main className="bg-muted/25 py-12 md:py-20 dark:bg-background">
                <div className="mx-auto max-w-7xl space-y-16 px-4 md:px-6">
                    {/* Tiga Kanal Utama: PPID, WBS, PPKS */}
                    <div className="grid gap-6 md:grid-cols-3">
                        {/* PPID */}
                        <Reveal delay={0.05}>
                            <div className="flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
                                <div>
                                    <div className="mb-3 inline-flex size-11 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                                        <BookOpen className="size-5" />
                                    </div>
                                    <h3 className="text-lg font-bold text-foreground">
                                        {t(
                                            'Layanan PPID Fakultas',
                                            'Faculty PPID Service',
                                        )}
                                    </h3>
                                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                        {t(
                                            'Pejabat Pengelola Informasi dan Dokumentasi (PPID) menjamin hak publik untuk memperoleh informasi yang transparan dan akuntabel sesuai UU KIP No. 14 Tahun 2008.',
                                            'The Information & Documentation Officer (PPID) upholds the public right to transparent and accountable information in compliance with Public Information Disclosure Law No. 14/2008.',
                                        )}
                                    </p>
                                </div>
                                <div className="mt-6 border-t border-border/70 pt-3">
                                    <span className="block text-[11px] font-semibold text-muted-foreground">
                                        Email: ppid.fst@uinbanten.ac.id
                                    </span>
                                </div>
                            </div>
                        </Reveal>

                        {/* WBS */}
                        <Reveal delay={0.1}>
                            <div className="flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
                                <div>
                                    <div className="mb-3 inline-flex size-11 items-center justify-center rounded-xl bg-amber-50 font-bold text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                                        <ShieldAlert className="size-5" />
                                    </div>
                                    <h3 className="text-lg font-bold text-foreground">
                                        Whistleblowing System (WBS)
                                    </h3>
                                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                        {t(
                                            'Kanal pelaporan dugaan penyimpangan, maladministrasi, atau pungutan liar dengan perlindungan kerahasiaan identitas pelapor (*whistleblower protection*).',
                                            'Reporting channel for suspected misconduct, maladministration, or extortion with strict confidentiality and whistleblower protection.',
                                        )}
                                    </p>
                                </div>
                                <div className="mt-6 border-t border-border/70 pt-3">
                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 dark:text-amber-400">
                                        <Lock className="size-3" />
                                        {t(
                                            '100% Identitas Terlindungi & Rahasia',
                                            '100% Protected & Confidential Identity',
                                        )}
                                    </span>
                                </div>
                            </div>
                        </Reveal>

                        {/* Satgas PPKS */}
                        <Reveal delay={0.15}>
                            <div className="flex h-full flex-col justify-between rounded-2xl border border-primary/30 bg-primary-soft/30 p-6 shadow-sm">
                                <div>
                                    <div className="mb-3 inline-flex size-11 items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground">
                                        <HeartHandshake className="size-5" />
                                    </div>
                                    <h3 className="text-lg font-bold text-foreground">
                                        {t(
                                            'Satgas PPKS Kampus',
                                            'Campus PPKS Task Force',
                                        )}
                                    </h3>
                                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                        {t(
                                            'Pencegahan dan Penanganan Kekerasan Seksual. Menyediakan pendampingan psikologis, medis, dan advokasi hukum dengan ruang aman dan tanpa stigma.',
                                            'Prevention and Handling of Sexual Violence. Provides psychological support, medical care, and legal advocacy in a safe, stigma-free space.',
                                        )}
                                    </p>
                                </div>
                                <div className="mt-6 border-t border-primary/20 pt-3">
                                    <a
                                        href="https://wa.me/6281234567890?text=Halo%20Satgas%20PPKS%20FST"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                                    >
                                        <Phone className="size-3.5" />
                                        <span>
                                            {t(
                                                'Hotline Darurat PPKS: 0812-3456-7890',
                                                'PPKS Emergency Hotline: 0812-3456-7890',
                                            )}
                                        </span>
                                    </a>
                                </div>
                            </div>
                        </Reveal>
                    </div>

                    {/* Formulir Pengaduan, Kritik & Saran */}
                    <section>
                        <Reveal>
                            <div className="overflow-hidden rounded-3xl border border-border/80 bg-card p-6 shadow-sm md:p-10">
                                <div className="mb-6">
                                    <span className="text-xs font-bold tracking-widest text-primary uppercase">
                                        {t(
                                            'Kanal Aspirasi & Pengaduan',
                                            'Feedback & Complaint Channel',
                                        )}
                                    </span>
                                    <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                        {t(
                                            'Kirimkan Masukan, Kritik, atau Laporan Anda',
                                            'Submit Your Feedback, Suggestions, or Report',
                                        )}
                                    </h2>
                                    <p className="mt-2 text-xs text-muted-foreground md:text-sm">
                                        {t(
                                            `Setiap masukan sangat berharga bagi kami untuk terus meningkatkan mutu pelayanan akademik dan kebersihan birokrasi di lingkungan ${facultyName}.`,
                                            `Every input is invaluable in helping us continuously improve academic service quality and clean governance within the ${facultyName}.`,
                                        )}
                                    </p>
                                </div>

                                {isSubmitted ? (
                                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-500/30 dark:bg-emerald-500/15">
                                        <CheckCircle2 className="mx-auto mb-2 size-12 text-emerald-600 dark:text-emerald-400" />
                                        <h3 className="text-lg font-bold text-emerald-900 dark:text-emerald-200">
                                            {t(
                                                'Terima Kasih, Laporan Berhasil Dikirim!',
                                                'Thank You, Your Submission Was Received!',
                                            )}
                                        </h3>
                                        <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">
                                            {t(
                                                'Pengaduan / aspirasi Anda telah masuk ke sistem dan akan ditindaklanjuti oleh Tim Pengawasan Layanan FST dalam 1–2 hari kerja.',
                                                'Your report / feedback has been logged and will be followed up by the FST Service Oversight Team within 1–2 business days.',
                                            )}
                                        </p>
                                    </div>
                                ) : (
                                    <form
                                        onSubmit={handleFormSubmit}
                                        className="space-y-4"
                                    >
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <label className="mb-1 block text-xs font-bold text-foreground">
                                                    {t(
                                                        'Nama Lengkap',
                                                        'Full Name',
                                                    )}
                                                </label>
                                                <input
                                                    type="text"
                                                    disabled={
                                                        complaintForm.anonim
                                                    }
                                                    value={
                                                        complaintForm.anonim
                                                            ? t(
                                                                  'Anonim (Dirahasiakan)',
                                                                  'Anonymous (Protected)',
                                                              )
                                                            : complaintForm.nama
                                                    }
                                                    onChange={(e) =>
                                                        setComplaintForm({
                                                            ...complaintForm,
                                                            nama: e.target
                                                                .value,
                                                        })
                                                    }
                                                    placeholder={t(
                                                        'Nama Anda...',
                                                        'Your name...',
                                                    )}
                                                    required={
                                                        !complaintForm.anonim
                                                    }
                                                    className="h-10 w-full rounded-xl border border-input bg-background/70 px-3.5 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:bg-background"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-1 block text-xs font-bold text-foreground">
                                                    {t(
                                                        'Alamat Email / Nomor Kontak',
                                                        'Email Address / Contact Number',
                                                    )}
                                                </label>
                                                <input
                                                    type="text"
                                                    value={complaintForm.email}
                                                    onChange={(e) =>
                                                        setComplaintForm({
                                                            ...complaintForm,
                                                            email: e.target
                                                                .value,
                                                        })
                                                    }
                                                    placeholder="email@uinbanten.ac.id / WhatsApp..."
                                                    required
                                                    className="h-10 w-full rounded-xl border border-input bg-background/70 px-3.5 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:bg-background"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <label className="mb-1 block text-xs font-bold text-foreground">
                                                    {t(
                                                        'Jenis Laporan',
                                                        'Report Type',
                                                    )}
                                                </label>
                                                <select
                                                    value={
                                                        complaintForm.tipePengaduan
                                                    }
                                                    onChange={(e) =>
                                                        setComplaintForm({
                                                            ...complaintForm,
                                                            tipePengaduan:
                                                                e.target.value,
                                                        })
                                                    }
                                                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-xs text-foreground outline-none focus:border-primary"
                                                >
                                                    <option value="Kritik & Saran">
                                                        {t(
                                                            'Kritik & Saran Perbaikan Layanan',
                                                            'Feedback & Service Improvement Suggestions',
                                                        )}
                                                    </option>
                                                    <option value="Pengaduan Layanan">
                                                        {t(
                                                            'Keluhan Keterlambatan Layanan',
                                                            'Service Delay Complaint',
                                                        )}
                                                    </option>
                                                    <option value="WBS / Gratifikasi">
                                                        {t(
                                                            'Laporan Dugaan Pungli / WBS',
                                                            'Extortion / Whistleblowing Report',
                                                        )}
                                                    </option>
                                                    <option value="Permohonan Informasi">
                                                        {t(
                                                            'Permohonan Informasi Publik (PPID)',
                                                            'Public Information Request (PPID)',
                                                        )}
                                                    </option>
                                                </select>
                                            </div>

                                            <div>
                                                <label className="mb-1 block text-xs font-bold text-foreground">
                                                    {t(
                                                        'Kategori Bidang',
                                                        'Department Category',
                                                    )}
                                                </label>
                                                <select
                                                    value={
                                                        complaintForm.kategori
                                                    }
                                                    onChange={(e) =>
                                                        setComplaintForm({
                                                            ...complaintForm,
                                                            kategori:
                                                                e.target.value,
                                                        })
                                                    }
                                                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-xs text-foreground outline-none focus:border-primary"
                                                >
                                                    <option value="Layanan Akademik">
                                                        {t(
                                                            'Layanan Tata Usaha & Akademik',
                                                            'Academic & Administrative Services',
                                                        )}
                                                    </option>
                                                    <option value="Sarana & Lab">
                                                        {t(
                                                            'Fasilitas Kelas & Laboratorium',
                                                            'Classroom & Laboratory Facilities',
                                                        )}
                                                    </option>
                                                    <option value="Kemahasiswaan">
                                                        {t(
                                                            'Kegiatan Kemahasiswaan & Ormawa',
                                                            'Student Affairs & Organizations',
                                                        )}
                                                    </option>
                                                    <option value="Keuangan & UKT">
                                                        {t(
                                                            'Layanan Keuangan & UKT',
                                                            'Finance & Tuition (UKT) Services',
                                                        )}
                                                    </option>
                                                </select>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-xs font-bold text-foreground">
                                                {t(
                                                    'Uraian Laporan / Saran',
                                                    'Report / Feedback Details',
                                                )}
                                            </label>
                                            <textarea
                                                rows={4}
                                                value={complaintForm.pesan}
                                                onChange={(e) =>
                                                    setComplaintForm({
                                                        ...complaintForm,
                                                        pesan: e.target.value,
                                                    })
                                                }
                                                placeholder={t(
                                                    'Sampaikan pesan, keluhan, kronologi, atau saran perbaikan Anda secara terperinci...',
                                                    'Provide detailed feedback, complaint chronology, or improvement suggestions...',
                                                )}
                                                required
                                                className="w-full rounded-xl border border-input bg-background/70 p-3.5 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:bg-background"
                                            />
                                        </div>

                                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                                            <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                                                <input
                                                    type="checkbox"
                                                    checked={
                                                        complaintForm.anonim
                                                    }
                                                    onChange={(e) =>
                                                        setComplaintForm({
                                                            ...complaintForm,
                                                            anonim: e.target
                                                                .checked,
                                                        })
                                                    }
                                                    className="rounded text-primary focus:ring-primary"
                                                />
                                                <span>
                                                    {t(
                                                        'Kirim sebagai Pelapor Anonim (Nama Dirahasiakan)',
                                                        'Submit Anonymously (Name Protected)',
                                                    )}
                                                </span>
                                            </label>

                                            <button
                                                type="submit"
                                                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
                                            >
                                                <Send className="size-3.5" />
                                                <span>
                                                    {t(
                                                        'Kirim Laporan / Masukan',
                                                        'Submit Report / Feedback',
                                                    )}
                                                </span>
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>
                        </Reveal>
                    </section>
                </div>
            </main>
        </>
    );
}
