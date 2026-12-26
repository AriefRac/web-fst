<?php

namespace App\Policies;

use App\Models\Scholarship;
use App\Models\User;

class ScholarshipPolicy
{
    public function create(User $user): bool
    {
        return $user->canManageScholarships();
    }

    public function update(User $user, Scholarship $scholarship): bool
    {
        return $user->canManageScholarships();
    }

    public function delete(User $user, Scholarship $scholarship): bool
    {
        return $user->canManageScholarships();
    }
}
