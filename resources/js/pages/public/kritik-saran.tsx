import { Head, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    BookOpen,
    CheckCircle2,
    HeartHandshake,
    Lock,
    Phone,
    Send,
    ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { useLanguage } from '@/hooks/use-language';
import { getFacultyName } from '@/i18n/core';

export function isValidEmailOrPhone(raw: string): boolean {
    const value = raw.trim();
    if (!value) {
        return false;
    }

    // Mode 1: Format Email
    if (value.includes('@') || /[a-zA-Z]/.test(value)) {
        if (value.includes('..') || /\s/.test(value)) {
            return false;
        }

        return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value);
    }

    // Mode 2: Format Nomor Telepon / WhatsApp
    if (!/^[0-9+\s()-]+$/.test(value)) {
        return false;
    }

    const normalized = value.replace(/[\s()-]+/g, '');
    const isIndoOrIntl =
        /^(?:\+?62|0)[1-9][0-9]{8,13}$/.test(normalized) ||
        /^\+[1-9][0-9]{8,14}$/.test(normalized);

    if (!isIndoOrIntl) {
        return false;
    }

    const digitsOnly = normalized.replace(/^\+/, '');
    if (/^(?:62|0)(?:\d)?(\d)\1{7,}$/.test(digitsOnly)) {
        return false;
    }

    return true;
}

