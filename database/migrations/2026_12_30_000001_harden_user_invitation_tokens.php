<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('user_invitations', function (Blueprint $table): void {
            $table->string('token_hash', 64)->nullable()->unique()->after('role');
        });

        DB::table('user_invitations')
            ->select(['id', 'token'])
            ->orderBy('id')
            ->each(function (object $invitation): void {
                DB::table('user_invitations')
                    ->where('id', $invitation->id)
                    ->update(['token_hash' => hash('sha256', $invitation->token)]);
            });

        Schema::table('user_invitations', function (Blueprint $table): void {
            $table->dropUnique(['token']);
            $table->dropColumn('token');
        });
    }

    public function down(): void
    {
        Schema::table('user_invitations', function (Blueprint $table): void {
            $table->string('token', 64)->nullable()->unique()->after('role');
            $table->dropUnique(['token_hash']);
            $table->dropColumn('token_hash');
        });
    }
};
