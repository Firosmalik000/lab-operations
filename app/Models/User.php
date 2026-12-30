<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;

/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'email', 'password', 'default_laboratory_id', 'is_active'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements MustVerifyEmail, PasskeyUser
{
    protected $attributes = ['is_active' => true];

    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
            /* @chisel-2fa */
            'two_factor_confirmed_at' => 'datetime',
            /* @end-chisel-2fa */
        ];
    }

    /** @return BelongsToMany<Laboratory, $this> */
    public function laboratories(): BelongsToMany
    {
        return $this->belongsToMany(Laboratory::class);
    }

    /** @return BelongsTo<Laboratory, $this> */
    public function defaultLaboratory(): BelongsTo
    {
        return $this->belongsTo(Laboratory::class, 'default_laboratory_id');
    }

    /** @return BelongsToMany<Role, $this> */
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class);
    }

    public function isLastActiveSuperAdmin(): bool
    {
        return $this->is_active && $this->hasRole('super-admin') && ! self::query()
            ->whereKeyNot($this->id)->where('is_active', true)
            ->whereHas('roles', fn ($query) => $query->where('name', 'super-admin'))->exists();
    }

    public function hasRole(string $role): bool
    {
        return $this->roles->contains('name', $role);
    }

    public function hasPermission(string $permission): bool
    {
        return $this->roles->contains(
            fn (Role $role): bool => $role->permissions->contains('name', $permission),
        );
    }

    /** @return array<int, int> */
    public function laboratoryIds(): array
    {
        return $this->laboratories()->pluck('laboratories.id')->map(fn ($id): int => (int) $id)->all();
    }

    public function canAccessLaboratory(int $laboratoryId): bool
    {
        return $this->hasRole('super-admin') || in_array($laboratoryId, $this->laboratoryIds(), true);
    }

    /** @return \Illuminate\Database\Eloquent\Collection<int, Laboratory> */
    public function accessibleLaboratories(): \Illuminate\Database\Eloquent\Collection
    {
        $query = $this->hasRole('super-admin')
            ? Laboratory::query()
            : $this->laboratories();

        return $query->where('laboratories.is_active', true)
            ->orderBy('laboratories.name')
            ->get(['laboratories.id', 'laboratories.code', 'laboratories.name']);
    }

    /** @param Collection<int, Laboratory> $available */
    public function resolveActiveLaboratory(Collection $available, ?int $sessionLaboratoryId = null): ?Laboratory
    {

        if ($sessionLaboratoryId !== null) {
            $fromSession = $available->firstWhere('id', $sessionLaboratoryId);
            if ($fromSession !== null) {
                return $fromSession;
            }
        }

        if ($this->default_laboratory_id !== null) {
            $fromDefault = $available->firstWhere('id', $this->default_laboratory_id);
            if ($fromDefault !== null) {
                return $fromDefault;
            }
        }

        return $available->first();
    }
}
