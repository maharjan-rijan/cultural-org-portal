<?php

use App\Http\Controllers\Api\Admin\AdminUserController;
use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\Auth\EmailVerificationController;
use App\Http\Controllers\Api\Auth\PasswordResetController;
use App\Http\Controllers\Api\Member\ProfileController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    /* ===================================================================== 1. PUBLIC */

    /* ---------------------------------------------------------------- Auth (guest) */
    Route::prefix('auth')->name('auth.')->group(function () {
        Route::post('register', [AuthController::class, 'register'])->middleware('throttle:register')->name('register');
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

        /* ------------------------------------------------------------ Account */
        Route::prefix('me')->name('me.')->group(function () {
            Route::put('profile', [ProfileController::class, 'update'])->name('profile');            // name, phone, gender, address... (never email)
            Route::put('password', [ProfileController::class, 'updatePassword'])->name('password');  // { current_password, password, password_confirmation }
            Route::post('avatar', [ProfileController::class, 'updateAvatar'])->middleware('throttle:10,1')->name('avatar'); // multipart: avatar
            Route::delete('avatar', [ProfileController::class, 'deleteAvatar'])->name('avatar.destroy');
        });


        /* ================================================================ 3. STAFF */
        // Anyone with a staff role. Each block adds the one permission it needs.
        Route::prefix('admin')->name('admin.')->middleware('can:admin.access')->group(function () {

            // Quick check that the permission system works (replace with the real dashboard summary later).
            Route::get('ping', fn() => ['ok' => true])->name('ping');

            /* ---------------------------------------------- Users and roles (admin) */
            Route::middleware('can:users.manage')->group(function () {
                Route::get('users', [AdminUserController::class, 'index'])->name('users.index');   // ?q=&role=  (never lists you)
                Route::post('users', [AdminUserController::class, 'store'])->name('users.store'); // { name, email, phone?, role }
                Route::patch('users/{user}/status', [AdminUserController::class, 'setStatus'])->name('users.status'); // { status: active|suspended }
                Route::put('users/{user}/roles', [AdminUserController::class, 'setRoles'])->name('users.roles');      // { roles: ['content-editor'] }
            });
        });
    });
});
