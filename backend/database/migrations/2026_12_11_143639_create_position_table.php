<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // A branch admin nominates a member for a position; an admin approves or rejects.
        Schema::create('position_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();          // the nominee
            $table->string('position', 30);                                            // organizer | office-manager | advisor | executive
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->foreignId('requested_by')->constrained('users');
            $table->text('note')->nullable();

            $table->string('status', 20)->default('pending')->index();                // pending | approved | rejected
            $table->foreignId('decided_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('decided_at')->nullable();
            $table->text('decision_reason')->nullable();
            $table->timestamps();
        });

        // Who currently holds which position (this feeds the public Members pages).
        Schema::create('member_positions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('position', 30);
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->foreignId('appointed_by')->constrained('users');
            $table->timestamp('appointed_at');
            $table->timestamp('ended_at')->nullable();
            $table->timestamps();

            $table->index(['position', 'ended_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('member_positions');
        Schema::dropIfExists('position_requests');
    }
};
