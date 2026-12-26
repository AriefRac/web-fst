<?php

namespace App\Policies;

use App\Models\StudyProgram;
use App\Models\User;

class StudyProgramPolicy
{
    public function create(User $user): bool
    {
        return $user->is_active && $user->isSuperAdmin();
    }

    public function update(User $user, StudyProgram $studyProgram): bool
    {
        return $user->canManageStudyProgram($studyProgram);
    }

    public function delete(User $user, StudyProgram $studyProgram): bool
    {
        return $user->is_active && $user->isSuperAdmin();
    }
}

