import type { ReactNode } from 'react';
import { CmsUnsavedChangesGuard } from '@/components/cms/unsaved-changes-guard';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';

/**
 * Provider yang hanya dibutuhkan CMS (tooltip sidebar, pengaman perubahan form, & toast).
 * Sengaja tidak dipasang global di app.tsx supaya kode CMS tidak ikut terunduh pengunjung publik.
 */
export function CmsProviders({ children }: { children: ReactNode }) {
    return (
        <TooltipProvider delayDuration={0}>
            <CmsUnsavedChangesGuard>{children}</CmsUnsavedChangesGuard>
            <Toaster />
        </TooltipProvider>
    );
}
