import { Plus, Trash2 } from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type StringListFieldProps = {
    label: string;
    addLabel: string;
    items: string[];
    onChange: (items: string[]) => void;
    placeholder?: string;
    emptyText?: string;
    numbered?: boolean;
    error?: string;
    minItems?: number;
};

export function StringListField({
    label,
    addLabel,
    items,
    onChange,
    placeholder = 'Isi item...',
    emptyText = 'Belum ada item. Klik tombol tambah untuk menambahkan baris baru.',
    numbered = false,
    error,
    minItems = 0,
}: StringListFieldProps) {
    return (
        <div className="cms-subpanel min-w-0 space-y-2.5 rounded-xl border border-border/80 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <Label className="text-sm font-semibold">{label}</Label>
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    onClick={() => onChange([...items, ''])}
                >
                    <Plus className="size-3.5" />
                    {addLabel}
                </Button>
            </div>

            {items.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border/80 px-3 py-3 text-center text-xs text-muted-foreground">
                    {emptyText}
                </p>
            ) : (
                <div className="space-y-2">
                    {items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                            {numbered && (
                                <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-xs font-extrabold text-primary tabular-nums">
                                    {String(idx + 1).padStart(2, '0')}
                                </span>
                            )}
                            <Input
                                value={item}
                                onChange={(e) => {
                                    const next = [...items];
                                    next[idx] = e.target.value;
                                    onChange(next);
                                }}
                                placeholder={placeholder}
                                className="flex-1"
                            />
                            <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                disabled={items.length <= minItems}
                                title="Hapus baris"
                                className="shrink-0 text-destructive hover:text-destructive"
                                onClick={() =>
                                    onChange(items.filter((_, i) => i !== idx))
                                }
                            >
                                <Trash2 className="size-4" />
                            </Button>
                        </div>
                    ))}
                </div>
            )}

            <InputError message={error} />
        </div>
    );
}
