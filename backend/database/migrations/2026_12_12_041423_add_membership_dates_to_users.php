<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->date('member_since')->nullable()->after('member_no');            // day the application was approved
            $table->date('membership_expires_at')->nullable()->after('member_since'); // membership lasts 1 year, renewable
        });
    }

    public function down(): void
    {
        Schema::table('users', fn(Blueprint $table) => $table->dropColumn(['member_since', 'membership_expires_at']));
    }
};
