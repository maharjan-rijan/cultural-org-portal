<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Culture pages, news posts and gallery albums share one table (type tells them apart).
        Schema::create('content_items', function (Blueprint $table) {
            $table->id();
            $table->string('type', 16);                       // culture | news | gallery
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('category', 60)->nullable();
            $table->date('item_date')->nullable();
            $table->text('summary')->nullable();              // culture: summary, gallery: description, news: short excerpt
            $table->longText('body')->nullable();             // news text (paragraphs separated by a blank line)
            $table->string('image_path')->nullable();         // picture / album cover on the public disk
            $table->string('status', 12)->default('draft');   // draft | review | published
            $table->foreignId('branch_id')->nullable()->constrained()->nullOnDelete(); // set when a branch secretary wrote it
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['type', 'status', 'item_date']);
        });

        // About us page: one row per section, edited by the super admin. Rows are never deleted.
        Schema::create('about_sections', function (Blueprint $table) {
            $table->id();
            $table->string('key', 40)->unique();              // header | whoWeAre | direction | structure | history | values | cta
            $table->json('content');
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('about_sections');
        Schema::dropIfExists('content_items');
    }
};
