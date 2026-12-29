<?php

use App\Http\Controllers\Api\Admin\AdminAboutController;
use App\Http\Controllers\Api\Admin\AdminAboutImageController;
use App\Http\Controllers\Api\Admin\AdminDownloadController;
use App\Http\Controllers\Api\PrivacyController;
use App\Http\Controllers\Api\Admin\AdminMemberExportController;
use App\Http\Controllers\Api\Admin\AdminMessageController;
use App\Http\Controllers\Api\Site\AboutImageController;
use App\Http\Controllers\Api\Site\ContactController;
use App\Http\Controllers\Api\Site\VerifyController;
use App\Http\Controllers\Api\Site\DownloadController;
use App\Http\Controllers\Api\Admin\AdminBranchController;
use App\Http\Controllers\Api\Admin\AdminContentController;
use App\Http\Controllers\Api\Admin\AdminCommitteeController;
use App\Http\Controllers\Api\Admin\AdminDashboardController;
use App\Http\Controllers\Api\Admin\AdminMemberController;
use App\Http\Controllers\Api\Admin\AdminUserController;
use App\Http\Controllers\Api\Admin\AdminApplicationController;
use App\Http\Controllers\Api\Admin\AdminExecutiveApplicationController;
use App\Http\Controllers\Api\Admin\AdminPositionController;
use App\Http\Controllers\Api\Admin\AdminPositionRequestController;
use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\Auth\EmailVerificationController;
use App\Http\Controllers\Api\Auth\PasswordResetController;
use App\Http\Controllers\Api\Auth\TwoFactorController;
use App\Http\Middleware\EnsureMembershipFormOpen;
use App\Http\Middleware\RequireTwoFactor;
use App\Http\Controllers\Api\Member\ExecutiveApplicationController;
use App\Http\Controllers\Api\Member\NotificationController;
use App\Http\Controllers\Api\Member\ProfileController;
use App\Http\Controllers\Api\Site\AboutController;
use App\Http\Controllers\Api\Site\BranchController;
use App\Http\Controllers\Api\Site\ContentController;
use App\Http\Controllers\Api\Site\CommitteeController;
use App\Http\Controllers\Api\Site\PositionDirectoryController;
use App\Http\Controllers\Api\Site\MembershipApplicationController;
use App\Http\Controllers\Api\Site\MembershipFormController;
use App\Http\Controllers\Api\Admin\AdminMembershipFormController;
use Illuminate\Support\Facades\Route;

