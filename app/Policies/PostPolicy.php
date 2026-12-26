<?php

namespace App\Policies;

use App\Enums\NewsStatus;
use App\Models\Post;
use App\Models\User;

class PostPolicy
{
    public function create(User $user): bool
    {
        return $user->canSubmitNews();
    }

    public function update(User $user, Post $post): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->canManageNews()) {
            return true;
        }

        return $user->isAdminProdi()
            && $user->program_studi_id !== null
            && $post->program_studi_id === $user->program_studi_id
            && in_array($post->status, [NewsStatus::Draft, NewsStatus::PerluRevisi], true);
    }

    public function delete(User $user, Post $post): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->canManageNews()) {
            return true;
        }

        return $user->isAdminProdi()
            && $user->program_studi_id !== null
            && $post->program_studi_id === $user->program_studi_id
            && in_array($post->status, [NewsStatus::Draft, NewsStatus::PerluRevisi], true);
    }

    public function review(User $user, Post $post): bool
    {
        return $user->canManageNews();
    }

    public function pin(User $user, Post $post): bool
    {
        return $user->canManageNews();
    }
}
