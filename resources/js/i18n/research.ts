import type { Language } from '@/hooks/use-language';
import type { ProgramStudiResearch } from '@/types/research';

export function localizeResearchData(
    prodi: ProgramStudiResearch,
    _lang: Language,
): ProgramStudiResearch {
    return prodi;
}
