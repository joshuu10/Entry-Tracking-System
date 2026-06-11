<?php

use App\BadgeOrientation;
use App\BadgeStatus;
use App\RecordStatus;
use App\ScanStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('departments', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->text('description')->nullable();
            $table->string('status')->default(RecordStatus::ACTIVE->value)->index();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('positions', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->text('description')->nullable();
            $table->string('status')->default(RecordStatus::ACTIVE->value)->index();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('scan_points', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->text('description')->nullable();
            $table->string('status')->default(RecordStatus::ACTIVE->value)->index();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('members', function (Blueprint $table) {
            $table->id();
            $table->string('member_code')->unique();
            $table->string('full_name');
            $table->string('phone');
            $table->string('email')->nullable()->index();
            $table->foreignId('department_id')->constrained()->restrictOnDelete();
            $table->foreignId('position_id')->constrained()->restrictOnDelete();
            $table->string('photo_path')->nullable();
            $table->string('badge_number')->nullable()->unique();
            $table->string('status')->default(RecordStatus::ACTIVE->value)->index();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('badge_templates', function (Blueprint $table) {
            $table->id();
            $table->string('template_name')->unique();
            $table->string('orientation')->default(BadgeOrientation::HORIZONTAL->value);
            $table->string('logo_position')->default('top-left');
            $table->string('qr_position')->default('bottom-right');
            $table->string('photo_position')->default('left');
            $table->string('background_color')->default('#FFFFFF');
            $table->string('header_color')->default('#1565C0');
            $table->string('text_color')->default('#0F172A');
            $table->string('font_style')->default('Inter');
            $table->unsignedSmallInteger('font_size')->default(14);
            $table->boolean('show_expiry_date')->default(false);
            $table->boolean('show_signature_line')->default(false);
            $table->json('layout_options')->nullable();
            $table->string('status')->default(RecordStatus::ACTIVE->value)->index();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('organization_settings', function (Blueprint $table) {
            $table->id();
            $table->string('organization_name');
            $table->string('logo_path')->nullable();
            $table->string('address')->nullable();
            $table->string('phone')->nullable();
            $table->string('email')->nullable();
            $table->string('website')->nullable();
            $table->timestamps();
        });

        Schema::create('badges', function (Blueprint $table) {
            $table->id();
            $table->foreignId('member_id')->constrained()->restrictOnDelete();
            $table->string('badge_number')->unique();
            $table->string('qr_code_value')->unique();
            $table->string('qr_code_path')->nullable();
            $table->foreignId('template_id')->nullable()->constrained('badge_templates')->nullOnDelete();
            $table->string('status')->default(BadgeStatus::ACTIVE->value)->index();
            $table->timestamp('printed_at')->nullable();
            $table->timestamp('issued_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('scan_settings', function (Blueprint $table) {
            $table->id();
            $table->string('limit_type')->index();
            $table->foreignId('department_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('position_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('member_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedInteger('daily_scan_limit');
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->timestamps();
        });

        Schema::create('scan_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('member_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('badge_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('scan_point_id')->nullable()->constrained()->nullOnDelete();
            $table->string('member_code_snapshot')->nullable()->index();
            $table->string('member_name_snapshot')->nullable();
            $table->string('department_name_snapshot')->nullable();
            $table->string('position_name_snapshot')->nullable();
            $table->string('badge_number_snapshot')->nullable()->index();
            $table->string('scan_point_name_snapshot')->nullable();
            $table->string('qr_code_value')->nullable()->index();
            $table->dateTime('scan_datetime')->index();
            $table->date('scan_date')->index();
            $table->time('scan_time')->index();
            $table->string('scan_status')->default(ScanStatus::ACCEPTED->value)->index();
            $table->text('reason')->nullable();
            $table->foreignId('scanned_by')->nullable()->constrained('users')->nullOnDelete();
            $table->json('payload')->nullable();
            $table->timestamps();
        });

        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('action')->index();
            $table->text('description');
            $table->string('subject_type')->nullable();
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->ipAddress('ip_address')->nullable();
            $table->text('user_agent')->nullable();
            $table->json('meta')->nullable();
            $table->timestamps();
            $table->index(['subject_type', 'subject_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
        Schema::dropIfExists('scan_logs');
        Schema::dropIfExists('scan_settings');
        Schema::dropIfExists('badges');
        Schema::dropIfExists('organization_settings');
        Schema::dropIfExists('badge_templates');
        Schema::dropIfExists('members');
        Schema::dropIfExists('scan_points');
        Schema::dropIfExists('positions');
        Schema::dropIfExists('departments');
    }
};
