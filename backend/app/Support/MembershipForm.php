<?php

namespace App\Support;

use App\Models\SiteSetting;
use Illuminate\Support\Carbon;

/**
 * Opening and closing of the public membership application form.
 * The chairperson or super admin can close it by hand and/or set an opening and closing date.
 *   open       manual switch (default: open)
 *   opens_at   optional: the form stays closed until this moment
 *   closes_at  optional: the form closes at this moment
 *   message    optional text shown to visitors while it is closed
 */
final class MembershipForm
{
    private const KEY = 'membership_form';
    public const DEFAULT_MESSAGE = 'The membership form is closed right now. Please check again later.';

    public static function settings(): array
    {
        try {
            $s = SiteSetting::read(self::KEY);
        } catch (\Throwable $e) {
            $s = []; // the site_settings table is missing (php artisan migrate not run yet): treat the form as open
            report($e);
        }

        return [
            'open' => (bool) ($s['open'] ?? true),
            'opens_at' => $s['opens_at'] ?? null,
            'closes_at' => $s['closes_at'] ?? null,
            'message' => $s['message'] ?? null,
        ];
    }

    public static function save(array $data, ?int $userId): array
    {
        SiteSetting::write(self::KEY, [
            'open' => (bool) $data['open'],
            'opens_at' => $data['opens_at'] ?? null,
            'closes_at' => $data['closes_at'] ?? null,
            'message' => $data['message'] ?? null,
        ], $userId);

        return self::settings();
    }

    /** Accepting applications right now? */
    public static function isOpen(?array $s = null): bool
    {
        $s ??= self::settings();
        if (! $s['open']) {
            return false;
        }
        if ($s['opens_at'] && now()->lt(Carbon::parse($s['opens_at']))) {
            return false;
        }
        if ($s['closes_at'] && now()->gte(Carbon::parse($s['closes_at']))) {
            return false;
        }

        return true;
    }

    /** What the public page and the dashboard need. */
    public static function status(): array
    {
        $s = self::settings();

        return [...$s, 'is_open' => self::isOpen($s), 'message' => $s['message'] ?: self::DEFAULT_MESSAGE, 'custom_message' => $s['message']];
    }
}
