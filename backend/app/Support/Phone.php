<?php

namespace App\Support;

final class Phone
{
    /** "+977 98-12345678" / "9779812345678" / "9812345678"  ->  "9812345678" (other input is returned trimmed). */
    public static function normalize(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $v = preg_replace('/[\s\-()]/', '', trim($value));

        if (preg_match('/^\+?977(9[678]\d{8})$/', $v, $m)) {
            return $m[1];
        }

        return $v;
    }
}
