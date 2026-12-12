<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('membership_applications', function (Blueprint $table) {
            $table->string('photo_path')->nullable()->after('motivation');   // passport-size photo from the form
            $table->json('form_data')->nullable()->after('photo_path');      // every other answer of the official form

            // status: pending -> interview -> approved | rejected
            $table->dateTime('interview_at')->nullable()->after('status');
            $table->string('interview_venue', 255)->nullable()->after('interview_at');
            $table->text('interview_note')->nullable()->after('interview_venue');
            $table->foreignId('scheduled_by')->nullable()->after('interview_note')->constrained('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('membership_applications', function (Blueprint $table) {
            $table->dropConstrainedForeignId('scheduled_by');
            $table->dropColumn(['photo_path', 'form_data', 'interview_at', 'interview_venue', 'interview_note']);
        });
    }
};
