<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('membership_applications', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 20)->nullable()->unique();      // APP-000123, set right after insert
            $table->string('name', 120);
            $table->string('email', 190)->index();
            $table->string('phone', 15);
            $table->date('date_of_birth');
            $table->string('province', 40);
            $table->foreignId('branch_id')->constrained('branches');    // the branch that reviews it
            $table->string('address', 255);
            $table->string('occupation', 100)->nullable();
            $table->text('motivation')->nullable();

            $table->string('status', 20)->default('pending')->index();  // pending | approved | rejected
            $table->foreignId('decided_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('decided_at')->nullable();
            $table->text('decision_reason')->nullable();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete(); // account created or linked on approval

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('membership_applications');
    }
};
