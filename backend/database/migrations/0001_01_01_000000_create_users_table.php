<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();

            // Identity and sign-in
            $table->string('name', 120);
            $table->string('email', 190)->unique();
            $table->string('phone', 15)->nullable()->unique();       // 10 digits, e.g. 9812345678 (no +977)
            $table->timestamp('email_verified_at')->nullable();
            $table->timestamp('phone_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();

            // Profile
            $table->string('avatar_path')->nullable();
            $table->string('gender', 10)->nullable();                 // male | female | other
            $table->date('date_of_birth')->nullable();
            $table->string('occupation', 100)->nullable();
            $table->string('preferred_language', 3)->default('en');   // en | ne | new

            // Address
            $table->string('province', 40)->nullable();
            $table->string('district', 60)->nullable();
            $table->string('municipality', 80)->nullable();
            $table->unsignedTinyInteger('ward_no')->nullable();
            $table->string('address', 255)->nullable();               // tole / street

            // Organization
            $table->unsignedBigInteger('branch_id')->nullable()->index(); // add a foreign key once the branches table exists
            $table->string('member_no', 20)->nullable()->unique();        // e.g. GM-0001, set when an application is approved

            // Account state
            $table->string('status', 20)->default('active')->index();     // active | suspended
            $table->timestamp('last_login_at')->nullable();
            $table->string('last_login_ip', 45)->nullable();              // 45 characters fits IPv6

            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
    }
};
