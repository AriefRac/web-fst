import * as DialogPrimitive from '@radix-ui/react-dialog';
import { router } from '@inertiajs/react';
import { XIcon } from 'lucide-react';
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { Button } from '@/components/ui/button';

type UnsavedChangesContextValue = {
    confirmCloseDialog: (
        dialogElement: HTMLElement | null,
        onClose: () => void,
    ) => void;
};

type PendingAction =
    | { kind: 'navigate'; url: string; form: HTMLFormElement }
    | { kind: 'close-dialog'; form: HTMLFormElement; onClose: () => void }
    | null;

const UnsavedChangesContext = createContext<UnsavedChangesContextValue | null>(
    null,
);

export function useUnsavedChanges(): UnsavedChangesContextValue | null {
    return useContext(UnsavedChangesContext);
}

const CANCEL_BUTTON_LABEL = /^(batal|tutup|cancel|close)$/i;

export function CmsUnsavedChangesGuard({ children }: { children: ReactNode }) {
    const dirtyFormsRef = useRef<Set<HTMLFormElement>>(new Set());
    const submittingFormRef = useRef<HTMLFormElement | null>(null);
    const submitHandledSyncRef = useRef(false);
    const navigateAfterSaveRef = useRef<string | null>(null);
    const allowNextNavigationRef = useRef(false);
    const bypassButtonRef = useRef<HTMLButtonElement | null>(null);

    const [pendingAction, setPendingAction] = useState<PendingAction>(null);
    const [saving, setSaving] = useState(false);

    const getActiveDirtyForms = useCallback((): HTMLFormElement[] => {
        for (const form of dirtyFormsRef.current) {
            if (!form.isConnected) {
                dirtyFormsRef.current.delete(form);
            }
        }

        return Array.from(dirtyFormsRef.current);
    }, []);

    useEffect(() => {
        const markElementDirty = (target: EventTarget | null) => {
            if (!(target instanceof Element)) {
                return;
            }
            if (target.closest('[data-unsaved-guard-dialog]')) {
                return;
            }
            if (target instanceof HTMLInputElement && target.type === 'search') {
                return;
            }
            const form = target.closest('form');
            if (!form || form.hasAttribute('data-ignore-dirty')) {
                return;
            }
            dirtyFormsRef.current.add(form);
        };

        const handleInputOrChange = (e: Event) => {
            markElementDirty(e.target);
        };

        const handleClickCapture = (e: MouseEvent) => {
            if (!(e.target instanceof Element)) {
                return;
            }
            if (e.target.closest('[data-unsaved-guard-dialog]')) {
                return;
            }

            const toggle = e.target.closest('[role="checkbox"], [role="switch"]');
            if (toggle) {
                markElementDirty(toggle);
                return;
            }

            const button = e.target.closest('button');
            if (!(button instanceof HTMLButtonElement) || button.type !== 'button') {
                return;
            }

            if (bypassButtonRef.current === button) {
                bypassButtonRef.current = null;
                return;
            }

            const label = (button.textContent ?? '').trim();
            if (!CANCEL_BUTTON_LABEL.test(label)) {
                return;
            }

            const dialogContent = button.closest('[data-slot="dialog-content"]');
            if (!dialogContent) {
                return;
            }

            const dirtyForm = Array.from(
                dialogContent.querySelectorAll('form'),
            ).find((f) => dirtyFormsRef.current.has(f));

            if (!dirtyForm) {
                return;
            }

            e.preventDefault();
            e.stopPropagation();

            setPendingAction({
                kind: 'close-dialog',
                form: dirtyForm,
                onClose: () => {
                    dirtyFormsRef.current.delete(dirtyForm);
                    bypassButtonRef.current = button;
                    button.click();
                },
            });
        };

        const handleSubmitCapture = (e: Event) => {
            if (
                e.target instanceof HTMLFormElement &&
                !e.target.closest('[data-unsaved-guard-dialog]')
            ) {
                submittingFormRef.current = e.target;
                submitHandledSyncRef.current = true;
            }
        };

        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (
                getActiveDirtyForms().length > 0 &&
                submittingFormRef.current === null
            ) {
                e.preventDefault();
                e.returnValue = '';
            }
        };

        document.addEventListener('input', handleInputOrChange, true);
        document.addEventListener('change', handleInputOrChange, true);
        document.addEventListener('click', handleClickCapture, true);
        document.addEventListener('submit', handleSubmitCapture, true);
        window.addEventListener('beforeunload', handleBeforeUnload);

        const removeBefore = router.on('before', (event) => {
            if (allowNextNavigationRef.current) {
                allowNextNavigationRef.current = false;
                return;
            }

            if (event.detail.visit.method !== 'get') {
                return;
            }

            const dirtyForms = getActiveDirtyForms();
            if (dirtyForms.length > 0 && submittingFormRef.current === null) {
                event.preventDefault();
                setPendingAction({
                    kind: 'navigate',
                    url: event.detail.visit.url.href,
                    form: dirtyForms[dirtyForms.length - 1],
                });
            }
        });

        const removeSuccess = router.on('success', () => {
            if (submittingFormRef.current) {
                dirtyFormsRef.current.delete(submittingFormRef.current);
            }
            getActiveDirtyForms();

            const nextUrl = navigateAfterSaveRef.current;
            if (nextUrl) {
                navigateAfterSaveRef.current = null;
                dirtyFormsRef.current.clear();
                setSaving(false);
                allowNextNavigationRef.current = true;
                router.visit(nextUrl);
                return;
            }

            setSaving(false);
        });

        const removeError = router.on('error', () => {
            navigateAfterSaveRef.current = null;
            submittingFormRef.current = null;
            setSaving(false);
        });

        const removeFinish = router.on('finish', () => {
            submittingFormRef.current = null;
            setSaving(false);
        });

        return () => {
            document.removeEventListener('input', handleInputOrChange, true);
            document.removeEventListener('change', handleInputOrChange, true);
            document.removeEventListener('click', handleClickCapture, true);
            document.removeEventListener('submit', handleSubmitCapture, true);
            window.removeEventListener('beforeunload', handleBeforeUnload);
            removeBefore();
            removeSuccess();
            removeError();
            removeFinish();
        };
    }, [getActiveDirtyForms]);

    const confirmCloseDialog = useCallback(
        (dialogElement: HTMLElement | null, onClose: () => void) => {
            const dirtyForm = dialogElement
                ? Array.from(dialogElement.querySelectorAll('form')).find((f) =>
                      dirtyFormsRef.current.has(f),
                  )
                : undefined;

            if (!dirtyForm) {
                onClose();
                return;
            }

            setPendingAction({
                kind: 'close-dialog',
                form: dirtyForm,
                onClose: () => {
                    dirtyFormsRef.current.delete(dirtyForm);
                    onClose();
                },
            });
        },
        [],
    );

    const handleLeaveWithoutSaving = () => {
        if (!pendingAction) return;

        dirtyFormsRef.current.delete(pendingAction.form);

        if (pendingAction.kind === 'navigate') {
            const targetUrl = pendingAction.url;
            setPendingAction(null);
            allowNextNavigationRef.current = true;
            router.visit(targetUrl);
            return;
        }

        const closeFn = pendingAction.onClose;
        setPendingAction(null);
        closeFn();
    };

    const handleSaveAndContinue = () => {
        if (!pendingAction) return;

        const form = pendingAction.form;
        if (pendingAction.kind === 'navigate') {
            navigateAfterSaveRef.current = pendingAction.url;
        }

        setSaving(true);
        setPendingAction(null);

        submitHandledSyncRef.current = false;
        form.requestSubmit();

        if (!submitHandledSyncRef.current) {
            navigateAfterSaveRef.current = null;
            setSaving(false);
        }
    };

    return (
        <UnsavedChangesContext.Provider value={{ confirmCloseDialog }}>
            {children}

            <DialogPrimitive.Root
                open={pendingAction !== null}
                onOpenChange={(open) => {
                    if (!open && !saving) {
                        setPendingAction(null);
                    }
                }}
            >
                <DialogPrimitive.Portal>
                    <DialogPrimitive.Overlay className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-[60] bg-black/75" />
                    <DialogPrimitive.Content
                        data-unsaved-guard-dialog="true"
                        className="cms-surface bg-background fixed top-[50%] left-[50%] z-[60] grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg sm:max-w-md"
                    >
                        <div className="flex flex-col gap-2 text-left">
                            <DialogPrimitive.Title className="text-lg leading-none font-semibold">
                                Simpan Perubahan?
                            </DialogPrimitive.Title>
                            <DialogPrimitive.Description className="text-muted-foreground text-sm leading-relaxed">
                                Ada perubahan data yang belum disimpan. Simpan
                                perubahan terlebih dahulu atau lanjut keluar?
                            </DialogPrimitive.Description>
                        </div>

                        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={handleLeaveWithoutSaving}
                                disabled={saving}
                            >
                                Lanjut Keluar
                            </Button>
                            <Button
                                type="button"
                                onClick={handleSaveAndContinue}
                                disabled={saving}
                            >
                                Simpan Perubahan
                            </Button>
                        </div>

                        <DialogPrimitive.Close
                            aria-label="Tutup"
                            className="ring-offset-background focus:ring-ring absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden"
                        >
                            <XIcon className="size-4" />
                        </DialogPrimitive.Close>
                    </DialogPrimitive.Content>
                </DialogPrimitive.Portal>
            </DialogPrimitive.Root>
        </UnsavedChangesContext.Provider>
    );
}
