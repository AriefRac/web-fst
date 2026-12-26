<?php

namespace App\Policies;

use App\Models\Publication;
use App\Models\User;

class PublicationPolicy
{
    public function create(User $user): bool
    {
        if (! $user->is_active) {
            return false;
        }

        return $user->isSuperAdmin()
            || ($user->isAdminProdi() && $user->program_studi_id !== null);
    }

    public function update(User $user, Publication $publication): bool
    {
        return $user->canManageStudyProgram((int) $publication->study_program_id);
    }

    public function delete(User $user, Publication $publication): bool
    {
        return $user->canManageStudyProgram((int) $publication->study_program_id);
    }
}

