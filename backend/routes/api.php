<?php
use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\Auth\EmailVerificationController;
use App\Http\Controllers\Api\Auth\PasswordResetController;
use Illuminate\Support\Facades\Route;

// Every URL below starts with /api/v1  (for example POST /api/v1/auth/login).
// Access rules live in app/Support/Permissions.php and are checked with  ->middleware('can:<permission>').
Route::prefix('v1')->group(function () {

    /* ===================================================================== 1. PUBLIC */

    /* ---------------------------------------------------------------- Auth (guest) */
    Route::prefix('auth')->name('auth.')->group(function () {
        Route::post('register', [AuthController::class, 'register'])->middleware('throttle:register')->name('register');
        Route::post('login', [AuthController::class, 'login'])->middleware('throttle:login')->name('login');

        // Email verification: the link in the email is signed and opens this URL, then redirects to the React login page.
        Route::post('email/resend', [EmailVerificationController::class, 'resend'])->middleware('throttle:auth-mail')->name('email.resend');

        // Forgot password: always answers 200, so it never reveals which emails have accounts.
        Route::post('forgot-password', [PasswordResetController::class, 'forgot'])->middleware('throttle:auth-mail')->name('forgot');
        Route::post('reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:auth-mail')->name('reset');
    });

    // Must keep the exact name "verification.verify": Laravel's VerifyEmail notification builds the link from it.
    Route::get('auth/email/verify/{id}/{hash}', [EmailVerificationController::class, 'verify'])
        ->middleware('signed')->name('verification.verify');

    /* ------------------------------------------------------------ Site content (read) */
    // Route::get('settings', [SettingsController::class, 'show'])->name('settings.show'); // name, contact, socials, motto

    // // GET /posts?q=&category=&page=
    // Route::get('posts', [PostController::class, 'index'])->name('posts.index');
    // Route::get('posts/{post:slug}', [PostController::class, 'show'])->name('posts.show');

    // Route::get('events', [EventController::class, 'index'])->name('events.index'); // ?upcoming=1
    // Route::get('events/{event:slug}', [EventController::class, 'show'])->name('events.show');

    // // GET /branches?q=&province=
    // Route::get('branches', [BranchController::class, 'index'])->name('branches.index');
    // Route::get('branches/{branch}', [BranchController::class, 'show'])->name('branches.show');

    // // GET /committees?level=central|provincial|district|local&province=&type=&q=
    // Route::get('committees', [CommitteeController::class, 'index'])->name('committees.index');
    // Route::get('committees/{committee}', [CommitteeController::class, 'show'])->name('committees.show');

    // // GET /members?role=organizer|office-manager|advisor|executive|general&province=&q=
    // Route::get('members', [MemberDirectoryController::class, 'index'])->name('members.index');

    // Route::get('albums', [AlbumController::class, 'index'])->name('albums.index');
    // Route::get('albums/{album}', [AlbumController::class, 'show'])->name('albums.show'); // album with its photos
    // Route::get('videos', [VideoController::class, 'index'])->name('videos.index');

    // // GET /documents?category=&q=   (forms, reports, notices, publications)
    // Route::get('documents', [DocumentController::class, 'index'])->name('documents.index');
    // Route::get('documents/{document}/download', [DocumentController::class, 'download'])->middleware('throttle:60,1')->name('documents.download');

    /* ------------------------------------------------------------- Forms (guest) */
    // Route::post('contact', [ContactController::class, 'send'])->middleware('throttle:5,1')->name('contact.send');
    // Route::post('membership/applications', [MembershipController::class, 'apply'])->middleware('throttle:5,10')->name('membership.apply'); // { name, dob, phone, email, province, branch, address, ... }


    /* =================================================================== 2. LOGGED IN */
    // Every role.
    Route::middleware('auth:sanctum')->group(function () {

        /* ------------------------------------------------------------ Session */
        Route::get('me', [AuthController::class, 'me'])->name('me');
        Route::post('auth/logout', [AuthController::class, 'logout'])->name('auth.logout');

        /* ------------------------------------------------------------ Account */
        // Route::prefix('me')->name('me.')->group(function () {
        //     Route::put('profile', [ProfileController::class, 'update'])->name('profile');
        //     Route::put('password', [ProfileController::class, 'updatePassword'])->name('password'); // { current_password, password, password_confirmation }
        //     Route::post('avatar', [ProfileController::class, 'updateAvatar'])->middleware('throttle:10,1')->name('avatar'); // multipart: avatar
        //     Route::delete('avatar', [ProfileController::class, 'deleteAvatar'])->name('avatar.destroy');
        // });
    });


    /* ===================================================================== 3. MEMBER */
    // Members and staff (staff are members too).
    Route::middleware(['auth:sanctum', 'can:member.access'])->prefix('me')->name('me.')->group(function () {
        // Route::get('membership', [MembershipController::class, 'show'])->name('membership.show'); // number, branch, status, valid-until
        // Route::get('card', [MembershipController::class, 'card'])->name('card');                 // digital member card + QR payload
        // Route::post('membership/renew', [MembershipController::class, 'renew'])->name('membership.renew');
        // Route::get('payments', [MembershipController::class, 'payments'])->name('payments.index');
        // Route::get('events', [MembershipController::class, 'events'])->name('events.index');     // upcoming events for this member
        // Route::get('notices', [MembershipController::class, 'notices'])->name('notices.index');
    });


    /* ====================================================================== 4. STAFF */
    // Anyone with a staff role. Each block below adds the one permission it needs.
    Route::middleware(['auth:sanctum', 'can:admin.access'])->prefix('admin')->name('admin.')->group(function () {

        // Dashboard overview: stat cards and charts (the API returns only what the user may see)
        // Route::get('summary', [DashboardController::class, 'summary'])->name('summary');
        // Route::get('activity', [ActivityController::class, 'index'])->name('activity.index');

        // /* ------------------------------------------------ Applications (membership officer, branch admin) */
        // Route::middleware('can:applications.manage')->group(function () {
        //     Route::get('applications', [ApplicationController::class, 'index'])->name('applications.index'); // ?status=&q=
        //     Route::get('applications/{application}', [ApplicationController::class, 'show'])->name('applications.show');
        //     Route::patch('applications/{application}', [ApplicationController::class, 'decide'])->name('applications.decide'); // { status: approved|rejected, reason? }
        // });

        /* ------------------------------------------------ Members (read) */
        Route::middleware('can:members.view')->group(function () {
            // Route::get('members', [AdminMemberController::class, 'index'])->name('members.index'); // ?q=&province=&status=
            // Route::get('members/export', [AdminMemberController::class, 'export'])->middleware('throttle:10,1')->name('members.export'); // CSV
            // Route::get('members/{member}', [AdminMemberController::class, 'show'])->name('members.show');
        });

        /* ------------------------------------------------ Content (editor, reviewer) */
        Route::middleware('can:posts.manage')->group(function () {
        //     Route::apiResource('posts', AdminPostController::class);
        //     Route::patch('posts/{post}/status', [AdminPostController::class, 'setStatus'])->name('posts.status'); // { status: draft|review|published }

        //     Route::apiResource('albums', AdminAlbumController::class);
        //     Route::post('albums/{album}/photos', [AdminAlbumController::class, 'addPhotos'])->name('albums.photos.store'); // multipart: photos[]
        //     Route::delete('albums/{album}/photos/{photo}', [AdminAlbumController::class, 'removePhoto'])->name('albums.photos.destroy');

        //     Route::apiResource('videos', AdminVideoController::class)->except(['show']);
        //     Route::apiResource('documents', AdminDocumentController::class)->except(['show']); // multipart: file
        // });

        /* ------------------------------------------------ Events (event manager) */
        Route::middleware('can:events.manage')->group(function () {
            // Route::apiResource('events', AdminEventController::class);
        });

        /* ------------------------------------------------ Organization: branches and committees (branch admin) */
        Route::middleware('can:organization.manage')->group(function () {
            // Route::apiResource('branches', AdminBranchController::class);
            // Route::apiResource('committees', AdminCommitteeController::class);
            // Route::put('committees/{committee}/members', [AdminCommitteeController::class, 'syncMembers'])->name('committees.members'); // { members: [{ member_id, position }] }
        });

        /* ------------------------------------------------ Payments (finance officer) */
        Route::middleware('can:payments.view')->group(function () {
            // Route::get('payments', [AdminPaymentController::class, 'index'])->name('payments.index');
            // Route::get('payments/summary', [AdminPaymentController::class, 'summary'])->name('payments.summary');
            // Route::get('payments/{payment}', [AdminPaymentController::class, 'show'])->name('payments.show');
        });
        // Route::post('payments', [AdminPaymentController::class, 'store'])->middleware('can:payments.manage')->name('payments.store'); // record a cash / bank payment

        // /* ------------------------------------------------ Users and roles (admin) */
        // Route::middleware('can:users.manage')->group(function () {
        //     Route::get('users', [AdminUserController::class, 'index'])->name('users.index'); // ?q=&role=
        //     Route::post('users', [AdminUserController::class, 'store'])->name('users.store'); // create a staff account
        //     Route::patch('users/{user}/status', [AdminUserController::class, 'setStatus'])->name('users.status'); // { status: active|suspended }
        //     Route::put('users/{user}/roles', [AdminUserController::class, 'setRoles'])->name('users.roles'); // { roles: ['content-editor'] }
        // });

        /* ------------------------------------------------ Site settings (admin) */
        Route::middleware('can:settings.manage')->group(function () {
            // Route::get('settings', [SettingController::class, 'show'])->name('settings.show');
            // Route::put('settings', [SettingController::class, 'update'])->name('settings.update');
        });
    });
});
});
