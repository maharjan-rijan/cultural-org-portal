<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Provincial, district and local committees. (The central committee and the branches already exist as roles / branches.)
        Schema::create('committees', function (Blueprint $table) {
            $table->id();
            $table->string('level', 12)->index();               // provincial | district | local
            $table->string('name', 150);
            $table->string('province', 40)->index();
            $table->string('district', 60)->nullable();
            $table->string('type', 40)->nullable();             // local only: Metropolitan | Sub-metropolitan | Municipality | Rural municipality
            $table->string('phone', 20)->nullable();
            $table->string('email', 190)->nullable();
            $table->string('term', 40)->nullable();             // e.g. 2081 - 2085 BS
            $table->timestamps();
            $table->unique(['level', 'name']);
        });

        // Only the chairperson and the secretary of each committee are kept. The person may or may not have an account.
        Schema::create('committee_posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('committee_id')->constrained()->cascadeOnDelete();
            $table->string('position', 12);                     // chairperson | secretary
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name', 120)->nullable();            // used when there is no linked account
            $table->timestamps();
            $table->unique(['committee_id', 'position']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('committee_posts');
        Schema::dropIfExists('committees');
    }
};