export default function KritikSaran() {
    const { language, t } = useLanguage();
    const facultyName = getFacultyName(language);

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            name: '',
            email: '',
            report_type: 'Kritik & Saran',
            department_category: 'Layanan Akademik',
            message: '',
            is_anonymous: false,
        });

    const [isSubmitted, setIsSubmitted] = useState(false);
    const [contactTouched, setContactTouched] = useState(false);
    const [submitAttempted, setSubmitAttempted] = useState(false);

    const trimmedEmail = data.email.trim();
    const isContactValid = isValidEmailOrPhone(data.email);
    const showContactError =
        (contactTouched || submitAttempted || trimmedEmail.length > 0) &&
        trimmedEmail.length > 0 &&
        !isContactValid;

    const isNameFilled = data.is_anonymous || data.name.trim().length > 0;
    const isMessageFilled = data.message.trim().length > 0;
    const isFormComplete =
        isNameFilled &&
        trimmedEmail.length > 0 &&
        isContactValid &&
        Boolean(data.report_type) &&
        Boolean(data.department_category) &&
        isMessageFilled;

    function handleFormSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSubmitAttempted(true);
        setContactTouched(true);

        if (!isFormComplete || processing) {
            return;
        }

        post('/kritik-saran', {
            preserveScroll: true,
            onSuccess: () => {
                setIsSubmitted(true);
                reset();
                clearErrors();
                setContactTouched(false);
                setSubmitAttempted(false);
                setTimeout(() => {
                    setIsSubmitted(false);
                }, 5000);
            },
        });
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
            <section className="relative overflow-hidden bg-gradient-to-br from-surface-purple via-primary to-primary/85 py-7 sm:py-10 md:py-16 dark:from-surface-purple dark:via-[#2b0b47] dark:to-neutral-950">
                <div className="relative z-10 mx-auto max-w-4xl px-4 text-center md:px-6">
                    <Reveal disableOnMobile>
                        <h1 className="text-2xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                            {t(
                                'Kritik, Saran & Pengaduan Layanan',
                                'Feedback, Suggestions & Service Complaints',
                            )}
                        </h1>
                        <p className="mx-auto mt-2 max-w-2xl text-[11px] leading-snug text-white/85 sm:mt-4 sm:text-base sm:leading-relaxed md:text-lg">
                            {t(
                                `Sampaikan masukan, kritik membangun, atau laporan layanan untuk mendukung peningkatan mutu ${facultyName}.`,
                                `Share your input, constructive feedback, or service reports to support continuous quality improvement at ${facultyName}.`,
                            )}
                        </p>
                    </Reveal>
                </div>
            </section>

            {/* Konten Utama */}
            <main className="bg-muted/25 py-7 sm:py-9 md:py-12 dark:bg-background">
                <div className="mx-auto max-w-7xl space-y-8 px-4 sm:space-y-10 md:px-6">
                    {/* Tiga Kanal Utama: PPID, WBS, PPKS */}
                    <div className="grid gap-3.5 sm:gap-6 md:grid-cols-3">
                        {/* PPID */}
                        <Reveal disableOnMobile delay={0.05}>
                            <div className="flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-6">
                                <div>
                                    <div className="mb-2.5 inline-flex size-9 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600 sm:mb-3 sm:size-11 dark:bg-blue-500/15 dark:text-blue-400">
                                        <BookOpen className="size-4 sm:size-5" />
                                    </div>
                                    <h3 className="text-base font-bold text-foreground sm:text-lg">
                                        {t(
                                            'Layanan PPID Fakultas',
                                            'Faculty PPID Service',
                                        )}
                                    </h3>
                                    <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground sm:mt-2 sm:text-xs sm:leading-relaxed">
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
                        <Reveal disableOnMobile delay={0.1}>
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
                                            'Kanal pelaporan dugaan penyimpangan, maladministrasi, atau pungutan liar dengan perlindungan kerahasiaan identitas pelapor (whistleblower protection).',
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
                        <Reveal disableOnMobile delay={0.15}>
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
                        <Reveal disableOnMobile>
                            <div className="overflow-hidden rounded-3xl border border-border/80 bg-card p-6 shadow-sm md:p-10">
                                <div className="mb-6">
                                    <span className="text-xs font-bold tracking-widest text-primary uppercase">
                                        {t(
                                            'Kanal Aspirasi & Pengaduan',
                                            'Feedback & Complaint Channel',
                                        )}
                                    </span>
                                    <h2 className="mt-1 text-2xl font-bold tracking-tight text-amber-600 md:text-3xl dark:text-brand-yellow">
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
                                                'Pengaduan / aspirasi Anda telah tersimpan ke database sistem dan akan ditindaklanjuti oleh Tim Pengawasan Layanan FST dalam 1–2 hari kerja.',
                                                'Your report / feedback has been saved to the system database and will be followed up by the FST Service Oversight Team within 1–2 business days.',
                                            )}
                                        </p>
                                    </div>
                                ) : (
                                    <form
                                        onSubmit={handleFormSubmit}
                                        className="space-y-4"
                                        noValidate
                                    >
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <label className="mb-1 block text-xs font-bold text-foreground">
                                                    {t(
                                                        'Nama Lengkap',
                                                        'Full Name',
                                                    )}{' '}
                                                    {!data.is_anonymous && (
                                                        <span className="text-destructive">
                                                            *
                                                        </span>
                                                    )}
                                                </label>
                                                <input
                                                    type="text"
                                                    disabled={
                                                        data.is_anonymous
                                                    }
                                                    value={
                                                        data.is_anonymous
                                                            ? t(
                                                                  'Anonim (Dirahasiakan)',
                                                                  'Anonymous (Protected)',
                                                              )
                                                            : data.name
                                                    }
                                                    onChange={(e) => {
                                                        setData(
                                                            'name',
                                                            e.target.value,
                                                        );
                                                        clearErrors('name');
                                                    }}
                                                    placeholder={t(
                                                        'Nama Anda...',
                                                        'Your name...',
                                                    )}
                                                    required={
                                                        !data.is_anonymous
                                                    }
                                                    className="h-10 w-full rounded-xl border border-input bg-background/70 px-3.5 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:bg-background disabled:opacity-60"
                                                />
                                                {(errors.name ||
                                                    (submitAttempted &&
                                                        !isNameFilled)) && (
                                                    <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-destructive">
                                                        <AlertCircle className="size-3 shrink-0" />
                                                        <span>
                                                            {errors.name ??
                                                                t(
                                                                    'Nama lengkap wajib diisi (atau centang opsi Anonim).',
                                                                    'Full name is required (or check the Anonymous option).',
                                                                )}
                                                        </span>
                                                    </p>
                                                )}
                                            </div>

                                            <div>
                                                <label className="mb-1 block text-xs font-bold text-foreground">
                                                    {t(
                                                        'Alamat Email / Nomor Kontak',
                                                        'Email Address / Contact Number',
                                                    )}{' '}
                                                    <span className="text-destructive">
                                                        *
                                                    </span>
                                                </label>
                                                <input
                                                    type="text"
                                                    inputMode="email"
                                                    value={data.email}
                                                    onChange={(e) => {
                                                        setData(
                                                            'email',
                                                            e.target.value,
                                                        );
                                                        clearErrors('email');
                                                    }}
                                                    onBlur={() =>
                                                        setContactTouched(true)
                                                    }
                                                    placeholder="nama@uinbanten.ac.id / 081234567890"
                                                    required
                                                    aria-invalid={
                                                        showContactError ||
                                                        Boolean(errors.email)
                                                    }
                                                    className={`h-10 w-full rounded-xl border bg-background/70 px-3.5 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:bg-background ${
                                                        showContactError ||
                                                        errors.email
                                                            ? 'border-destructive focus:border-destructive'
                                                            : 'border-input focus:border-primary'
                                                    }`}
                                                />
                                                {errors.email ||
                                                showContactError ? (
                                                    <p className="mt-1 flex items-start gap-1 text-[11px] font-medium text-destructive">
                                                        <AlertCircle className="mt-0.5 size-3 shrink-0" />
                                                        <span>
                                                            {errors.email ??
                                                                t(
                                                                    'Format tidak valid. Gunakan email aktif (mis. nama@uinbanten.ac.id) atau nomor HP/WhatsApp (10–15 digit).',
                                                                    'Invalid format. Use a valid email (e.g. name@uinbanten.ac.id) or active phone/WhatsApp number (10–15 digits).',
                                                                )}
                                                        </span>
                                                    </p>
                                                ) : (
                                                    <p className="mt-1 text-[11px] text-muted-foreground">
                                                        {t(
                                                            'Isi dengan email valid atau nomor WhatsApp/HP aktif (10–15 digit).',
                                                            'Enter a valid email address or active phone/WhatsApp number (10–15 digits).',
                                                        )}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <label className="mb-1 block text-xs font-bold text-foreground">
                                                    {t(
                                                        'Jenis Laporan',
                                                        'Report Type',
                                                    )}{' '}
                                                    <span className="text-destructive">
                                                        *
                                                    </span>
                                                </label>
                                                <select
                                                    value={data.report_type}
                                                    onChange={(e) => {
                                                        setData(
                                                            'report_type',
                                                            e.target.value,
                                                        );
                                                        clearErrors(
                                                            'report_type',
                                                        );
                                                    }}
                                                    required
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
                                                    )}{' '}
                                                    <span className="text-destructive">
                                                        *
                                                    </span>
                                                </label>
                                                <select
                                                    value={
                                                        data.department_category
                                                    }
                                                    onChange={(e) => {
                                                        setData(
                                                            'department_category',
                                                            e.target.value,
                                                        );
                                                        clearErrors(
                                                            'department_category',
                                                        );
                                                    }}
                                                    required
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
                                                )}{' '}
                                                <span className="text-destructive">
                                                    *
                                                </span>
                                            </label>
                                            <textarea
                                                rows={4}
                                                value={data.message}
                                                onChange={(e) => {
                                                    setData(
                                                        'message',
                                                        e.target.value,
                                                    );
                                                    clearErrors('message');
                                                }}
                                                placeholder={t(
                                                    'Sampaikan pesan, keluhan, kronologi, atau saran perbaikan Anda secara terperinci...',
                                                    'Provide detailed feedback, complaint chronology, or improvement suggestions...',
                                                )}
                                                required
                                                className="w-full rounded-xl border border-input bg-background/70 p-3.5 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:bg-background"
                                            />
                                            {(errors.message ||
                                                (submitAttempted &&
                                                    !isMessageFilled)) && (
                                                <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-destructive">
                                                    <AlertCircle className="size-3 shrink-0" />
                                                    <span>
                                                        {errors.message ??
                                                            t(
                                                                'Uraian laporan atau saran wajib diisi.',
                                                                'Report or feedback details are required.',
                                                            )}
                                                    </span>
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                                            <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                                                <input
                                                    type="checkbox"
                                                    checked={data.is_anonymous}
                                                    onChange={(e) => {
                                                        setData(
                                                            'is_anonymous',
                                                            e.target.checked,
                                                        );
                                                        clearErrors('name');
                                                    }}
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
                                                disabled={
                                                    !isFormComplete ||
                                                    processing
                                                }
                                                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                <Send className="size-3.5" />
                                                <span>
                                                    {processing
                                                        ? t(
                                                              'Mengirim...',
                                                              'Submitting...',
                                                          )
                                                        : t(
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