// Every URL below starts with /api/v1  (for example POST /api/v1/auth/login).
// Access rules live in app/Support/Permissions.php and are checked with  ->middleware('can:<permission>').
//
// This file only contains routes whose controllers exist today.
// Planned sections (content, member area, applications, payments...) are listed at the bottom as comments.
Route::prefix('v1')->group(function () {

    /* ===================================================================== 1. PUBLIC */

    Route::get('branches', [BranchController::class, 'index'])->name('branches.index');
    Route::middleware('throttle:60,1')->group(function () {
        Route::get('branches/directory', [BranchController::class, 'directory'])->name('branches.directory');   // branches + their committee
        Route::get('members/positions/{position}', [PositionDirectoryController::class, 'index'])->name('members.positions');   // organizers, office managers, advisors, executive members
        Route::get('committee/central', [CommitteeController::class, 'central'])->name('committee.central');       // central committee
        Route::get('content/{type}', [ContentController::class, 'index'])->name('content.index');                    // culture | news | gallery (published only)
        Route::get('content/{type}/{slug}', [ContentController::class, 'show'])->name('content.show');
        Route::get('about', [AboutController::class, 'index'])->name('about.index');                                // saved About us sections
        Route::get('about/stats', [AboutController::class, 'stats'])->name('about.stats');                         // live member and district counts
        Route::get('about/images', [AboutImageController::class, 'index'])->name('about.images');                   // pictures of the About us page
        Route::get('privacy', [PrivacyController::class, 'show'])->name('privacy.show');
        Route::get('downloads', [DownloadController::class, 'index'])->name('downloads.index');                      // PDF forms
        Route::get('downloads/{download}/file', [DownloadController::class, 'file'])->name('downloads.file');
        Route::get('committee/{level}', [CommitteeController::class, 'units'])->name('committee.units');           // provincial | district | local
    });
    Route::post('contact', [ContactController::class, 'store'])->middleware('throttle:5,10')->name('contact.store');
    Route::get('verify/{memberNo}', [VerifyController::class, 'show'])->middleware('throttle:30,1')->name('verify.show');   // public membership check
    Route::get('membership/form-status', [MembershipFormController::class, 'show'])->name('membership.form-status');
    Route::post('membership/applications', [MembershipApplicationController::class, 'store'])->middleware([EnsureMembershipFormOpen::class, 'throttle:5,10'])->name('membership.apply');

    /* ---------------------------------------------------------------- Auth (guest) */
    Route::prefix('auth')->name('auth.')->group(function () {
        // Self-registration is switched off for now: people apply with the membership form instead.
        // Route::post('register', [AuthController::class, 'register'])->middleware('throttle:register')->name('register');
        Route::post('login', [AuthController::class, 'login'])->middleware('throttle:login')->name('login');

        Route::post('email/resend', [EmailVerificationController::class, 'resend'])->middleware('throttle:auth-mail')->name('email.resend');

        // Forgot password: always answers 200, so it never reveals which emails have accounts.
        Route::post('forgot-password', [PasswordResetController::class, 'forgot'])->middleware('throttle:auth-mail')->name('forgot');
        Route::post('reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:auth-mail')->name('reset');
    });

    // Signed link from the verification e-mail. Must keep the exact name "verification.verify",
    // so it sits outside the "auth." name group above.
    Route::get('auth/email/verify/{id}/{hash}', [EmailVerificationController::class, 'verify'])
        ->middleware('signed')->name('verification.verify');


    /* =================================================================== 2. LOGGED IN */
    // Every role.
    Route::middleware('auth:sanctum')->group(function () {

        /* ------------------------------------------------------------ Session */
        Route::get('me', [AuthController::class, 'me'])->name('me');
        Route::post('auth/logout', [AuthController::class, 'logout'])->name('auth.logout');

        // Second step for office roles: a code by email (see App\Support\TwoFactor).
        Route::get('auth/two-factor', [TwoFactorController::class, 'status'])->name('auth.two-factor');
        Route::post('auth/two-factor/send', [TwoFactorController::class, 'send'])->middleware('throttle:3,10')->name('auth.two-factor.send');
        Route::post('auth/two-factor/verify', [TwoFactorController::class, 'verify'])->middleware('throttle:10,10')->name('auth.two-factor.verify');

        /* ------------------------------------------------------------ Account */
        Route::prefix('me')->name('me.')->middleware(RequireTwoFactor::class)->group(function () {
            Route::get('notifications', [NotificationController::class, 'index'])->name('notifications');
            Route::post('notifications/read-all', [NotificationController::class, 'readAll'])->name('notifications.read-all');
            Route::post('notifications/{id}/read', [NotificationController::class, 'read'])->name('notifications.read');
            Route::put('profile', [ProfileController::class, 'update'])->name('profile');            // name, phone, gender, address... (never email)
            Route::put('password', [ProfileController::class, 'updatePassword'])->name('password');  // { current_password, password, password_confirmation }
            Route::post('avatar', [ProfileController::class, 'updateAvatar'])->middleware('throttle:10,1')->name('avatar'); // multipart: avatar
            Route::delete('avatar', [ProfileController::class, 'deleteAvatar'])->name('avatar.destroy');

            // A plain member applies to be an executive member; the secretary of the central committee decides.
            Route::get('executive-application', [ExecutiveApplicationController::class, 'show'])->name('executive.show');
            Route::post('executive-application', [ExecutiveApplicationController::class, 'store'])->middleware(['can:executive.apply', 'throttle:5,10'])->name('executive.store'); // multipart
        });


        /* ================================================================ 3. STAFF */
        // Anyone with a staff role. Each block adds the one permission it needs.
        Route::prefix('admin')->name('admin.')->middleware(['can:admin.access', RequireTwoFactor::class])->group(function () {

            Route::get('ping', fn() => ['ok' => true])->name('ping');
            Route::get('summary', [AdminDashboardController::class, 'summary'])->name('summary'); // numbers are limited to the viewer's branch

            /* ------------------------------------ Membership applications
             | Admin and membership officer: review only. Branch admin: review and decide, own branch only. */
            Route::middleware('can:applications.review')->group(function () {
                Route::get('applications', [AdminApplicationController::class, 'index'])->name('applications.index');
                Route::get('applications/{application}', [AdminApplicationController::class, 'show'])->name('applications.show');
            });
            Route::post('applications/{application}/interview', [AdminApplicationController::class, 'interview'])->middleware('can:applications.schedule')->name('applications.interview'); // { interview_at, venue, note? }
            Route::post('applications/{application}/decision', [AdminApplicationController::class, 'decide'])->middleware('can:applications.decide')->name('applications.decide');     // { decision, reason? }

            /* ------------------------------------ Executive member applications
             | Secretary: interview, approve, reject. Admin, chairperson, vice-chairperson, general secretary: review only. */
            Route::middleware('can:executive-applications.review')->group(function () {
                Route::get('executive-applications', [AdminExecutiveApplicationController::class, 'index'])->name('executive-applications.index');
            });
            Route::post('executive-applications/{application}/interview', [AdminExecutiveApplicationController::class, 'interview'])->middleware('can:executive-applications.schedule')->name('executive-applications.interview');
            Route::post('executive-applications/{application}/decision', [AdminExecutiveApplicationController::class, 'decide'])->middleware('can:executive-applications.decide')->name('executive-applications.decide');

            /* ------------------------------------ Members list (scoped by branch) */
            Route::middleware('can:members.view')->group(function () {
                Route::get('members/export', AdminMemberExportController::class)->name('members.export');                    // CSV
                Route::get('members', [AdminMemberController::class, 'index'])->name('members.index');
            });
            Route::post('members/{user}/renew', [AdminMemberController::class, 'renew'])->middleware('can:members.manage')->name('members.renew');
            Route::patch('members/{user}/status', [AdminMemberController::class, 'setStatus'])->middleware('can:members.manage')->name('members.status');

            /* ------------------------------------ Positions: organizer, office manager, advisor, executive */
            Route::middleware('can:positions.review')->group(function () {
                Route::get('positions', [AdminPositionController::class, 'index'])->name('positions.index');
                Route::get('position-requests', [AdminPositionRequestController::class, 'index'])->name('position-requests.index');
                Route::get('member-options', [AdminPositionController::class, 'memberOptions'])->name('member-options');
            });
            Route::post('position-requests', [AdminPositionRequestController::class, 'store'])->middleware('can:positions.nominate')->name('position-requests.store');   // branch admin nominates
            Route::middleware('can:positions.manage')->group(function () {                                                                                          // admin decides
                Route::post('position-requests/{positionRequest}/decision', [AdminPositionRequestController::class, 'decide'])->name('position-requests.decide');
                Route::post('positions', [AdminPositionController::class, 'store'])->name('positions.store');
                Route::delete('positions/{position}', [AdminPositionController::class, 'destroy'])->name('positions.destroy');
            });

            /* ------------------------------------ Branches */
            Route::middleware('can:branch.update')->group(function () {
                Route::get('branches', [AdminBranchController::class, 'index'])->name('branches.index');
                Route::put('branches/{branch}', [AdminBranchController::class, 'update'])->name('branches.update');
            });

            /* ------------------------------ Provincial / district / local committees */
            Route::middleware('can:organization.manage')->group(function () {
                Route::get('committees', [AdminCommitteeController::class, 'index'])->name('committees.index');
                Route::post('committees', [AdminCommitteeController::class, 'store'])->name('committees.store');
                Route::put('committees/{committee}', [AdminCommitteeController::class, 'update'])->name('committees.update');
                Route::delete('committees/{committee}', [AdminCommitteeController::class, 'destroy'])->name('committees.destroy');
            });

            /* ------------------------------------ Culture, News, Gallery: super admin, secretary, branch secretary */
            Route::middleware('can:content.manage')->group(function () {
                Route::get('content/{type}', [AdminContentController::class, 'index'])->name('content.index');
                Route::post('content/{type}', [AdminContentController::class, 'store'])->name('content.store');                       // multipart
                Route::put('content/{type}/{item}', [AdminContentController::class, 'update'])->name('content.update');               // multipart: POST + _method=PUT
                Route::delete('content/{type}/{item}', [AdminContentController::class, 'destroy'])->name('content.destroy');
                Route::patch('content/{type}/{item}/status', [AdminContentController::class, 'setStatus'])->name('content.status');   // { status }  publishers only
            });

            /* ------------------------------------ About us text: super admin only. No create or delete on purpose. */
            Route::put('about/{key}', [AdminAboutController::class, 'update'])->middleware('can:about.manage')->name('about.update');

            /* ------------------------------------ About us pictures (super admin): upload or pick from the gallery */
            Route::middleware('can:about.manage')->group(function () {
                Route::get('about/images', [AdminAboutImageController::class, 'index'])->name('about.images.index');
                Route::get('about/gallery-images', [AdminAboutImageController::class, 'gallery'])->name('about.images.gallery');
                Route::post('about/images', [AdminAboutImageController::class, 'store'])->name('about.images.store');       // multipart
                Route::delete('about/images/{image}', [AdminAboutImageController::class, 'destroy'])->name('about.images.destroy');
            });

            /* ------------------------------------ Contact form inbox (central committee) */
            Route::get('messages', [AdminMessageController::class, 'index'])->middleware('can:messages.read')->name('messages.index');
            Route::patch('messages/{message}', [AdminMessageController::class, 'mark'])->middleware('can:messages.update')->name('messages.mark');
            Route::delete('messages/{message}', [AdminMessageController::class, 'destroy'])->middleware('can:messages.delete')->name('messages.destroy');

            /* ------------------------------------ Privacy policy: admin and super admin */
            Route::get('membership-form', [AdminMembershipFormController::class, 'show'])->middleware('can:membership-form.manage')->name('membership-form.show');
            Route::put('membership-form', [AdminMembershipFormController::class, 'update'])->middleware('can:membership-form.manage')->name('membership-form.update');
            Route::put('privacy', [PrivacyController::class, 'update'])->middleware('can:privacy.manage')->name('privacy.update');

            /* ------------------------------------ PDF forms: secretary of the central committee and super admin */
            Route::middleware('can:downloads.manage')->group(function () {
                Route::get('downloads', [AdminDownloadController::class, 'index'])->name('downloads.index');
                Route::post('downloads', [AdminDownloadController::class, 'store'])->name('downloads.store');                // multipart
                Route::delete('downloads/{download}', [AdminDownloadController::class, 'destroy'])->name('downloads.destroy');
            });

            /* ---------------------------------------------- Users and roles (admin) */
            Route::middleware('can:users.manage')->group(function () {
                Route::get('users', [AdminUserController::class, 'index'])->name('users.index');   // ?q=&role=  (never lists you)
                Route::post('users', [AdminUserController::class, 'store'])->name('users.store'); // { name, email, phone?, role }
                Route::patch('users/{user}/status', [AdminUserController::class, 'setStatus'])->name('users.status'); // { status: active|suspended }
                Route::put('users/{user}/roles', [AdminUserController::class, 'setRoles'])->name('users.roles');      // { roles: ['secretary'] }
            });
        });
    });


    /* NEXT: public posts, events, committees, albums, documents, contact; admin posts, events, settings. */
});
