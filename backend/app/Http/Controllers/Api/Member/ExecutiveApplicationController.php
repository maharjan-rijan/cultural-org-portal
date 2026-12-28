<?php

namespace App\Http\Controllers\Api\Member;

use App\Http\Controllers\Controller;
use App\Http\Resources\ExecutiveApplicationResource;
use App\Models\ExecutiveApplication;
use App\Models\User;
use App\Notifications\NewExecutiveApplication;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Rule;

class ExecutiveApplicationController extends Controller
{
    /** GET /me/executive-application   my latest application (or null) */
    public function show(Request $request): JsonResponse
    {
        $latest = ExecutiveApplication::where('user_id', $request->user()->id)->with(['branch', 'user', 'scheduler', 'decider'])->latest('id')->first();

        return response()->json(['data' => $latest ? new ExecutiveApplicationResource($latest) : null]);
    }

    /** POST /me/executive-application  (multipart)   goes to the secretary of the central committee */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        // Only a plain member applies. Office bearers and admins cannot, even though the super admin passes every gate.
        abort_if($user->hasAnyRole(\App\Support\Permissions::STAFF_ROLES), 403, 'Only general members can apply to be an executive member.');
        abort_unless($user->member_no !== null && $user->status === 'active', 403, 'Only active members can apply to be an executive member.');
        abort_if(ExecutiveApplication::where('user_id', $user->id)->whereIn('status', ['pending', 'interview'])->exists(), 422, 'You already have an executive application being reviewed.');

        $data = $request->validate([
            'position'        => ['required', Rule::in(ExecutiveApplication::POSITIONS)],
            'committee_level' => ['nullable', Rule::in(ExecutiveApplication::LEVELS)],
            'department'      => ['nullable', 'string', 'max:120'],
            'branch_id'       => ['nullable', 'integer', 'exists:branches,id'],
            'photo'           => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'], // empty = use the photo we already have
            'form'            => ['nullable', 'array', 'max:60'],
            'form.*'          => ['nullable', 'string', 'max:2000'],
        ], [
            'photo.max'      => 'The photo must be smaller than 5 MB.',
        ]);

        // A new upload wins. Otherwise the photo from the profile or the membership application is copied.
        $saved = $request->hasFile('photo') ? null : $user->savedPhotoPath();
        if (! $request->hasFile('photo') && ! $saved) {
            throw ValidationException::withMessages(['photo' => 'Please upload your photo. We have none saved for you yet.']);
        }
        $photoPath = $saved
            ? 'executive-applications/photos/'.Str::random(40).'.'.pathinfo($saved, PATHINFO_EXTENSION)
            : $request->file('photo')->store('executive-applications/photos', 'public'); // random file name
        if ($saved) {
            Storage::disk('public')->copy($saved, $photoPath);
        }

        $application = ExecutiveApplication::create([
            'user_id'         => $user->id,
            'branch_id'       => $data['branch_id'] ?? $user->branch_id,
            'position'        => $data['position'],
            'committee_level' => $data['committee_level'] ?? null,
            'department'      => $data['department'] ?? null,
            'photo_path'      => $photoPath,
            'form_data'       => $data['form'] ?? [],
        ]);
        $application->forceFill(['reference' => 'EX-'.str_pad((string) $application->id, 6, '0', STR_PAD_LEFT)])->save();
        $application->load(['user', 'branch']);

        try {
            // The secretary of the central committee decides; if there is none yet, the general secretary, chairperson and admin are told.
            $to = User::role('secretary')->where('status', 'active')->get();
            if ($to->isEmpty()) {
                $to = User::role(['general-secretary', 'chairperson', 'admin', 'super-admin'])->where('status', 'active')->get();
            }
            foreach ($to as $person) {
                try {
                    $person->notify(new NewExecutiveApplication($application));
                } catch (\Throwable $e) {
                    report($e);
                }
            }
        } catch (\Throwable $e) {
            report($e); // a mail problem must never lose the application
        }

        return response()->json(['message' => 'Application received.', 'reference' => $application->reference], 201);
    }
}
