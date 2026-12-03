import { Head } from '@inertiajs/react';
import { CheckCircle2, Send } from 'lucide-react';
import { useState } from 'react';
import { Reveal } from '@/components/motion/reveal';

export default function KritikSaran() {
    const [complaintForm, setComplaintForm] = useState({
        nama: '',
        email: '',
        kategori: 'Layanan Akademik',
        tipePengaduan: 'Kritik & Saran',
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
                kategori: 'Layanan Akademik',
                tipePengaduan: 'Kritik & Saran',
                pesan: '',
                anonim: false,
            });
        }, 5000);
    }

    return (
        <>
            <Head title="Kritik & Saran - FST UIN Banten" />

            <main className="min-h-[70vh] bg-neutral-50/50 dark:bg-neutral-950 py-12 md:py-20">
                <div className="mx-auto max-w-5xl px-4 md:px-6">
                    <Reveal>
                        <div className="overflow-hidden rounded-3xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-sm md:p-10">
                            <div className="mb-6">
                                <span className="text-xs font-bold tracking-widest text-primary uppercase">
                                    Kanal Aspirasi & Pengaduan
                                </span>
                                <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                    Kirimkan Masukan, Kritik, atau Laporan Anda
                                </h1>
                                <p className="mt-2 text-xs text-muted-foreground md:text-sm">
                                    Setiap masukan sangat berharga bagi kami untuk terus meningkatkan mutu pelayanan akademik dan kebersihan birokrasi di lingkungan Fakultas Sains dan Teknologi.
                                </p>
                            </div>

                            {isSubmitted ? (
                                <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 p-6 text-center border border-emerald-200 dark:border-emerald-800">
                                    <CheckCircle2 className="mx-auto size-12 text-emerald-600 dark:text-emerald-400 mb-2" />
                                    <h2 className="text-lg font-bold text-emerald-900 dark:text-emerald-200">
                                        Terima Kasih, Laporan Berhasil Dikirim!
                                    </h2>
                                    <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">
                                        Pengaduan / aspirasi Anda telah masuk ke sistem dan akan ditindaklanjuti oleh Tim Pengawasan Layanan FST dalam 1–2 hari kerja.
                                    </p>
                                </div>
                            ) : (
                                <form onSubmit={handleFormSubmit} className="space-y-4">
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="block text-xs font-bold text-foreground mb-1">
                                                Nama Lengkap
                                            </label>
                                            <input
                                                type="text"
                                                disabled={complaintForm.anonim}
                                                value={
                                                    complaintForm.anonim
                                                        ? 'Anonim (Dirahasiakan)'
                                                        : complaintForm.nama
                                                }
                                                onChange={(e) =>
                                                    setComplaintForm({
                                                        ...complaintForm,
                                                        nama: e.target.value,
                                                    })
                                                }
                                                placeholder="Nama Anda..."
                                                required={!complaintForm.anonim}
                                                className="h-10 w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/60 px-3.5 text-xs outline-none focus:border-primary focus:bg-white dark:focus:bg-neutral-900"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-foreground mb-1">
                                                Alamat Email / Nomor Kontak
                                            </label>
                                            <input
                                                type="text"
                                                value={complaintForm.email}
                                                onChange={(e) =>
                                                    setComplaintForm({
                                                        ...complaintForm,
                                                        email: e.target.value,
                                                    })
                                                }
                                                placeholder="email@uinbanten.ac.id / WhatsApp..."
                                                required
                                                className="h-10 w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/60 px-3.5 text-xs outline-none focus:border-primary focus:bg-white dark:focus:bg-neutral-900"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="block text-xs font-bold text-foreground mb-1">
                                                Jenis Laporan
                                            </label>
                                            <select
                                                value={complaintForm.tipePengaduan}
                                                onChange={(e) =>
                                                    setComplaintForm({
                                                        ...complaintForm,
                                                        tipePengaduan: e.target.value,
                                                    })
                                                }
                                                className="h-10 w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/60 px-3 text-xs outline-none focus:border-primary focus:bg-white dark:focus:bg-neutral-900"
                                            >
                                                <option value="Kritik & Saran">
                                                    Kritik & Saran Perbaikan Layanan
                                                </option>
                                                <option value="Pengaduan Layanan">
                                                    Keluhan Keterlambatan Layanan
                                                </option>
                                                <option value="WBS / Gratifikasi">
                                                    Laporan Dugaan Pungli / WBS
                                                </option>
                                                <option value="Permohonan Informasi">
                                                    Permohonan Informasi Publik (PPID)
                                                </option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-foreground mb-1">
                                                Kategori Bidang
                                            </label>
                                            <select
                                                value={complaintForm.kategori}
                                                onChange={(e) =>
                                                    setComplaintForm({
                                                        ...complaintForm,
                                                        kategori: e.target.value,
                                                    })
                                                }
                                                className="h-10 w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/60 px-3 text-xs outline-none focus:border-primary focus:bg-white dark:focus:bg-neutral-900"
                                            >
                                                <option value="Layanan Akademik">
                                                    Layanan Tata Usaha & Akademik
                                                </option>
                                                <option value="Sarana & Lab">
                                                    Fasilitas Kelas & Laboratorium
                                                </option>
                                                <option value="Kemahasiswaan">
                                                    Kegiatan Kemahasiswaan & Ormawa
                                                </option>
                                                <option value="Keuangan & UKT">
                                                    Layanan Keuangan & UKT
                                                </option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-foreground mb-1">
                                            Uraian Laporan / Saran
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
                                            placeholder="Sampaikan pesan, keluhan, kronologi, atau saran perbaikan Anda secara terperinci..."
                                            required
                                            className="w-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/60 p-3.5 text-xs outline-none focus:border-primary focus:bg-white dark:focus:bg-neutral-900"
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                                        <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={complaintForm.anonim}
                                                onChange={(e) =>
                                                    setComplaintForm({
                                                        ...complaintForm,
                                                        anonim: e.target.checked,
                                                    })
                                                }
                                                className="rounded text-primary focus:ring-primary"
                                            />
                                            <span>
                                                Kirim sebagai Pelapor Anonim (Nama Dirahasiakan)
                                            </span>
                                        </label>

                                        <button
                                            type="submit"
                                            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-primary-strong"
                                        >
                                            <Send className="size-3.5" />
                                            <span>Kirim Laporan / Masukan</span>
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </Reveal>
                </div>
            </main>
        </>
    );
}
