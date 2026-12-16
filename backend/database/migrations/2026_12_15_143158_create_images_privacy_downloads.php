<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Extra pictures of a culture page, news post or gallery album (the cover stays in content_items.image_path).
        Schema::create('content_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('content_item_id')->constrained()->cascadeOnDelete();
            $table->string('path');
            $table->string('caption')->nullable();
            $table->unsignedInteger('sort')->default(0);
            $table->timestamps();
        });

        // Pictures of the About us page: uploaded here, or picked from the gallery (then the file is shared, never deleted with it).
        Schema::create('about_images', function (Blueprint $table) {
            $table->id();
            $table->string('path');
            $table->string('caption')->nullable();
            $table->boolean('from_gallery')->default(false);
            $table->unsignedInteger('sort')->default(0);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        // Single text pages such as the privacy policy (key = 'privacy').
        Schema::create('site_pages', function (Blueprint $table) {
            $table->id();
            $table->string('key', 40)->unique();
            $table->string('title');
            $table->longText('body')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        // PDF forms for the public Downloads page, uploaded by the secretary of the central committee.
        Schema::create('download_files', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('category', 60)->default('Forms');
            $table->string('file_path');
            $table->string('original_name');
            $table->unsignedBigInteger('size')->default(0);
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('download_files');
        Schema::dropIfExists('site_pages');
        Schema::dropIfExists('about_images');
        Schema::dropIfExists('content_images');
    }
};
