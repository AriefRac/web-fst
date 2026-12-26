<?php

namespace App\Policies;

use App\Models\Journal;
use App\Models\User;

class JournalPolicy
{
    public function create(User $user): bool
    {
        if (! $user->is_active) {
            return false;
        }

        return $user->isSuperAdmin()
            || ($user->isAdminProdi() && $user->program_studi_id !== null);
    }

    public function update(User $user, Journal $journal): bool
    {
        return $user->canManageStudyProgram((int) $journal->study_program_id);
    }

    public function delete(User $user, Journal $journal): bool
    {
        return $user->canManageStudyProgram((int) $journal->study_program_id);
    }
}

