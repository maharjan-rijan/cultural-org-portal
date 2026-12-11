<?php

namespace App\Support;

use RuntimeException;

/**
 * Turns an uploaded photo into a 512x512 square WebP.
 * Re-encoding strips EXIF data (GPS location, camera info) and keeps files small.
 * Needs the GD extension (enabled by default in Laravel Herd).
 */
final class AvatarProcessor
{
    public const SIZE = 512;

    /** @return string WebP image data */
    public static function toSquareWebp(string $path, int $size = self::SIZE): string
    {
        $data = @file_get_contents($path);
        $src = $data === false ? false : @imagecreatefromstring($data);

        if (! $src) {
            throw new RuntimeException('The image could not be read.');
        }

        $src = self::fixOrientation($src, $path);

        $w = imagesx($src);
        $h = imagesy($src);
        $side = min($w, $h);

        $dst = imagecreatetruecolor($size, $size);
        imagecopyresampled($dst, $src, 0, 0, intdiv($w - $side, 2), intdiv($h - $side, 2), $size, $size, $side, $side);

        ob_start();
        imagewebp($dst, null, 82);
        $out = (string) ob_get_clean();

        return $out;
    }

    /** Phones store rotation in EXIF instead of rotating the pixels. */
    private static function fixOrientation(\GdImage $img, string $path): \GdImage
    {
        if (! function_exists('exif_read_data')) {
            return $img;
        }

        $exif = @exif_read_data($path);
        $angle = match ($exif['Orientation'] ?? 1) {
            3 => 180,
            6 => -90,
            8 => 90,
            default => 0,
        };

        return $angle ? (imagerotate($img, $angle, 0) ?: $img) : $img;
    }
}
