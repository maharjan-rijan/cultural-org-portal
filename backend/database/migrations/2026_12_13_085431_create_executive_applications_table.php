<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // A member asks to become an executive member. The secretary of the central committee decides.
        Schema::create('executive_applications', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 20)->nullable()->unique();           // EX-000123, set right after insert
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();  // the applicant (must be signed in)
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->string('position', 60);                                  // proposed position, as written on the form
            $table->string('committee_level', 20)->nullable();               // Central | Provincial | District | Local
            $table->string('department', 120)->nullable();
            $table->string('photo_path')->nullable();
            $table->json('form_data')->nullable();                           // every other answer of the form

            // pending -> interview -> approved | rejected
            $table->string('status', 20)->default('pending')->index();
            $table->dateTime('interview_at')->nullable();
            $table->string('interview_venue', 255)->nullable();
            $table->text('interview_note')->nullable();
            $table->foreignId('scheduled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('decided_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('decided_at')->nullable();
            $table->text('decision_reason')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('executive_applications');
    }
};
