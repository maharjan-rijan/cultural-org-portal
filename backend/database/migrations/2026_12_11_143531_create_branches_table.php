<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('branches', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120)->unique();
            $table->string('province', 40)->index();
            $table->string('district', 60);
            $table->string('address', 255)->nullable();
            $table->string('contact_person', 120)->nullable();
            $table->string('phone', 20)->nullable();
            $table->string('email', 190)->nullable();
            $table->timestamps();
        });

        // users.branch_id already exists (users table migration); now it points at a real table.
        Schema::table('users', function (Blueprint $table) {
            $table->foreign('branch_id')->references('id')->on('branches')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('users', fn(Blueprint $table) => $table->dropForeign(['branch_id']));
        Schema::dropIfExists('branches');
    }
};
